import { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  ChevronLeft,
  Check,
  CircleCheck,
  Copy,
  RotateCcw,
} from "lucide-react";
import { emptySession, objectives, execute, Session } from "./terminal";
import { copy, save, go, Link, useApp } from "./store";
import { grade, uid } from "./domain";
const prompts = [
  <>
    Create a directory named <code>engineering</code>.
  </>,
  <>
    Change into the <code>engineering</code> directory using <code>cd</code>.
  </>,
  <>
    Create an empty file named <code>main.py</code> inside the directory.
  </>,
];
function Prompt({ path }: { path: string }) {
  return (
    <span>
      <b>learner@lab</b>:<em>~{path}</em>${" "}
    </span>
  );
}
export function LinuxLab() {
  const { u, draft } = useApp();
  const [s, S] = useState<Session>(
      () => JSON.parse(u.drafts.linuxLab || "null") || emptySession,
    ),
    [cmd, C] = useState(""),
    [checked, K] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    scroll = useRef<HTMLDivElement>(null),
    pos = useRef(s.history.length);
  const tasks = objectives(s),
    ready = tasks.every(Boolean),
    log = s.history.slice(s.cleared);
  const transcript = log
    .map(
      (x) =>
        "learner@lab:~" +
        x.path +
        "$ " +
        x.command +
        (x.output ? "\n" + x.output : ""),
    )
    .join("\n");
  function write(newState: Session) {
    S(newState);
    K(false);
    C("");
    pos.current = newState.history.length;
    draft("linuxLab", JSON.stringify(newState));
    input.current?.focus();
  }
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [s]);
  async function check() {
    if (!checked || !ready) {
      K(true);
      return;
    }
    if (!u.passes["fde-0"])
      await save((db, a) =>
        grade(db, {
          id: uid(),
          who: a.id,
          key: "fde-0",
          time: Date.now(),
          pass: true,
          version: 2,
          code: transcript,
          result: ["Directory created", "Directory entered", "File created"],
        }),
      );
    go("/learn/fde" + (u.passes["fde-0"] ? "" : "?advance=1"));
  }
  return (
    <div className="lab">
      <div className="labTitle">
        <Link to="/learn/fde" aria-label="Back to FDE">
          <ChevronLeft size={32} />
        </Link>
        <h1>Linux terminal</h1>
        <span className="trackTag">FDE track</span>
      </div>
      <div className="labContent">
        <div className="box labSteps">
          <small>HANDS-ON LAB</small>
          <h2>Create a workspace</h2>
          <p>
            Use basic Linux terminal commands to create and prepare a workspace
            for development.
          </p>
          <h3>Tasks</h3>
          {prompts.map((t, i) => (
            <div key={i} className="task">
              <span
                className={"tick " + (tasks[i] ? "checked" : "")}
                aria-label={tasks[i] ? "Complete" : "Pending"}
              >
                {tasks[i] && <Check />}
              </span>
              <span>{i + 1}.</span>
              <span>{t}</span>
            </div>
          ))}
          <details>
            <summary>
              <ChevronDown />
              Hint
            </summary>
            <p>
              Run <code>mkdir engineering</code>, then{" "}
              <code>cd engineering</code> and <code>touch main.py</code>. Verify
              with <code>ls</code> and <code>pwd</code>.
            </p>
          </details>
        </div>
        <div className="box terminal">
          <div className="terminalNav">
            <strong>bash</strong>
            <small>Simulated shell</small>
            <button
              className="right"
              aria-label="Copy transcript"
              onClick={() => copy(transcript)}
            >
              <Copy />
            </button>
            <button
              aria-label="Reset terminal"
              onClick={() => {
                if (confirm("Reset the simulated workspace?"))
                  write(emptySession);
              }}
            >
              <RotateCcw />
            </button>
          </div>
          <div
            className="console"
            ref={scroll}
            onClick={() => {
              if (!window.getSelection()?.toString()) input.current?.focus();
            }}
          >
            {log.map((x, i) => (
              <div key={i}>
                <Prompt path={x.path} />
                {x.command}
                {x.output && <div>{x.output}</div>}
              </div>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (cmd.trim()) write(execute(s, cmd.trim()));
              }}
            >
              <Prompt path={s.cwd} />
              <input
                ref={input}
                autoFocus
                autoComplete="off"
                spellCheck={false}
                maxLength={180}
                aria-label="Command"
                value={cmd}
                onChange={(e) => C(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                    pos.current = Math.max(
                      0,
                      Math.min(
                        s.history.length,
                        pos.current + (e.key === "ArrowUp" ? -1 : 1),
                      ),
                    );
                    C(s.history[pos.current]?.command || "");
                  }
                }}
              />
            </form>
          </div>
        </div>
      </div>
      <div className="labBar">
        <span role="status">
          {ready && <CircleCheck />}
          {checked
            ? ready
              ? "All tasks passed"
              : "Complete task " + (tasks.indexOf(false) + 1)
            : ready
              ? "Workspace ready"
              : tasks.filter(Boolean).length + " / 3 tasks"}
        </span>
        <small>Linux　•　Terminal　•　File system</small>
        <button className="main right" onClick={check}>
          {checked && ready
            ? u.passes["fde-0"]
              ? "Return to road"
              : "Submit work"
            : "Check exercise"}
        </button>
      </div>
    </div>
  );
}
