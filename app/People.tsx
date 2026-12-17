import { useState } from "react";
import {
  Box,
  Github,
  Layers,
  FileText,
  Eye,
  Pencil,
  Terminal,
  Award,
  Lock,
  Trophy,
} from "lucide-react";
import {
  User,
  DB,
  Project,
  day,
  paths,
  rewards,
  thresholds,
  blocked,
  user,
  uid,
  notify,
  streak,
} from "./domain";
import {
  copy,
  go,
  Link,
  message,
  missing,
  save,
  switchTo,
  useApp,
} from "./store";
import { Face } from "./App";
import { readImage } from "./Social";
import { brand } from "./config";
import { lessons } from "./Learn";
const stats = (a: User) =>
  streak(
    Object.values(a.passes).map((x) => day(x, a.zone)),
    day(Date.now(), a.zone),
  );
function safe(s: string) {
  if (!s) return true;
  try {
    const url = new URL(s);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}
export function Profile({ fresh = false }: { fresh?: boolean }) {
  const { u, users, flip, flag, draft } = useApp(),
    [form, F] = useState(() => (fresh ? user("", "") : { ...u })),
    [err, E] = useState("");
  function field(
    k:
      | "name"
      | "handle"
      | "bio"
      | "github"
      | "portfolio"
      | "reminder"
      | "start"
      | "end",
    title: string,
    type = "text",
  ) {
    return (
      <label>
        {title}
        <input
          type={type}
          maxLength={k === "name" ? 32 : 160}
          value={form[k]}
          onChange={(e) => F({ ...form, [k]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <>
      <h1>{fresh ? "Start your journey" : "Settings"}</h1>
      <form
        className="panel stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const id = fresh ? "local" + uid().slice(0, 6) : u.id,
            handle = form.handle.trim().toLowerCase() || id;
          if (
            !form.name.trim() ||
            !/^[-a-z0-9_]{2,32}$/.test(handle) ||
            users.some((a) => a.id !== id && a.handle === handle) ||
            !safe(form.github) ||
            !safe(form.portfolio)
          )
            return E(
              "Enter a name, unique handle (2–32 letters, numbers, _ or -) and HTTPS links.",
            );
          await save((s) => {
            const a = s.users[id] || user(id, form.name);
            s.users[id] = {
              ...form,
              id,
              handle,
              flags: a.flags,
              drafts: a.drafts,
              claims: a.claims,
              passes: a.passes,
            };
          });
          if (fresh) switchTo(id);
          go(fresh ? "/learn/" + form.track : "/home");
          message("Profile saved");
        }}
      >
        <Face a={form} />
        <label>
          Local avatar
          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              readImage(e.target.files?.[0], (avatar) => F({ ...form, avatar }))
            }
          />
        </label>
        {field("name", "Display name")}
        {field("handle", "Handle (optional)")}
        <label>
          Experience
          <select
            value={form.skill}
            onChange={(e) => F({ ...form, skill: e.target.value })}
          >
            {["Beginner", "Intermediate", "Advanced"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Journey
          <select
            value={form.track}
            onChange={(e) => F({ ...form, track: e.target.value })}
          >
            {paths.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <h3>Study days</h3>
        <div className="row">
          {"Mon Tue Wed Thu Fri Sat Sun".split(" ").map((x) => (
            <button
              className={form.days.includes(x) ? "active" : ""}
              type="button"
              key={x}
              onClick={() =>
                F({
                  ...form,
                  days: form.days.includes(x)
                    ? form.days.replace(x, "")
                    : form.days + " " + x,
                })
              }
            >
              {x}
            </button>
          ))}
        </div>
        {field("reminder", "Optional daily reminder", "time")}
        {!fresh && (
          <>
            {field("bio", "Bio")}
            {field("github", "GitHub URL", "url")}
            {field("portfolio", "Portfolio URL", "url")}
            <h2>Privacy and reminders</h2>
            {(["visible", "requests", "rank", "paused"] as const).map(
              (k, i) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={form[k]}
                    onChange={() => F({ ...form, [k]: !form[k] })}
                  />
                  {
                    [
                      "Show Passport to demo profiles",
                      "Allow direct requests",
                      "Join rankings with public Passport",
                      "Pause reminders",
                    ][i]
                  }
                </label>
              ),
            )}
            <label>
              Time zone
              <select
                value={form.zone}
                onChange={(e) => F({ ...form, zone: e.target.value })}
              >
                {Array.from(
                  new Set([form.zone, ...Intl.supportedValuesOf("timeZone")]),
                ).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            {field("start", "Quiet from", "time")}
            {field("end", "Quiet until", "time")}
            <p>
              Reminders run while the app is open. Closed-app phone delivery
              requires additional infrastructure.
            </p>
            <button
              type="button"
              onClick={async () => {
                if (form.alerts) return F({ ...form, alerts: false });
                try {
                  if ((await Notification.requestPermission()) === "granted")
                    return F({ ...form, alerts: true });
                } catch {}
                message(
                  "Browser notifications unavailable. In-app reminders remain available.",
                );
              }}
            >
              {form.alerts ? "Disable" : "Enable"} browser alerts
            </button>
            <button
              type="button"
              onClick={() => {
                message("Ready for your next lesson?");
                if (form.alerts)
                  try {
                    new Notification("Ready for your next lesson?");
                  } catch {}
              }}
            >
              Test reminder
            </button>
          </>
        )}
        {err && <p role="alert">{err}</p>}
        <button className="main" type="submit">
          {fresh ? "Create local profile" : "Save settings"}
        </button>
      </form>
      {!fresh && (
        <div className="panel stack">
          <h2>Instant preferences</h2>
          <select
            aria-label="Theme"
            value={u.drafts.theme || "dark"}
            onChange={(e) => draft("theme", e.target.value)}
          >
            {["dark", "light", "system"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {["Learning", "Community", "Projects", "Messages"].map((t) => (
            <label key={t}>
              <input
                type="checkbox"
                key={String(flag("off-" + t))}
                defaultChecked={!flag("off-" + t)}
                onChange={() => flip("off-" + t)}
              />
              {t} notifications
            </label>
          ))}
          {["Activity", "Links", "Evidence"].map((t) => (
            <label key={t}>
              <input
                type="checkbox"
                key={String(flag("hide-" + t))}
                defaultChecked={!flag("hide-" + t)}
                onChange={() => flip("hide-" + t)}
              />
              Include {t} on public Passport
            </label>
          ))}
          {users
            .filter((a) => flag("block-" + a.id))
            .map((a) => (
              <button key={a.id} onClick={() => flip("block-" + a.id)}>
                Unblock {a.name}
              </button>
            ))}
        </div>
      )}
    </>
  );
}
function Badges({ a }: { a: User }) {
  const { d } = useApp(),
    n = Object.keys(a.passes).length;
  const values = [
    n || d.attempts.some((x) => x.who === a.id),
    n,
    d.projects.some((p) => p.owner === a.id),
    d.entries.some(
      (e) => d.entries.find((x) => x.id === e.accepted)?.author === a.id,
    ),
    d.projects.some((p) => p.people.includes(a.id) && p.people.length > 1),
    ...paths.map((p) => !!a.passes[p.id + "-5"]),
  ];
  return (
    <div className="grid">
      {[
        "First submission",
        "First pass",
        "List a project",
        "Accepted answer",
        "Join a team",
        ...paths.map((p) => "Finish " + p.id),
      ].map((b, i) => (
        <div className="panel row" key={b}>
          {values[i] ? <Award className="accent" /> : <Lock />}
          {b}
        </div>
      ))}
    </div>
  );
}
function Activity({ a }: { a: User }) {
  const stamp = Date.parse(day(Date.now(), a.zone)),
    ms = 86400000;
  const first = stamp - 364 * ms,
    offset = (new Date(first).getUTCDay() + 6) % 7;
  const days = Array.from({ length: 365 }, (_, i) =>
    new Date(first + i * ms).toISOString().slice(0, 10),
  );
  const counts = new Map<string, number>();
  for (const time of Object.values(a.passes)) {
    const key = day(time, a.zone);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const columns = Math.ceil((365 + offset) / 7);
  return (
    <div className="box historyBox">
      <h2>
        <Github />
        Activity (last 12 months)
      </h2>
      <div className="calendar">
        <div style={{ "--columns": columns } as React.CSSProperties}>
          <div className="monthNames">
            {days.map((date, i) =>
              date.endsWith("-01") && i < 354 ? (
                <span
                  key={date}
                  style={{ gridColumn: Math.floor((i + offset) / 7) + 1 }}
                >
                  {new Date(date).toLocaleDateString("en-US", {
                    month: "short",
                    timeZone: "UTC",
                  })}
                </span>
              ) : null,
            )}
          </div>
          <div className="heatRow">
            <div>
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="heat">
              {Array.from({ length: offset }, (_, i) => (
                <span key={i} />
              ))}
              {days.map((date) => {
                const n = counts.get(date) || 0;
                const practice = a.demoPractice?.[date] || 0;
                const text =
                  date +
                  " · " +
                  n +
                  " first passes" +
                  (practice
                    ? " · " + practice + " demo practice sessions"
                    : "");
                return (
                  <button
                    key={date}
                    className={n ? "yes" : "rest"}
                    data-level={Math.min(n + practice, 4)}
                    title={text}
                    aria-label={text}
                    onClick={() => message(text)}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="legend">
        Less
        {[0, 1, 2, 3, 4].map((l) => (
          <i key={l} data-level={l} />
        ))}
        More
        {a.id === "showcase" && (
          <span className="right">Demo practice and first passes</span>
        )}
      </div>
    </div>
  );
}
export function Passport({ id }: { id: string }) {
  const { users, u, d } = useApp(),
    a = users.find((a) => a.handle === id),
    [preview, V] = useState(false);
  if (!a || blocked(a, u) || (!a.visible && u.id !== a.id)) return missing();
  const owner = a.id === u.id,
    show = (s: string) => (owner && !preview) || !a.flags.includes("hide-" + s);
  const days = stats(a),
    xp = Object.keys(a.passes).length * brand.xp;
  const evidence = d.projects.filter(
    (p) =>
      p.work[a.id]?.review &&
      p.work[a.id]?.shared &&
      !blocked(u, d.users[p.owner]),
  );
  const skills = [
    { name: "Rust", tech: "rust", key: "rust" },
    { name: "Python", tech: "py", key: "agents" },
    { name: "FDE", tech: "fde", key: "fde" },
    ...["Docker", "Kubernetes"]
      .filter((t) => evidence.some((p) => p.skills.includes(t)))
      .map((t) => ({ name: t, tech: t.toLowerCase(), key: "" })),
  ];
  return (
    <div className="identity">
      <div className="eyebrow">05 ENGINEERING PASSPORT</div>
      <div className="passportTop">
        <h1>Engineering Passport</h1>
        <span className="pill inline">
          <Lock size={16} />
          {a.visible ? "Local public" : "Private"}
        </span>
        {owner && (
          <>
            <button className="right btn outline" onClick={() => V(!preview)}>
              <Eye />
              {preview ? "Owner view" : "Preview"}
            </button>
            <Link to="/settings" className="btn main">
              <Pencil />
              Edit profile
            </Link>
          </>
        )}
      </div>
      <div className="box profileCard">
        <div className="about">
          <Face a={a} />
          <div>
            <h2>{a.name}</h2>
            <small>@{id}</small>
            <p>{a.bio}</p>
          </div>
        </div>
        {show("Activity") && (
          <div className="stats">
            <div>
              <b>{xp.toLocaleString("en-US")}</b> XP
            </div>
            <div>
              <b>{days.count}</b>
              <small>learning days</small>
            </div>
            <div>
              <b>{days.current}</b>
              <small>day streak</small>
            </div>
          </div>
        )}
        <a
          className="medals"
          href="#badges"
          aria-label="View achievement badges"
          style={{ opacity: xp ? 1 : 0.35 }}
        />
      </div>
      {show("Activity") && <Activity a={a} />}
      {show("Evidence") && (
        <div className="skillGrid">
          <div className="box">
            <h2>
              <Layers />
              Assessed skills
            </h2>
            {skills.map(({ name, tech, key }) => {
              const records = key
                ? lessons[key].flatMap((task, i) => {
                    const k = key + "-" + i;
                    return a.passes[k]
                      ? [
                          task.name +
                            " · " +
                            day(a.passes[k], a.zone) +
                            " · " +
                            (d.attempts.some(
                              (t) => t.key === k && t.pass && t.who === a.id,
                            )
                              ? "Local guided check"
                              : "Sample record"),
                        ]
                      : [];
                  })
                : [];
              const reviews = evidence
                .filter((p) => p.skills.includes(name))
                .map((p) => p.title + " · Demo peer review");
              const all = [...records, ...reviews];
              return (
                <details key={name}>
                  <summary>
                    <span className={"tech " + tech}>
                      {tech === "fde" && <Terminal />}
                    </span>
                    <strong>{name}</strong>
                    {key ? (
                      <progress
                        value={records.length}
                        max="6"
                        aria-label={name + " checkpoints"}
                      />
                    ) : (
                      <meter
                        value={reviews.length}
                        max={Math.max(1, evidence.length)}
                        aria-label={name + " projects"}
                      />
                    )}
                    <small>
                      <FileText size={17} />
                      {all.length} evidence
                    </small>
                  </summary>
                  {all.length ? (
                    all.map((x) => <p key={x}>{x}</p>)
                  ) : (
                    <p>No recorded evidence yet.</p>
                  )}
                </details>
              );
            })}
            {a.passes["two-sum"] && (
              <details>
                <summary>DSA · Arrays</summary>
                <p>
                  Two Sum · Local test cases passed ·{" "}
                  {day(a.passes["two-sum"], a.zone)}
                </p>
              </details>
            )}
          </div>
          <div className="box">
            <h2>
              <Box />
              Project evidence
            </h2>
            {evidence.length === 0 && (
              <p>
                No shared contributions yet.{" "}
                {owner && <Link to="/projects">Explore projects →</Link>}
              </p>
            )}
            {evidence.map((p) => (
              <Link
                key={p.id}
                className="projectProof"
                to={"/projects/" + p.id}
              >
                <span className={p.id === "dev-atlas" ? "atlas" : ""} />
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.work[a.id].text}</p>
                  <div className="row">
                    {p.skills.split(",").map((t) => (
                      <span key={t} className="pill">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
      <div className="row profileLinks">
        {owner && (
          <>
            {a.visible && (
              <button onClick={() => copy(location.origin + "/passport/" + id)}>
                Copy same-browser link
              </button>
            )}
            <button onClick={() => window.print()}>Print</button>
          </>
        )}
        {show("Links") && (
          <>
            {a.github && <a href={a.github}>GitHub ↗</a>}
            {a.portfolio && <a href={a.portfolio}>Portfolio ↗</a>}
          </>
        )}
        {show("Activity") && <small>Longest streak · {days.best} days</small>}
      </div>
      <h2 id="badges">Badges</h2>
      <Badges a={a} />
    </div>
  );
}
export function Rewards() {
  const { u } = useApp(),
    s = stats(u),
    days = brand.consecutive ? s.current : s.count;
  return (
    <>
      <h1>Rewards</h1>
      <p>
        Illustrative rewards only. No orders or shipping. {days}{" "}
        {brand.consecutive ? "consecutive" : "cumulative"} days. A first pass
        earns a learning day. A missed day resets the streak only.
      </p>
      <div className="grid">
        {rewards.map((r, i) => {
          const n = i === 5 ? u.referrals : days;
          return (
            <div key={r} className="panel">
              <Trophy />
              <h3>{r}</h3>
              <p>
                {n} / {thresholds[i]} {i === 5 ? "qualified referrals" : "days"}
              </p>
              <button
                disabled={n < thresholds[i] || u.claims.includes(i)}
                onClick={() =>
                  save((_, a) => {
                    if (!a.claims.includes(i)) a.claims.push(i);
                  })
                }
              >
                {u.claims.includes(i)
                  ? "Claimed"
                  : n < thresholds[i]
                    ? "Locked"
                    : "Claim demo reward"}
              </button>
            </div>
          );
        })}
      </div>
      <p>Referrals qualify after a first pass. Sample count only.</p>
      <button
        onClick={() => copy(location.origin + "/onboarding?ref=" + u.handle)}
      >
        Copy demo referral link
      </button>
      <h2>Achievements</h2>
      <Badges a={u} />
    </>
  );
}
export function League() {
  const { users, u } = useApp(),
    [period, P] = useState(0),
    [track, T] = useState(""),
    [cohort, C] = useState("");
  const rows = users
    .filter(
      (a) =>
        a.visible &&
        a.rank &&
        !blocked(u, a) &&
        (!cohort || a.flags.includes("joined-" + cohort)),
    )
    .map((a) => ({
      a,
      n: Object.entries(a.passes).filter(
        ([k, t]) =>
          k.startsWith(track) &&
          (!period || t > Date.now() - period * 86400000),
      ).length,
    }))
    .sort((a, b) => b.n - a.n || a.a.name.localeCompare(b.a.name));
  return (
    <>
      <h1>Leaderboard</h1>
      <p>
        First pass = {brand.xp} XP · Ties sorted by name.{" "}
        {rows.find((r) => r.a === u)
          ? "Your rank #" + (rows.findIndex((r) => r.a === u) + 1)
          : "Opt in with a public profile in Settings."}
      </p>
      <div className="row">
        <select aria-label="Study group" onChange={(e) => C(e.target.value)}>
          <option value="">All groups</option>
          <option value="weekday">Weekday</option>
          <option value="weekend">Weekend</option>
        </select>
        <select aria-label="Period" onChange={(e) => P(+e.target.value)}>
          <option value="0">All time</option>
          <option value="7">Weekly</option>
          <option value="30">Monthly</option>
        </select>
        <select aria-label="Track" onChange={(e) => T(e.target.value)}>
          <option value="">All journeys</option>
          {paths.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      {!rows.length && <p>No learners have joined this ranking yet.</p>}
      {rows.map(({ a, n }, i) => (
        <Link className="line" key={a.id} to={"/passport/" + a.handle}>
          #{i + 1}
          <Face a={a} />
          {a.name}
          <small className="right">
            {n} passes · {n * brand.xp} XP
          </small>
        </Link>
      ))}
    </>
  );
}
export function Projects({
  id,
  params,
}: {
  id: string;
  params: URLSearchParams;
}) {
  const { u, d, flag, flip, users } = useApp(),
    [view, V] = useState("All"),
    [q, Q] = useState(""),
    [text, B] = useState(""),
    [difficulty, D] = useState(""),
    [journey, J] = useState("");
  const projects = d.projects.filter((p) => !blocked(u, d.users[p.owner])),
    p = projects.find((p) => p.id === id);
  if (!id) {
    const filtered = projects.filter(
      (p) =>
        [p.title, p.body, p.role, p.skills, p.hours]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()) &&
        (!journey || p.track === journey) &&
        p.difficulty.includes(difficulty) &&
        (view === "All" ||
          (view === "Mine"
            ? p.people.includes(u.id) || p.apps[u.id]
            : view === "Saved"
              ? flag("project" + p.id)
              : p.status === "Open" && p.people.length < p.limit)),
    );
    return (
      <>
        <div className="row">
          <h1>Projects</h1>
          <Link className="btn main right" to="/projects/new">
            + New project
          </Link>
        </div>
        <div className="tabs">
          {["All", "Mine", "Saved", "Recruiting"].map((k) => (
            <button
              key={k}
              className={view === k ? "active" : ""}
              onClick={() => V(k)}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="row">
          <input
            placeholder="Search role, tech, commitment…"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          <select aria-label="Journey" onChange={(e) => J(e.target.value)}>
            <option value="">All journeys</option>
            {paths.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select aria-label="Difficulty" onChange={(e) => D(e.target.value)}>
            <option value="">All levels</option>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
        {filtered.map((x) => (
          <Link key={x.id} className="panel tile" to={"/projects/" + x.id}>
            <small>
              {x.skills} · {x.difficulty}
            </small>
            <h2>{x.title}</h2>
            <p>{x.body}</p>
            <strong>
              {x.role} · {x.hours} ·{" "}
              {x.status === "Open"
                ? x.limit - x.people.length + " seats"
                : x.status}
            </strong>
          </Link>
        ))}
        {!filtered.length && <p>No projects in this view.</p>}
      </>
    );
  }
  const mine = p?.owner === u.id;
  if (id === "new" || (mine && params.has("edit")))
    return (
      <form
        className="panel stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            v = (s: string) => String(f.get(s) || "").trim(),
            key = p?.id || uid();
          if (
            !safe(v("url")) ||
            ["title", "role", "skills", "hours", "body"].some((k) => !v(k))
          )
            return message("Complete required fields and use HTTPS.");
          await save((s) => {
            const item = s.projects.find((x) => x.id === key);
            const data = {
              title: v("title"),
              body: v("body"),
              limit: +v("limit") + 1,
              skills: v("skills"),
              role: v("role"),
              hours: v("hours"),
              url: v("url"),
              difficulty: v("difficulty"),
              track: v("track"),
            };
            if (item) {
              if (item.people.length <= data.limit) Object.assign(item, data);
            } else
              s.projects.push({
                ...data,
                id: key,
                people: [u.id],
                owner: u.id,
                status: "Open",
                apps: {},
                work: {},
              });
          });
          go("/projects/" + key);
        }}
      >
        <h2>Project details</h2>
        {(["title", "body", "role", "skills", "hours", "url"] as const).map(
          (k, i) => (
            <label key={k}>
              {
                [
                  "Project title",
                  "Goal, scope and collaboration expectations",
                  "Role",
                  "Skills",
                  "Weekly commitment",
                  "Repository (optional)",
                ][i]
              }
              <input
                required={i !== 5}
                name={k}
                maxLength={i === 1 ? 800 : 150}
                defaultValue={p?.[k]}
              />
            </label>
          ),
        )}
        <label>
          Seats to fill
          <input
            type="number"
            min={Math.max(1, (p?.people.length || 1) - 1)}
            max={20}
            name="limit"
            defaultValue={(p?.limit || 2) - 1}
            required
          />
        </label>
        <select
          aria-label="Difficulty"
          name="difficulty"
          defaultValue={p?.difficulty}
        >
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
        <select aria-label="Journey" name="track" defaultValue={p?.track}>
          {paths.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
        <button className="main">Save project</button>
      </form>
    );
  if (!p) return missing();
  const app = p.apps[u.id],
    member = p.people.includes(u.id),
    available = p.status === "Open" && p.people.length < p.limit,
    route = "/projects/" + id;
  function mutate(fn: (x: Project, s: DB) => void) {
    save((s) => {
      const x = s.projects.find((a) => a.id === id);
      if (x) fn(x, s);
    });
  }
  return (
    <>
      <Link to="/projects">← Projects</Link>
      <h1>{p.title}</h1>
      <p>{p.body}</p>
      <strong>
        {p.skills} · {p.role} · {p.hours} ·{" "}
        {available
          ? p.limit - p.people.length + " seats left"
          : p.status === "Open"
            ? "Full"
            : p.status}
      </strong>
      {p.url && <a href={p.url}>Repository (self-reported) ↗</a>}
      <div className="row">
        <button onClick={() => flip("project" + id)}>
          {flag("project" + id) ? "Unsave" : "Save"}
        </button>
        {mine && (
          <>
            <Link to={route + "?edit"}>Edit</Link>
            {["Closed", "Archived", "Completed", "Open"]
              .filter((k) => p.status !== k)
              .map((k) => (
                <button key={k} onClick={() => mutate((x) => (x.status = k))}>
                  Set {k}
                </button>
              ))}
          </>
        )}
      </div>
      {mine && available && (
        <label>
          Invite a learner to apply
          <select
            value=""
            onChange={(e) => {
              const target = e.target.value;
              if (!target) return;
              mutate((x, s) => {
                x.invited ??= [];
                if (x.invited.includes(target)) return;
                x.invited.push(target);
                notify(
                  s,
                  target,
                  u.id,
                  "Projects",
                  u.name + " invited you to apply for " + x.title,
                  route,
                );
                message("Local invitation saved");
              });
            }}
          >
            <option value="">Select learner</option>
            {users
              .filter(
                (a) =>
                  a.visible &&
                  !blocked(u, a) &&
                  !p.people.includes(a.id) &&
                  !p.apps[a.id] &&
                  !p.invited?.includes(a.id),
              )
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
          </select>
        </label>
      )}
      {p.invited?.includes(u.id) && !app && available && (
        <small>You were invited to apply.</small>
      )}
      <h3>
        Team ·{" "}
        {p.people
          .filter((a) => !blocked(u, d.users[a]))
          .map((a) => d.users[a].name)
          .join(", ")}
      </h3>
      {member ? (
        <>
          <Link className="btn main" to={"/chat/proj-" + id}>
            Open team room
          </Link>
          {!mine && (
            <button
              onClick={() =>
                mutate((x) => {
                  x.people = x.people.filter((a) => a !== u.id);
                  delete x.apps[u.id];
                })
              }
            >
              Leave team
            </button>
          )}
          <textarea
            placeholder="Describe your contribution"
            value={text}
            onChange={(e) => B(e.target.value)}
          />
          <button
            disabled={!text.trim()}
            onClick={() => mutate((x) => (x.work[u.id] = { text }))}
          >
            Submit evidence
          </button>
          {Object.entries(p.work)
            .filter(([id]) => !blocked(u, d.users[id]))
            .map(([a, w]) => (
              <article key={a}>
                {d.users[a].name} · {w.text}{" "}
                {w.review
                  ? "✓ Reviewed"
                  : a !== u.id && (
                      <button
                        onClick={() => mutate((x) => (x.work[a].review = u.id))}
                      >
                        Confirm contribution
                      </button>
                    )}
                {a === u.id && w.review && (
                  <button
                    onClick={() =>
                      mutate((x) => (x.work[a].shared = !w.shared))
                    }
                  >
                    {w.shared ? "Hide" : "Show"} on Passport
                  </button>
                )}
              </article>
            ))}
        </>
      ) : app ? (
        <p>
          {app.status}
          {app.status === "Pending" && (
            <button onClick={() => mutate((x) => delete x.apps[u.id])}>
              Withdraw
            </button>
          )}
        </p>
      ) : (
        available && (
          <>
            <textarea
              value={text}
              placeholder="Short pitch"
              onChange={(e) => B(e.target.value)}
            />
            <select
              aria-label="Attach evidence"
              value=""
              onChange={(e) => B(text + " · Passed " + e.target.value)}
            >
              <option value="">Attach passed task</option>
              {Object.keys(u.passes).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <button
              className="main"
              disabled={!text.trim()}
              onClick={() =>
                mutate((x, s) => {
                  if (
                    !x.apps[u.id] &&
                    x.status === "Open" &&
                    x.people.length < x.limit
                  ) {
                    x.apps[u.id] = { pitch: text, status: "Pending" };
                    notify(
                      s,
                      x.owner,
                      u.id,
                      "Projects",
                      u.name + " applied to " + x.title,
                      route,
                    );
                  }
                })
              }
            >
              Apply
            </button>
          </>
        )
      )}
      {mine &&
        Object.entries(p.apps)
          .filter(([id]) => !blocked(u, d.users[id]))
          .map(([a, v]) => (
            <article key={a}>
              {d.users[a].name} · {v.pitch} · {v.status}
              {v.status === "Pending" &&
                ["Accept", "Decline"].map((k, i) => (
                  <button
                    disabled={!i && !available}
                    key={k}
                    onClick={() =>
                      mutate((x, s) => {
                        if (
                          x.apps[a]?.status !== "Pending" ||
                          (!i &&
                            (x.people.length >= x.limit || x.status !== "Open"))
                        )
                          return;
                        x.apps[a].status = i ? "Declined" : "Accepted";
                        if (!i) x.people.push(a);
                        notify(
                          s,
                          a,
                          u.id,
                          "Projects",
                          x.title + " · " + x.apps[a].status,
                          route,
                        );
                      })
                    }
                  >
                    {k}
                  </button>
                ))}
            </article>
          ))}
    </>
  );
}
