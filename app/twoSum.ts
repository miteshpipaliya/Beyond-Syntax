import type { SyntaxNode } from "@lezer/common";
import { parser as python } from "@lezer/python";
import { parser as javascript } from "@lezer/javascript";

export const starter = {
  py: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i`,
  js: `function twoSum(nums, target) {
    const seen = {};
    for (let i = 0; i < nums.length; i++) {
        const n = nums[i];
        if (target - n in seen) {
            return [seen[target - n], i];
        }
        seen[n] = i;
    }
}`,
};
export type Language = keyof typeof starter;
type Value = number | number[] | Map<number, number>;
export const cases = [
  { nums: [2, 7, 11, 15], target: 9, expected: [0, 1] },
  { nums: [3, 2, 4], target: 6, expected: [1, 2] },
  { nums: [3, 3], target: 6, expected: [0, 1] },
  { nums: [-8, 5, 2, 0, -4], target: -6, expected: [0, 2] },
  { nums: [0, 1, 2, 0], target: 0, expected: [0, 3] },
  { nums: [9, 7, 6, 3, -10], target: -7, expected: [3, 4] },
];
function children(n: SyntaxNode) {
  const out: SyntaxNode[] = [];
  for (let c = n.firstChild; c; c = c.nextSibling)
    if (
      ![
        "(",
        ")",
        "[",
        "]",
        "{",
        "}",
        ",",
        ":",
        ";",
        "Comment",
        "LineComment",
        "BlockComment",
      ].includes(c.name)
    )
      out.push(c);
  return out;
}
// Interpret only the integer, list and lookup-table operations in this lab.
// Identifiers resolve in a private Map. Never pass learner input to a host runtime.
export function solve(
  code: string,
  lang: Language,
  nums: number[],
  target: number,
) {
  if (code.length > 10000)
    throw Error("Limit the solution to 10,000 characters.");
  const tree = (lang === "py" ? python : javascript).parse(code);
  tree.iterate({
    enter: (n) => {
      if (n.type.isError)
        throw Error(
          "Syntax error on line " + code.slice(0, n.from).split("\n").length,
        );
    },
  });
  const text = (n: SyntaxNode) => code.slice(n.from, n.to);
  const functions = children(tree.topNode),
    fn = functions[0];
  if (
    functions.length !== 1 ||
    !["FunctionDefinition", "FunctionDeclaration"].includes(fn.name)
  )
    throw Error("Provide one two-sum function.");
  const [, name, params, body] = children(fn),
    args = children(params);
  if (
    text(name) !== (lang === "py" ? "two_sum" : "twoSum") ||
    args.length !== 2
  )
    throw Error("Keep the original function name and two parameters.");
  const vars = new Map<string, Value>([
    [text(args[0]), nums.slice()],
    [text(args[1]), target],
  ]);
  let budget = 12000;
  function step() {
    if (--budget < 0)
      throw Error("Step limit reached. Check the loop condition.");
  }
  function unsupported(n: SyntaxNode): never {
    throw Error("Unsupported in this practice runner: " + text(n).slice(0, 45));
  }
  function num(v: Value) {
    if (typeof v !== "number" || !Number.isSafeInteger(v))
      throw Error("Expected an integer.");
    return v;
  }
  function expr(n: SyntaxNode): Value {
    step();
    if (!n) throw Error("Incomplete expression.");
    const [a, op, b] = children(n);
    switch (n.name) {
      case "Number":
        return num(Number(text(n)));
      case "VariableName": {
        const value = vars.get(text(n));
        if (value === undefined) throw Error("Unknown variable " + text(n));
        return value;
      }
      case "DictionaryExpression":
      case "ObjectExpression":
        if (a) unsupported(n);
        return new Map();
      case "ParenthesizedExpression":
      case "Subscript":
        return expr(a);
      case "ArrayExpression":
      case "TupleExpression":
        return children(n).map((c) => num(expr(c)));
      case "UnaryExpression":
        if (text(a) === "-") return -num(expr(op));
        return unsupported(n);
      case "MemberExpression": {
        const obj = expr(a);
        if (Array.isArray(obj) && b && text(b) === "length") return obj.length;
        const index = num(expr(op));
        const value =
          obj instanceof Map
            ? obj.get(index)
            : Array.isArray(obj)
              ? obj[index]
              : undefined;
        if (value === undefined) throw Error("Missing index " + index);
        return value;
      }
      case "CallExpression":
        if (text(a) === "len") {
          const arr = expr(children(op)[0]);
          if (Array.isArray(arr)) return arr.length;
        }
        return unsupported(n);
      case "BinaryExpression": {
        const x = num(expr(a)),
          y = expr(b);
        if (text(op) === "in" && y instanceof Map) return Number(y.has(x));
        const z = num(y);
        switch (text(op)) {
          case "+":
            return x + z;
          case "-":
            return x - z;
          case "*":
            return x * z;
          case "<":
            return Number(x < z);
          case "<=":
            return Number(x <= z);
          case ">":
            return Number(x > z);
          case ">=":
            return Number(x >= z);
          case "==":
          case "===":
            return Number(x === z);
          case "!=":
          case "!==":
            return Number(x !== z);
        }
      }
    }
    return unsupported(n);
  }
  function run(n: SyntaxNode): number[] | undefined {
    step();
    const parts = children(n),
      [a, b, c, d] = parts;
    switch (n.name) {
      case "Body":
      case "Block":
        for (const x of parts) {
          const out = run(x);
          if (out) return out;
        }
        return;
      case "ReturnStatement": {
        const v = expr(b);
        if (!Array.isArray(v)) throw Error("Return a pair of indices.");
        return v;
      }
      case "ExpressionStatement":
        return run(a);
      case "IfStatement":
        if (parts.length > 3) unsupported(n);
        if (num(expr(b))) return run(c);
        return;
      case "VariableDeclaration":
      case "AssignStatement":
      case "AssignmentExpression": {
        const left = d ? b : a,
          right = d || c;
        if (text(d ? c : b) !== "=") unsupported(n);
        if (left.name === "MemberExpression") {
          const [obj, sub] = children(left),
            table = expr(obj);
          if (!(table instanceof Map)) unsupported(n);
          table.set(num(expr(sub)), num(expr(right)));
        } else vars.set(text(left), expr(right));
        return;
      }
      case "PostfixExpression":
        if (text(b) !== "++") unsupported(n);
        vars.set(text(a), num(expr(a)) + 1);
        return;
      case "ForStatement": {
        if (b.name === "ForSpec") {
          const [init, cond, inc] = children(b);
          for (run(init); num(expr(cond)); run(inc)) {
            step();
            const out = run(c);
            if (out) return out;
          }
          return;
        }
        const loopBody = parts.at(-1)!,
          iterator = parts.at(-2)!;
        if (iterator.name !== "CallExpression") unsupported(iterator);
        const [func, arglist] = children(iterator),
          values = children(arglist).map(expr);
        if (
          text(func) === "enumerate" &&
          Array.isArray(values[0]) &&
          parts.length === 6
        ) {
          for (const [index, value] of values[0].entries()) {
            vars.set(text(b), index);
            vars.set(text(c), value);
            const out = run(loopBody);
            if (out) return out;
          }
        } else if (text(func) === "range" && values.length <= 2) {
          for (
            let i = values.length === 2 ? num(values[0]) : 0;
            i < num(values.at(-1)!);
            i++
          ) {
            vars.set(text(b), i);
            const out = run(loopBody);
            if (out) return out;
          }
        } else unsupported(iterator);
        return;
      }
    }
    unsupported(n);
  }
  const result = run(body);
  if (!result) throw Error("No pair was returned.");
  return result;
}
export function checkSolution(code: string, lang: Language, submit: boolean) {
  return cases
    .slice(0, submit ? cases.length : 3)
    .map(({ nums, target, expected }) => {
      try {
        const actual = solve(code, lang, nums, target);
        return {
          actual: JSON.stringify(actual),
          pass:
            actual.length === 2 &&
            actual[0] !== actual[1] &&
            expected.every((n) => actual.includes(n)),
        };
      } catch (err) {
        return {
          actual: err instanceof Error ? err.message : "Invalid answer",
          pass: false,
        };
      }
    });
}
