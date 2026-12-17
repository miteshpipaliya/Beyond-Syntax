import { useState, useEffect, useRef } from "react";
import { diagnose } from "./diagnostics";
import dynamic from "next/dynamic";
import { Check, Lock, Star, Flag, ArrowLeft } from "lucide-react";

import { allowed, paths, uid, grade } from "./domain";
import { Link, go, missing, useApp, save, saveVerified } from "./store";
import { Factory } from "./Factory";
import { isRustport } from "./rustport/routeData";
import { recordReceipt } from "./rustport/receipt";
import Rustport from "./rustport/Rustport";
import { brand } from "./config";
import { Tracks } from "./App";
import { Follow, Scenery } from "./Scene";
const Editor = dynamic(() => import("./Editor"), {
  ssr: false,
  loading: () => <p>Opening editor…</p>,
});
function task(
  name: string,
  lesson: string,
  example: string,
  question: string,
  choices: string,
  objective: string,
  expected: string,
  hint: string,
  starter = "",
  lang = "txt",
) {
  return {
    name,
    lesson,
    example,
    question,
    choices,
    objective,
    expected,
    hint,
    starter,
    lang,
  };
}
export const lessons: Record<string, ReturnType<typeof task>[]> = {
  fde: [
    task(
      "Navigate Linux",
      "A working directory is the folder where relative paths start. Use pwd to inspect it, ls to list files and cd to change it. Use mkdir for a new directory and touch for an empty file.",
      "mkdir engineering\ncd engineering\ntouch main.py\nls\npwd",
      "Which command lists files?",
      "ls|pwd",
      "Create the engineering directory, enter it and create main.py inside.",
      "/home/learner/engineering",
      "Use mkdir, cd and touch in the simulator.",
    ),
    task(
      "Snapshot with Git",
      "Staging selects files for the next snapshot. A commit records the staged version.",
      "git add report.md",
      "Which command stages?",
      "git commit|git add",
      "Arrange the Git steps to save and publish an edited file.",
      "add commit push",
      "Select the file, save the snapshot, then publish.",
    ),
    task(
      "Transform API data",
      "Array.map returns one transformed value per element. It preserves order.",
      "[2,4].map(n => n * 2)",
      "Does map mutate the original array by itself?",
      "No|Yes",
      "Write the mapped result as a numeric JavaScript array using JSON notation.",
      "[4,8]",
      "Double each integer. Use an array literal.",
      "[2,4]",
      "js",
    ),
    task(
      "Model an event",
      "JSON requires quoted keys and preserves the type of each value.",
      '{"id":7}',
      "Which value is numeric?",
      '"8"|8',
      "Create an object with only id set to number 8.",
      '{"id":8}',
      "Remove quotes around the value.",
      '{"id":"8"}',
      "json",
    ),
    task(
      "Handle missing data",
      "A resource lookup can succeed at the transport layer but return a missing resource.",
      "GET /events/42",
      "Is missing data a successful lookup?",
      "No|Yes",
      "Give the HTTP status for a missing event.",
      "404",
      "Use Not Found.",
    ),
    task(
      "Translate a client brief",
      "A client wants at most two rows per request. Capture that limit as an executable contract.",
      '{"limit":5}',
      "Which can be tested directly?",
      "Fast|At most two rows",
      "Submit a JSON contract containing only the requested numeric limit.",
      '{"limit":2}',
      "Change the example limit.",
      "{}",
      "json",
    ),
  ],
  agents: [
    task(
      "Python slicing",
      "Python slices include the start but exclude the end.",
      'print("vector"[1:4])',
      "Is the end included?",
      "No|Yes",
      "Predict the printed text, without quotes.",
      "ect",
      "Start at e and take three letters.",
    ),
    task(
      "Structured output",
      "Structured outputs should validate types before downstream processing.",
      '{"ready":false}',
      "Is false a string?",
      "Yes|No",
      "Set only ready to the boolean true.",
      '{"ready":true}',
      "Booleans in JSON use lowercase.",
      "{}",
      "json",
    ),
    task(
      "Tool selection",
      "A tool name identifies the operation. Route requests by the intent rather than the word count.",
      "Available tools: search, sum",
      "Which retrieves documents?",
      "search|sum",
      "Choose a tool to total an invoice.",
      "sum",
      "Use the arithmetic tool.",
    ),
    task(
      "Retrieval",
      "A retrieval step ranks documents using a relevance measure. Here larger scores win.",
      "A=0.6, B=0.95, C=0.2",
      "Which ranks last?",
      "A|C",
      "Submit the ID of the best passage.",
      "B",
      "Find the maximum.",
    ),
    task(
      "Measure precision",
      "Precision divides relevant returned items by all returned items.",
      "4 results, 3 relevant",
      "What is the denominator?",
      "4|3",
      "Write precision as a decimal.",
      "0.75",
      "Three quarters.",
    ),
    task(
      "Bound retries",
      "A retry budget limits extra attempts after the initial call.",
      "One call plus two retries",
      "Is the first call a retry?",
      "Yes|No",
      "Store the maximum total attempt count under attempts.",
      '{"attempts":3}',
      "Add one to the retry count.",
      "{}",
      "json",
    ),
  ],
  rust: [
    task(
      "Borrow a String",
      "A String has an owner. Passing it by value moves ownership. Borrowing lets a function read it while the caller keeps ownership.",
      'fn show(s: String) { println!("{s}"); }\nlet name = String::from("Ada");\nshow(name);\nprintln!("{name}");',
      "Why can the caller use name again after borrowing?",
      "It retains ownership|String is always copied",
      "Choose both edits that let show read the name without moving it.",
      "&str|&name",
      "Passing String by value moves name into show. Choose &str and pass &name to borrow it.",
    ),
    task(
      "Ownership and moves",
      "Assigning an owned String transfers it unless you explicitly clone it.",
      'let a = String::from("hi");\nlet b = a;',
      "Does assignment clone the String?",
      "Yes|No",
      "Which binding now owns the string?",
      "b",
      "The destination owns the moved value.",
    ),
    task(
      "Mutable references",
      "A mutable borrow lets a function change a value with exclusive access.",
      "let mut n = 4;\nlet r = &mut n;\n*r += 3;",
      "Can r modify n?",
      "Yes|No",
      "Predict the final number.",
      "7",
      "Add three to four.",
    ),
    task(
      "Result handling",
      "A Result can represent success or failure. unwrap_or supplies a fallback on error.",
      'let n: Result<i32, &str> = Err("bad");\nn.unwrap_or(9)',
      "Which variant represents failure?",
      "Ok|Err",
      "Predict the returned integer.",
      "9",
      "Look at the fallback argument.",
    ),
    task(
      "Iterators",
      "Filter keeps elements whose predicate returns true. Count consumes the iterator.",
      "(1..6).filter(|x| x % 2 == 0).count()",
      "Does 1..6 include 6?",
      "No|Yes",
      "Predict the number of even values.",
      "2",
      "Only four and two qualify.",
    ),
    task(
      "Worker queues",
      "Round-robin scheduling rotates through workers in a fixed order. Use the task index modulo the worker count.",
      "Workers 0,1,2 · tasks start at 0",
      "Who gets task 1?",
      "0|1",
      "Write the worker ID for task 8.",
      "2",
      "Divide eight by three and take the remainder.",
    ),
  ],
};
const xs = [165, 254, 125, 211, 87, 189];
const path = xs
  .slice(1)
  .map(
    (x, i) =>
      "M" +
      xs[i] +
      " " +
      (88 + 150 * i) +
      " C" +
      xs[i] +
      " " +
      (170 + 150 * i) +
      " " +
      x +
      " " +
      (165 + 150 * i) +
      " " +
      x +
      " " +
      (238 + 150 * i),
  )
  .join(" ");
export function Learning({
  track,
  level,
  workspace = false,
}: {
  track: string;
  level: string;
  workspace?: boolean;
}) {
  const { u, flag, flip, draft, d } = useApp(),
    p = paths.find((a) => a.id === track),
    items = p ? lessons[track] : [],
    idx = Number(level),
    key = track + "-" + level,
    t = items?.[idx],
    current = items?.findIndex((_, i) => !u.passes[track + "-" + i]),
    passed = !!u.passes[key],
    locked = !allowed(u, key);
  const [arrived] = useState(() =>
      new URLSearchParams(location.search).has("advance"),
    ),
    [submitting, setSubmitting] = useState(false),
    [pane, Pane] = useState("Both"),
    [mode, M] = useState(workspace ? "Practice" : "Learn"),
    [panel, P] = useState("Problems"),
    [code, C] = useState(u.drafts[key] ?? t?.starter ?? ""),
    [answer, A] = useState(u.drafts[key + "q"] || ""),
    [result, R] = useState<string[]>([]),
    [error, E] = useState<ReturnType<typeof diagnose>>(),
    jump = useRef<(i: number) => void>(() => {}),
    submitLock = useRef(false),
    [hint, H] = useState(false),
    [file, V] = useState("solution");
  const base = "/learn/" + track,
    cur = current < 0 ? 5 : current,
    history = d.attempts.filter((x) => x.key === key && x.who === u.id);
  useEffect(() => {
    const timer = setTimeout(() => E(diagnose(t?.lang, code)), 260);
    return () => clearTimeout(timer);
  }, [code, t]);
  useEffect(() => {
    if (p && allowed(u, key) && u.track !== track)
      save((_, a) => {
        a.track = track;
      });
    if (!level && p) {
      save((_, a) => {
        a.track = track;
      });
      const advance = arrived;
      if (advance) window.history.replaceState(null, "", base);
      if (current < 0 || track === "rust") return;
      const timer = setTimeout(
        () =>
          document.querySelector(".current")?.scrollIntoView({
            block: "center",
            behavior:
              advance && !matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "smooth"
                : "instant",
          }),
        100,
      );
      return () => clearTimeout(timer);
    }
  }, [level]);
  if (!track)
    return (
      <>
        <h1>Engineering journeys</h1>
        <p>Choose a path. Complete each checkpoint to open the next one.</p>
        <Tracks />
        <h2>Hands-on practice</h2>
        <div className="grid">
          <Link className="panel tile" to="/workspace/fde-0">
            <h3>Linux terminal</h3>FDE · Create a workspace →
          </Link>
          <Link className="panel tile" to="/workspace/two-sum">
            <h3>Two Sum</h3>DSA · Arrays · Challenge IDE →
          </Link>
        </div>
      </>
    );
  if (!p || (level && (!t || String(idx) !== level))) return missing();
  if (!level && track === "rust")
    return isRustport(location.pathname) && process.env.NEXT_PUBLIC_RUSTPORT !== "off"
      ? <Rustport current={current} names={items.map(x => x.name)} />
      : <Factory current={current} arrived={arrived} />;
  if (!level)
    return (
      <div
        className="roadWrap"
        style={{ "--tone": p.color } as React.CSSProperties}
      >
        <Link to="/learn">← Journeys</Link>
        {arrived && (
          <div role="status">
            Checkpoint passed ·{" "}
            {current < 0
              ? "Journey complete"
              : (current === 3 ? "Chapter complete · " : "") +
                "Next up — " +
                items[cur].name}
          </div>
        )}
        <div className="panel chapter">
          <small>{p.months} months · Sample curriculum</small>
          <small>{Object.keys(u.passes).length * brand.xp} XP</small>
          <h2>{p.name}</h2>
          <p>{p.outline}</p>
          <div className="row">
            <button onClick={() => flip("list")}>
              {flag("list") ? "Map view" : "List view"}
            </button>
            <select
              aria-label="Chapter"
              value=""
              onChange={(e) =>
                document
                  .getElementById(e.target.value)
                  ?.scrollIntoView({ block: "center" })
              }
            >
              <option value="">Jump to…</option>
              <option value="n0">01 · Foundations</option>
              <option value="n3">02 · Applied skills</option>
              <option value={"n" + cur}>Current level</option>
            </select>
            <Link className="btn main" to={base + "/" + cur}>
              {current === -1 ? "Review" : "Resume"}
            </Link>
          </div>
        </div>
        {current === -1 && (
          <Link className="line" to={"/passport/" + u.handle}>
            Journey sample complete · View evidence →
          </Link>
        )}
        <div className={flag("list") ? "list" : "road"}>
          {!flag("list") && (
            <>
              <Scenery track={track} />
              <Follow
                path={path}
                index={cur}
                advance={arrived && current > 0}
              />
            </>
          )}
          {items.map((item, i) => {
            const k = track + "-" + i,
              done = u.passes[k],
              lock = !allowed(u, k),
              status = done
                ? "Passed"
                : lock
                  ? "Locked"
                  : d.attempts.some((x) => x.who === u.id && x.key === k)
                    ? "Needs revision"
                    : u.drafts[k] || u.drafts[k + "q"]
                      ? "In progress"
                      : "Available";
            return (
              <Link
                id={"n" + i}
                key={i}
                className={
                  "stop " +
                  (i === cur ? "current " : "") +
                  (done ? "done" : lock ? "locked" : "open")
                }
                style={{ top: 88 + 150 * i, left: xs[i] / 3.6 + "%" }}
                to={base + "/" + i}
              >
                {done ? (
                  <Check />
                ) : lock ? (
                  <Lock />
                ) : i === 5 ? (
                  <Flag />
                ) : (
                  <Star />
                )}
                <span className={xs[i] > 180 ? "left" : ""}>
                  <small>
                    0{i + 1} · {status}
                  </small>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    );
  if (locked)
    return (
      <div className="panel">
        <Lock />
        <h2>{t.name} is locked</h2>
        <p>Pass {items[cur].name} first.</p>
        <Link className="btn main" to={base + "/" + cur}>
          Go to required level
        </Link>
      </div>
    );
  function change(v: string) {
    C(v);
    draft(key, v);
    R([]);
  }
  function check() {
    let value = code.trim();
    if (t.lang === "json" || t.lang === "js")
      try {
        value = JSON.stringify(JSON.parse(value));
      } catch {
        value = "";
      }
    return [
      answer === t.choices.split("|")[idx % 2]
        ? "✓ Concept check"
        : "Try the concept check again",
      value === t.expected ? "✓ Exercise passed" : t.hint,
    ];
  }
  async function submit() {
    if (submitLock.current) return;
    submitLock.current = true;
    setSubmitting(true);
    const result = check(),
      pass = result.every((r) => r.startsWith("✓"));
    R(result);
    M("Results");
    const attemptId = uid();
    let snapshot: Awaited<ReturnType<typeof save>>;
    try {
    snapshot = await (track === "rust" ? saveVerified : save)((s, a) =>
      grade(s, {
        who: a.id,
        key,
        id: attemptId,
        result,
        code: answer + "\n" + code,
        version: 1,
        time: Date.now(),
        pass,
      }),
    );
    } catch {
      submitLock.current = false;
      setSubmitting(false);
      R(["Your submission could not be saved. Return to practice and retry."]);
      return;
    }
    submitLock.current = false;
    setSubmitting(false);
    if (pass && track === "rust") {
      if (!snapshot.attempts.some(a => a.id === attemptId && a.who === u.id && a.pass)) {
        R(["This submission could not be saved. Your previous progress is unchanged."]);
        return;
      }
      recordReceipt({user:u.id, source:key, target:idx+1, attempt:attemptId, time:Date.now()});
    }
    if (pass) go(base + "?advance=1");
  }
  const options = t.choices.split("|");
  return (
    <>
      <Link to={base}>
        <ArrowLeft size={16} /> {p.name}
      </Link>
      <h1>
        {idx + 1}. {t.name}
      </h1>
      <div className="tabs">
        {["Learn", "Practice", "Submit", "Results"].map((x) => (
          <button
            key={x}
            className={mode === x ? "active" : ""}
            onClick={() =>
              key === "fde-0" && (x === "Practice" || x === "Submit")
                ? go("/workspace/fde-0")
                : M(x)
            }
          >
            {x}
          </button>
        ))}
      </div>
      {mode === "Learn" ? (
        <div className="panel">
          <h2>Concept</h2>
          <p>{t.lesson}</p>
          <pre>{t.example}</pre>
          <h3>Objective</h3>
          <p>{t.objective}</p>
          <Link className="btn main" to={"/workspace/" + key}>
            Open workspace →
          </Link>
        </div>
      ) : mode === "Results" ? (
        <>
          <div role="status">
            {submitting ? "Submitted · Saving results…" : result.join(" · ")}
          </div>
          {!history.length && <p>No attempts yet.</p>}
          {history.map((a) => (
            <article key={a.id}>
              <strong>
                {a.pass ? "Passed" : "Needs revision"} · v{a.version}
              </strong>
              <small>{new Date(a.time).toLocaleString()}</small>
              <pre>{a.code}</pre>
              {a.result.join(" · ")}
            </article>
          ))}
          <button onClick={() => M("Practice")}>Return to practice</button>
        </>
      ) : (
        <>
          <div className="mobilePanes tabs">
            {["Both", "Problem", "Editor"].map((x) => (
              <button
                key={x}
                className={pane === x ? "active" : ""}
                onClick={() => Pane(x)}
              >
                {x}
              </button>
            ))}
          </div>
          <div className={"work " + pane}>
            <div className="panel problem">
              <small>Guided exercise · Local checks</small>
              <p>{t.lesson}</p>
              <pre>{t.example}</pre>
              <h3>{t.question}</h3>
              {options.map((o) => (
                <label key={o}>
                  <input
                    type="radio"
                    name="answer"
                    checked={answer === o}
                    onChange={() => {
                      R([]);
                      A(o);
                      draft(key + "q", o);
                    }}
                  />
                  {o}
                </label>
              ))}
              <p>{t.objective}</p>
              <button onClick={() => H(!hint)}>Hint</button>
              {hint && <p>{t.hint}</p>}
            </div>
            <div className="panel editor">
              <div className="row">
                <button
                  className={file === "solution" ? "active" : ""}
                  onClick={() => V("solution")}
                >
                  answer.{t.lang}
                </button>
                <button onClick={() => V("example")}>example</button>
                <small>Local autosave</small>
              </div>
              {file === "example" ? (
                <pre>{t.example}</pre>
              ) : key === "rust-0" ? (
                <>
                  <pre>
                    fn show(s: {code.split("|")[0] || "?"})<br />
                    show({code.split("|")[1] || "?"});
                  </pre>
                  {[
                    ["String", "&str"],
                    ["name", "&name"],
                  ].map((arr, i) => (
                    <label key={i}>
                      {i ? "Argument" : "Parameter"}
                      <select
                        value={code.split("|")[i] || ""}
                        onChange={(e) => {
                          const a = code.split("|");
                          a[i] = e.target.value;
                          change(a.join("|"));
                        }}
                      >
                        <option value="">Choose</option>
                        {arr.map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                </>
              ) : key === "fde-1" ? (
                <>
                  <pre>{code || "Select Git steps"}</pre>
                  {["push", "add", "commit"].map((x) => (
                    <button
                      key={x}
                      onClick={() => change((code + " " + x).trim())}
                    >
                      {x}
                    </button>
                  ))}
                </>
              ) : flag("plain") ? (
                <textarea
                  aria-label="Plain answer"
                  ref={(el) => {
                    if (el)
                      jump.current = (index) => {
                        el.focus();
                        el.setSelectionRange(index, index);
                      };
                  }}
                  value={code}
                  onChange={(e) => change(e.target.value)}
                />
              ) : (
                <Editor
                  onJump={(fn) => {
                    jump.current = fn;
                  }}
                  value={code}
                  change={change}
                  lang={t.lang}
                />
              )}
              <div className="row">
                {!["rust-0", "fde-1"].includes(key) && (
                  <button onClick={() => flip("plain")}>
                    {flag("plain") ? "Rich" : "Plain"} editor
                  </button>
                )}
                <button
                  onClick={() => confirm("Reset answer?") && change(t.starter)}
                >
                  Reset
                </button>
                <a
                  download="answer.txt"
                  href={
                    "data:text/plain;charset=utf-8," + encodeURIComponent(code)
                  }
                >
                  Export
                </a>
              </div>
              <div className="tabs">
                {["Problems", "Input", "Output", "Tests", "History"].map(
                  (x) => (
                    <button
                      className={panel === x ? "active" : ""}
                      key={x}
                      onClick={() => P(x)}
                    >
                      {x}
                    </button>
                  ),
                )}
              </div>
              <div role="status">
                {panel === "Problems" ? (
                  error ? (
                    <button
                      onClick={() => {
                        V("solution");
                        setTimeout(() => jump.current(error.index), 50);
                      }}
                    >
                      {error.text} →
                    </button>
                  ) : ["json", "js"].includes(t.lang) ? (
                    "Syntax OK"
                  ) : (
                    "Guided checks only · No compiler"
                  )
                ) : panel === "Input" ? (
                  <pre>{t.example}</pre>
                ) : panel === "History" ? (
                  <button onClick={() => M("Results")}>
                    {history.length} attempts →
                  </button>
                ) : (
                  result.join(" · ") || "Run a check first."
                )}
              </div>
            </div>
          </div>
          {mode === "Submit" && (
            <div className="panel">
              <h3>Submission preview</h3>
              <p>
                Both checks must pass. Local results can be inspected in the
                browser and are for practice only.
              </p>
              <pre>
                {answer || "Select an explanation"}
                <br />
                {code || "Complete the exercise"}
              </pre>
            </div>
          )}
          <div className="row">
            <button
              onClick={() => {
                P("Tests");
                R(check());
              }}
            >
              Check exercise
            </button>
            {passed ? (
              <Link to={base}>Passed · Review road</Link>
            ) : (
              <button
                className="main"
                disabled={submitting || !answer || !code.trim()}
                onClick={submit}
              >
                Submit work
              </button>
            )}
          </div>
          <div role="status">
            {submitting ? "Submitted · Saving results…" : result.join(" · ")}
          </div>
        </>
      )}
      <div className="row">
        <Link to={"/community?track=" + track + "&ask=" + key}>
          Ask the community
        </Link>
        <Link to={"/chat/" + key}>Level room</Link>
      </div>
    </>
  );
}
