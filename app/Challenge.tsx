import { useEffect, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { EditorView } from "@codemirror/view";
import { python } from "@codemirror/lang-python";
import { javascript } from "@codemirror/lang-javascript";
import { syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import {
  Clock3,
  Play,
  X,
  Plus,
  ChevronRight,
  ChevronDown,
  Check,
} from "lucide-react";
import { Link, save, useApp, message } from "./store";
import { blocked, notify, uid } from "./domain";
import { cases, starter, checkSolution, Language } from "./twoSum";

const editorTheme = EditorView.theme(
  {
    "&": { color: "#eff4ff", background: "#0e151b" },
    ".cm-cursor": { borderLeftColor: "#bdf960" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
      background: "#344e6b",
    },
  },
  { dark: true },
);
const colors = syntaxHighlighting(
  HighlightStyle.define([
    { tag: tags.keyword, color: "#ec9dfc" },
    { tag: tags.number, color: "#ffb86c" },
    { tag: tags.comment, color: "#8bac98" },
    { tag: tags.variableName, color: "#e3edff" },
    {
      tag: [
        tags.function(tags.variableName),
        tags.definition(tags.function(tags.variableName)),
      ],
      color: "#ffe584",
    },
  ]),
);
const languages = { py: [python(), colors], js: [javascript(), colors] };
const array = (n: number[]) => "[" + n.join(", ") + "]";
function Icon({ lang }: { lang: Language }) {
  return lang === "py" ? (
    <span className="tech py" />
  ) : (
    <span className="jsMark" aria-hidden="true">
      JS
    </span>
  );
}
function Clock({ start, end }: { start: number; end: number }) {
  const [now, N] = useState(Date.now);
  useEffect(() => {
    if (end) return;
    const interval = setInterval(() => N(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [end]);
  const seconds = Math.max(0, Math.floor(((end || now) - start) / 1000));
  return (
    <span className="clock">
      <Clock3 />
      {[Math.floor(seconds / 60), seconds % 60]
        .map((n) => String(n).padStart(2, "0"))
        .join(":")}
    </span>
  );
}

export default function Challenge() {
  const { u, d, draft } = useApp();
  const [tab, T] = useState("Description"),
    [lang, L] = useState<Language>(u.drafts.language === "js" ? "js" : "py"),
    [index, I] = useState(0),
    [panel, P] = useState("Test cases");
  const [start] = useState(() => Date.now()),
    [end, stop] = useState(0);
  const [files, F] = useState<Record<Language, string[]>>(() => ({
      py: ["main.py", ...extraFiles("py")],
      js: ["main.js", ...extraFiles("js")],
    })),
    [file, V] = useState("main." + lang);
  const [results, R] = useState<ReturnType<typeof checkSolution>>([]),
    [submitted, S] = useState(false);
  const [answers, A] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(u.drafts).filter(([k]) => k.startsWith("sum-")),
    ),
  );
  const key = "sum-" + file,
    code = answers[key] ?? (file.startsWith("main.") ? starter[lang] : "");
  const result = results[index],
    test = cases[index],
    history = d.attempts.filter((x) => x.key === "two-sum" && x.who === u.id);
  function extraFiles(ext: Language) {
    return Object.keys(u.drafts)
      .filter(
        (k) =>
          k.startsWith("sum-") &&
          k.endsWith("." + ext) &&
          k !== "sum-main." + ext,
      )
      .map((k) => k.slice(4));
  }
  function clear() {
    R([]);
    S(false);
    I(0);
    stop(0);
  }
  function write(value: string) {
    A({ ...answers, [key]: value });
    draft(key, value);
    clear();
  }
  function close(name: string) {
    const others = files[lang].filter((x) => x !== name);
    F({ ...files, [lang]: others });
    if (file === name) {
      V(others[0] || "");
      clear();
    }
  }
  function add() {
    const main = "main." + lang;
    const name = files[lang].includes(main)
      ? prompt(
          "New file name, without extension",
          "solution" + files[lang].length,
        )
      : "main";
    if (!name) return;
    if (
      !/^[a-zA-Z_][a-zA-Z0-9_-]{0,24}$/.test(name) ||
      files[lang].includes(name + "." + lang)
    )
      return message("Use a unique, short file name.");
    const next = name + "." + lang;
    if (answers["sum-" + next] === undefined && name !== "main")
      draft("sum-" + next, "");
    V(next);
    F({ ...files, [lang]: [...files[lang], next] });
    clear();
  }
  function run(submit: boolean) {
    const list = checkSolution(code, lang, submit),
      failed = list.findIndex((t) => !t.pass),
      pass = failed < 0,
      time = Date.now();
    R(list);
    I(Math.max(0, failed));
    S(submit);
    P("Test cases");
    if (!submit) return;
    if (pass) stop(time);
    save((db, a) => {
      db.attempts.unshift({
        who: a.id,
        key: "two-sum",
        time,
        version: 1,
        id: uid(),
        code: file + " · " + Math.floor((time - start) / 1000) + "s\n" + code,
        pass,
        result: list.map((t) => t.actual),
      });
      if (pass && !a.passes["two-sum"]) {
        a.passes["two-sum"] = time;
        notify(
          db,
          a.id,
          a.id,
          "Learning",
          "Two Sum passed · View evidence",
          "/passport/" + a.handle,
          "two-sum",
        );
      }
    });
  }
  return (
    <div className="ide">
      <div className="ideHead">
        <div>
          <h1>04 CHALLENGE IDE</h1>
          <Link to="/learn">DSA　/　Arrays　/　01</Link>
        </div>
        <label className="lang">
          <Icon lang={lang} />
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => {
              const v = e.target.value as Language;
              L(v);
              draft("language", v);
              V(files[v][0] || "");
              clear();
            }}
          >
            <option value="py">Python 3</option>
            <option value="js">JavaScript</option>
          </select>
        </label>
        <Clock start={start} end={end} />
        <button
          className="outline btn"
          onClick={() => run(false)}
          disabled={!file}
        >
          <Play />
          Run
        </button>
        <button className="main" onClick={() => run(true)} disabled={!file}>
          Submit
        </button>
      </div>
      <div className="ideGrid">
        <div className="box problemTabs">
          <div className="switches">
            {["Description", "Solutions", "Discuss"].map((x) => (
              <button
                key={x}
                onClick={() => T(x)}
                className={tab === x ? "chosen" : ""}
              >
                {x}
              </button>
            ))}
          </div>
          {tab === "Description" ? (
            <>
              <h2>
                Two Sum <span className="easy">Easy</span>
              </h2>
              <p>
                Given an array of integers nums and an integer target, return
                the indices of the two numbers such that they add up to target.
              </p>
              <p>
                You may assume that each input has exactly one solution, and you
                may not use the same element twice.
              </p>
              <h3>Example</h3>
              <div className="sample">
                <div>
                  <b>Input:</b> nums = [2, 7, 11, 15], target = 9
                </div>
                <div>
                  <b>Output:</b> [0, 1]
                </div>
              </div>
              <h3>Constraints</h3>
              <ul>
                <li>2 ≤ nums.length ≤ 10⁴</li>
                <li>−10⁹ ≤ nums[i] ≤ 10⁹</li>
                <li>−10⁹ ≤ target ≤ 10⁹</li>
              </ul>
              <details>
                <summary>
                  <ChevronRight />
                  Hint
                  <ChevronDown className="right" />
                </summary>
                <p>
                  Store each number’s index. Before storing the next number,
                  check whether the table already contains its complement.
                </p>
              </details>
              <details className="languageNotes">
                <summary>
                  Local practice runner · Limited language subset
                </summary>
                <p>
                  Run the active file as a single function. Use integer
                  arithmetic, arrays, empty lookup tables, in, for loops, if
                  checks and a returned pair. Python also supports range, len
                  and enumerate. JavaScript supports indexed loops with ++.
                  Imports and external calls are unavailable. Run checks three
                  examples. Submit checks six and records your result.
                </p>
              </details>
            </>
          ) : tab === "Solutions" ? (
            <>
              <h2>One-pass lookup</h2>
              <p>
                Keep a table of earlier indices. Checking before inserting
                prevents a single element from matching itself. Expected time
                O(n), space O(n).
              </p>
              <pre>{starter[lang]}</pre>
              <button
                className="btn outline"
                disabled={!file}
                onClick={() =>
                  confirm("Replace the active file with the example?") &&
                  write(starter[lang])
                }
              >
                Load example
              </button>
              <h3>Submissions</h3>
              {!history.length && <p>No submissions yet.</p>}
              {history.map((a) => (
                <details key={a.id}>
                  <summary>
                    {a.pass ? "Passed" : "Try again"} ·{" "}
                    {new Date(a.time).toLocaleString()}
                  </summary>
                  <pre>{a.code}</pre>
                </details>
              ))}
            </>
          ) : (
            <>
              <h2>Discuss Two Sum</h2>
              <p>
                Compare approaches in the algorithms channel or ask a question
                about this challenge.
              </p>
              <Link to="/chat/algorithms" className="btn outline">
                Open algorithms
              </Link>
              <Link className="btn" to="/community?ask=two-sum">
                Ask the community
              </Link>
              {d.entries
                .filter(
                  (e) =>
                    e.level === "two-sum" &&
                    e.title &&
                    !blocked(u, d.users[e.author]),
                )
                .map((e) => (
                  <Link
                    key={e.id}
                    className="line"
                    to={"/community/posts/" + e.id}
                  >
                    {e.title}
                  </Link>
                ))}
            </>
          )}
        </div>
        <div className="box codePane">
          <div className="switches">
            {files[lang].map((f) => (
              <div className={f === file ? "chosen" : ""} key={f}>
                <button
                  onClick={() => {
                    V(f);
                    clear();
                  }}
                >
                  <Icon lang={lang} />
                  {f}
                </button>
                <button aria-label={"Close " + f} onClick={() => close(f)}>
                  <X size={18} />
                </button>
              </div>
            ))}
            <button aria-label="Add file" onClick={add}>
              <Plus />
            </button>
          </div>
          {file ? (
            <CodeMirror
              key={file}
              theme={editorTheme}
              extensions={languages[lang]}
              value={code}
              onChange={write}
              height="100%"
              basicSetup={{ foldGutter: false, highlightActiveLine: false }}
            />
          ) : (
            <button onClick={add}>Reopen main file</button>
          )}
        </div>
        <div className="box results">
          <div className="switches">
            {["Test cases", "Output"].map((t) => (
              <button
                key={t}
                className={panel === t ? "chosen" : ""}
                onClick={() => P(t)}
              >
                {t}
              </button>
            ))}
            {submitted && (
              <small role="status">
                {results.every((x) => x.pass)
                  ? "Submitted · All passed"
                  : "Submission needs revision"}
              </small>
            )}
          </div>
          {panel === "Output" ? (
            <pre>
              {results
                .map((r, i) => "Case " + (i + 1) + " · " + r.actual)
                .join("\n") || "Run your code to see output."}
            </pre>
          ) : (
            <div className="caseBody">
              <div className="caseList">
                {cases.slice(0, results.length || 3).map((_, i) => (
                  <button
                    className={index === i ? "active" : ""}
                    key={i}
                    onClick={() => I(i)}
                  >
                    <span
                      className={"tick " + (results[i]?.pass ? "checked" : "")}
                    >
                      {results[i]?.pass ? <Check /> : results[i] ? "×" : ""}
                    </span>
                    Test case {i + 1}
                  </button>
                ))}
              </div>
              <div className="caseInfo">
                <h3 className={result?.pass ? "accent" : ""}>
                  {result?.pass ? (
                    <>
                      <span className="tick checked">
                        <Check />
                      </span>{" "}
                      Passed
                    </>
                  ) : result ? (
                    "Failed"
                  ) : (
                    "Ready to run"
                  )}
                </h3>
                <div>
                  Input
                  <code>
                    nums = {array(test.nums)}, target = {test.target}
                  </code>
                </div>
                <div>
                  Expected<code>{array(test.expected)}</code>
                </div>
                <div>
                  Actual<code>{result?.actual || "—"}</code>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
