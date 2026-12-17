import { useState } from "react";
import {
  Clock3,
  LockKeyhole,
  CircleCheck,
  Play,
  Zap,
  List,
  Map,
  BookOpen,
} from "lucide-react";
import { Link, useApp } from "./store";
import { brand } from "./config";

const spots = [
  [37.1, 82.6],
  [49.65, 58.6],
  [59.6, 32.5],
  [62.1, 10.7],
];
const names = [
  "Borrowing",
  "Moves",
  "Ownership",
  "Result",
  "Iterators",
  "Queues",
];
const goals = [
  [
    "Understand how String values move",
    "Pass a string slice to a function",
    "Keep using the original binding",
  ],
  [
    "Trace a value through assignment",
    "Identify which binding owns the string",
    "Distinguish moving from cloning",
  ],
  [
    "Understand Rust’s ownership model and its goals",
    "Learn how borrowing affects memory and resource management",
    "Apply mutable references in practical code examples",
  ],
  [
    "Recognize the Ok and Err variants",
    "Choose a fallback value",
    "Predict what unwrap_or returns",
  ],
  [
    "Read a half-open range",
    "Filter values with a predicate",
    "Count the remaining items",
  ],
  [
    "Trace work through a queue",
    "Use modulo to rotate workers",
    "Predict which worker gets each task",
  ],
];
export function Factory({
  current,
  arrived,
}: {
  current: number;
  arrived: boolean;
}) {
  const { u, d, flag, flip } = useApp();
  const cur = current < 0 ? 5 : current;
  const [selected, select] = useState(cur),
    [chapter, setChapter] = useState(cur < 3 ? 0 : 1);
  const list = flag("list"),
    key = (i: number) => "rust-" + i;
  const status = (i: number) =>
    u.passes[key(i)]
      ? "Passed"
      : i > cur
        ? "Locked"
        : d.attempts.some((a) => a.who === u.id && a.key === key(i))
          ? "Needs revision"
          : u.drafts[key(i)] || u.drafts[key(i) + "q"]
            ? "In progress"
            : "Available";
  const indices = chapter ? [2, 3, 4, 5] : [0, 1, 2, 3],
    locked = selected > cur;
  const open = (i: number) => {
    select(i);
    if (!indices.includes(i)) setChapter(i >= 3 ? 1 : 0);
  };
  return (
    <div className="routeView">
      <div className="routeHeading">
        <h1>Rust &amp; Systems Engineering</h1>
        <div className="row">
          <select
            aria-label="Chapter"
            value={chapter}
            onChange={(e) => {
              const n = Number(e.target.value);
              setChapter(n);
              select(Math.max(n * 3, Math.min(n * 3 + 2, cur)));
            }}
          >
            <option value={0}>Chapter 1　/　Foundations</option>
            <option value={1}>Chapter 2　/　Applied skills</option>
          </select>
          <button onClick={() => flip("list")}>
            {list ? <Map /> : <List />}
            {list ? "Map view" : "List view"}
          </button>
          <Link className="inline" to="/learn">
            <BookOpen size={18} />
            Journeys
          </Link>
          {arrived && <small role="status">Checkpoint passed</small>}
          <small className="right">
            {Object.keys(u.passes).length * brand.xp} XP
          </small>
        </div>
      </div>
      <div className="factoryLayout">
        <div className={list ? "list" : "factory"}>
          {(list ? [0, 1, 2, 3, 4, 5] : indices).map((i, j) => {
            const [x, y] = spots[j % 4],
              state = status(i);
            return (
              <button
                key={i}
                id={"n" + i}
                className={
                  "station " +
                  (i === cur && current >= 0 ? "nextStop " : "") +
                  (state === "Locked" ? "future" : "")
                }
                aria-pressed={selected === i}
                style={{ left: x + "%", top: y + "%" }}
                onClick={() => open(i)}
              >
                {state === "Passed" ? (
                  <CircleCheck />
                ) : (
                  <>
                    {state === "Locked" && <LockKeyhole />}
                    <b>0{i + 1}</b>
                  </>
                )}
                {names[i]}
                <span className={list ? "right" : "sr-only"}>{state}</span>
              </button>
            );
          })}
        </div>
        <div className="lessonSide">
          <div className="box">
            <small>Lesson 0{selected + 1}</small>
            <h2>{names[selected]}</h2>
            <div className="row">
              <span>
                <Clock3 />
                15 min
              </span>
              <span>
                <Zap />+{brand.xp} XP
              </span>
            </div>
            <h3>Lesson objectives</h3>
            <ul>
              {goals[selected].map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            {locked ? (
              <>
                <p>Pass {names[cur]} first.</p>
                <Link className="btn main" to={"/learn/rust/" + cur}>
                  Go to required level
                </Link>
              </>
            ) : (
              <Link className="btn main" to={"/learn/rust/" + selected}>
                <Play />
                {u.passes[key(selected)]
                  ? "Review lesson"
                  : status(selected) === "Available"
                    ? "Start lesson"
                    : "Resume lesson"}
              </Link>
            )}
          </div>
          {current === -1 ? (
            <Link className="btn" to={"/passport/" + u.handle}>
              Journey complete · View evidence
            </Link>
          ) : (
            selected !== cur && (
              <button onClick={() => open(cur)}>Jump to current lesson</button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
