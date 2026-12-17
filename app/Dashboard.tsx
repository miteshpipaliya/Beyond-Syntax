import {
  ArrowRight,
  Box,
  Check,
  ClipboardList,
  MessageCircle,
  Play,
  UserPlus,
  Users,
} from "lucide-react";
import { blocked, day, paths } from "./domain";
import { Link, message, useApp } from "./store";
import { lessons } from "./Learn";

export function ago(t: number) {
  const m = Math.max(0, Math.floor((Date.now() - t) / 60000));
  return m === 0
    ? "just now"
    : m < 60
      ? m + "m ago"
      : m < 1440
        ? Math.floor(m / 60) + "h ago"
        : Math.floor(m / 1440) + "d ago";
}

const plans: Record<string, string[]> = {
  rust: [
    "Finish Ownership and borrowing",
    "Build a small CLI in Rust",
    "Read: Lifetimes in depth",
    "Solve 3 systems design drills",
  ],
  fde: [
    "Set up a Linux workspace",
    "Commit a project with Git",
    "Map an API response",
    "Review a customer brief",
  ],
  agents: [
    "Practice Python slicing",
    "Validate structured output",
    "Compare retrieval scores",
    "Write an evaluation case",
  ],
};

export function Dashboard() {
  const { d, u, flag, flip } = useApp(),
    track = paths.find((x) => x.id === u.track)!,
    next = lessons[u.track].findIndex((_, i) => !u.passes[u.track + "-" + i]);
  const days = Object.values(u.passes).map((t) => day(t, u.zone));
  const today = Date.parse(day(Date.now(), u.zone)),
    week = Array.from(
      { length: 7 },
      (_, i) => new Date(today - (6 - i) * 86400000),
    );
  const plan = plans[u.track],
    start = day(
      today - ((new Date(today).getUTCDay() + 6) % 7) * 86400000,
      "UTC",
    );
  const key = (i: number) => "plan-" + start + "-" + u.track + "-" + i;
  const done = plan.filter((_, i) => flag(key(i))).length;
  const openings = d.projects.filter(
    (x) =>
      x.status === "Open" &&
      x.people.length < x.limit &&
      !x.people.includes(u.id) &&
      !x.apps[u.id] &&
      !blocked(u, d.users[x.owner]),
  );
  const project =
    (u.track === "rust" && openings.find((x) => x.id === "mini-kv")) ||
    openings.find((x) => x.track === u.track) ||
    openings[0];
  const entries = d.entries.filter((x) => !blocked(u, d.users[x.author]));
  const posts = entries
    .filter((e) => e.title)
    .sort(
      (a, b) =>
        Number(b.track === u.track) - Number(a.track === u.track) ||
        b.time - a.time,
    )
    .slice(0, 3);
  return (
    <div className="dashboard split">
      <section>
        <h1>Welcome back, {u.name.split(" ")[0]}</h1>
        <p className="today">
          {new Date(today).toLocaleDateString("en-US", {
            timeZone: "UTC",
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
        <div className={"feature " + u.track}>
          <h2>{track.name}</h2>
          <span>
            {next < 0
              ? "Sample journey complete"
              : String(next + 1).padStart(2, "0") +
                "  /  " +
                (u.track === "rust" && next === 2
                  ? "Ownership and borrowing"
                  : lessons[u.track][next].name)}
          </span>
          <Link className="btn main" to={"/learn/" + u.track}>
            <Play fill="currentColor" size={20} />
            {next < 0 ? "Review lessons" : "Resume lesson"}
          </Link>
        </div>
        <div className="barTitle">
          <h2>Your learning activity</h2>
          <small>Last 7 days</small>
        </div>
        <div className="seven">
          {week.map((date) => {
            const iso = date.toISOString().slice(0, 10),
              count = days.filter((t) => t === iso).length;
            return (
              <button
                key={iso}
                onClick={() =>
                  message(iso + " · " + count + " checkpoints passed")
                }
                className="box"
              >
                {date.toLocaleDateString("en-US", {
                  weekday: "short",
                  timeZone: "UTC",
                })}
                <small>
                  {date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  })}
                </small>
                <span className={"tick " + (count ? "checked" : "")}>
                  {count > 0 && <Check />}
                </span>
              </button>
            );
          })}
        </div>
        <div className="barTitle">
          <h2>Recent discussions</h2>
          <Link to="/community">
            View community <ArrowRight size={17} />
          </Link>
        </div>
        <div className="box recent">
          {posts.map((e) => (
            <Link key={e.id} to={"/community/posts/" + e.id}>
              <MessageCircle />
              <span>
                {e.title}
                <small>
                  {e.tags || e.track || "Community"}　·　
                  {entries.filter((r) => r.parent === e.id).length} replies
                </small>
              </span>
              <small>{ago(e.time)}</small>
            </Link>
          ))}
          {!posts.length && <Link to="/community">Start a discussion</Link>}
        </div>
      </section>
      <section className="sideStack">
        <div className="box plan">
          <h2>
            <ClipboardList />
            This week’s plan
          </h2>
          <p>Stay consistent and ship progress.</p>
          {plan.map((t, i) => (
            <button
              key={i}
              aria-pressed={flag(key(i))}
              onClick={() => flip(key(i))}
            >
              <span className={"tick " + (flag(key(i)) ? "checked" : "")}>
                {flag(key(i)) && <Check />}
              </span>
              {t}
            </button>
          ))}
          <div className="row">
            <progress value={done} max="4" aria-label="Weekly plan" />
            {done} / 4
          </div>
        </div>
        <div className="box opening">
          <h2>
            <Users />
            Team project opening
          </h2>
          {project ? (
            <div className="box">
              <div className="projectLine">
                <Box />
                <div>
                  <h3>{project.title}</h3>
                  <p>{project.body}</p>
                </div>
              </div>
              <div className="row">
                {project.skills.split(",").map((s) => (
                  <span className="pill" key={s}>
                    {s}
                  </span>
                ))}
                <span className="pill">Team</span>
              </div>
              <div className="needed">
                <Users size={20} />
                Looking for {project.limit - project.people.length} more{" "}
                {project.limit - project.people.length === 1
                  ? "contributor"
                  : "contributors"}
              </div>
              <Link className="btn main" to={"/projects/" + project.id}>
                <UserPlus />
                Join project
              </Link>
            </div>
          ) : (
            <Link className="btn" to="/projects">
              Explore projects →
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
