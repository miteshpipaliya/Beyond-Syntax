"use client";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowRight,
  Bell,
  Bookmark,
  Compass,
  Flame,
  FolderGit2,
  Gift,
  House,
  IdCard,
  MessageSquare,
  PanelLeft,
  Search,
  Settings,
  Trophy,
  Users,
  X,
  Terminal,
  Workflow,
  Cpu,
  ChevronRight,
  Ellipsis,
  Zap,
} from "lucide-react";
import { brand } from "./config";
import { Scene } from "./Scene";
import { Link, go, useBoot, useApp, save, message, switchTo } from "./store";
import {
  blocked,
  day,
  paths,
  quiet,
  streak,
  notify,
  seed,
  User,
  visibleNotice,
} from "./domain";
import { Feed, Chat, Inbox, unread } from "./Social";
import { Learning, lessons } from "./Learn";
import { Profile, Passport, Rewards, Projects, League } from "./People";
const nav = [
  ["Home", House],
  ["Learn", Compass],
  ["Community", Users],
  ["Chat", MessageSquare],
  ["Projects", FolderGit2],
  ["Leaderboard", Trophy],
  ["Rewards", Gift],
  ["Saved", Bookmark],
  ["Passport", IdCard],
  ["Settings", Settings],
] as const;
export function Face({ a }: { a: User }) {
  return (
    <span
      className="face"
      style={{
        background: ["#385b70", "#614889", "#704635", "#29614c"][
          a.name.length % 4
        ],
      }}
    >
      {a.avatar ? (
        <img src={a.avatar} alt="" />
      ) : (
        a.name.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}
function Logo() {
  return (
    <Link to="/" className="logo">
      <span>
        <Terminal size={24} strokeWidth={3} />
      </span>
      {brand.name}
    </Link>
  );
}
function Landing({
  learner,
  sampleHandle = "maya",
}: {
  learner?: User;
  sampleHandle?: string;
}) {
  const reduce = useReducedMotion(),
    words = brand.tagline.split(" ");
  return (
    <div className="landing">
      <header>
        <Logo />
        <div className="row desk">
          {brand.nav.map((t) => (
            <Link key={t} to={"/" + t.toLowerCase()}>
              {t}
            </Link>
          ))}
        </div>
        <Link className="btn outline" to="/home?demo=1">
          Explore demo <ArrowRight size={16} />
        </Link>
      </header>
      <div className="hero">
        <motion.div
          initial={!learner || reduce ? false : { opacity: 0.92, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="eyebrow">
            <b>●</b> Interactive engineering journeys
          </div>
          <h1>
            {words.slice(0, -1).join(" ")}
            <br />
            <em>{words.at(-1)}</em>
          </h1>
          <p>
            Learn by building real projects. Solve challenges with other
            developers and turn your progress into an engineering passport.
          </p>
          <div className="row">
            <Link className="btn main" to="/onboarding">
              Start fresh <ArrowRight />
            </Link>
            <Link className="btn outline" to="/home?demo=1">
              Explore demo
            </Link>
          </div>
          <small>Local demo · No account required</small>
        </motion.div>
        <Scene preview />
      </div>
      <div className="sectionHead">
        <h2>Choose your journey</h2>
        <Link to="/learn">
          View all <ArrowRight size={16} />
        </Link>
      </div>
      <JourneyTiles learner={learner} />
      <section>
        <h2>How you progress</h2>
        <div className="grid">
          {[
            "Learn a concept and try a guided exercise.",
            "Submit your work and use the feedback to improve.",
            "Pass a checkpoint to unlock the next one.",
          ].map((s, i) => (
            <div key={i}>
              <strong>0{i + 1}</strong>
              <p>{s}</p>
            </div>
          ))}
        </div>
        <Link to={"/passport/" + sampleHandle} className="btn">
          Explore a sample Passport →
        </Link>
      </section>
    </div>
  );
}
export function Tracks() {
  return <JourneyTiles learner={useApp().u} />;
}
function JourneyTiles({ learner }: { learner?: User }) {
  return (
    <div className="grid">
      {paths.map((p, i) => {
        const Icon = [Terminal, Workflow, Cpu][i];
        return (
          <Link
            key={p.id}
            to={"/learn/" + p.id}
            className="panel tile"
            style={{ "--tone": p.color } as React.CSSProperties}
          >
            <div className="row">
              <span className="badgeIcon">
                <Icon size={25} />
              </span>
              <small>{p.months} months</small>
              <ChevronRight className="right" />
            </div>
            <h3>{p.name}</h3>
            <small>
              {learner
                ? Object.keys(learner.passes).filter((k) => k.startsWith(p.id))
                    .length + " / "
                : ""}
              6 sample checkpoints
            </small>
          </Link>
        );
      })}
    </div>
  );
}
function Home() {
  const { u, d } = useApp(),
    p = paths.find((p) => p.id === u.track)!,
    i = lessons[p.id].findIndex((_, i) => !u.passes[p.id + "-" + i]),
    n = d.notices.find((x) => visibleNotice(x, u, d)),
    project = d.projects.find(
      (x) =>
        x.status === "Open" &&
        x.people.length < x.limit &&
        !blocked(u, d.users[x.owner]),
    );
  return (
    <>
      <h1>Welcome, {u.name.split(" ")[0]}</h1>
      <div className="banner">
        <div>
          <small>{p.name}</small>
          <h2>{i < 0 ? "Sample journey complete" : lessons[p.id][i].name}</h2>
          <Link
            className="btn main"
            to={"/learn/" + p.id + (i < 0 ? "" : "/" + i)}
          >
            {i < 0 ? "Review" : "Resume"} <ArrowRight />
          </Link>
        </div>
        <Scene />
      </div>
      <div className="panel">
        <h3>Last seven days</h3>
        <div className="week">
          {Array.from({ length: 7 }, (_, j) => {
            const date = day(Date.now() - (6 - j) * 86400000, u.zone);
            return (
              <span
                key={j}
                className={
                  Object.values(u.passes).some((t) => day(t, u.zone) === date)
                    ? "done"
                    : ""
                }
              >
                {date.slice(5)}
              </span>
            );
          })}
        </div>
      </div>
      <div className="grid">
        {n && (
          <Link className="panel" to={n.url}>
            <small>Recent activity</small>
            <h3>{n.text}</h3>
          </Link>
        )}
        {project && (
          <Link className="panel" to={"/projects/" + project.id}>
            <small>Open role · {project.role}</small>
            <h3>{project.title}</h3>
          </Link>
        )}
        <Link className="panel" to="/community">
          <small>Peer support</small>
          <h3>Ask the community →</h3>
        </Link>
      </div>
      <h2>All journeys</h2>
      <Tracks />
    </>
  );
}
function Finder() {
  const [q, Q] = useState(""),
    { users, u, d } = useApp();
  const items = [
    ...paths.flatMap((p) =>
      lessons[p.id].map((l, i) => [
        "Lesson",
        l.name,
        "/learn/" + p.id + "/" + i,
      ]),
    ),
    ...d.entries
      .filter((e) => e.title && !blocked(u, d.users[e.author]))
      .map((e) => ["Discussion", e.title!, "/community/posts/" + e.id]),
    ...d.projects
      .filter((p) => !blocked(u, d.users[p.owner]))
      .map((p) => ["Project", p.title, "/projects/" + p.id]),
    ...users
      .filter((a) => a.visible && !blocked(u, a))
      .map((a) => [
        "Person",
        a.name + " @" + a.handle,
        "/passport/" + a.handle,
      ]),
  ].filter((a) => a.join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <input
        type="search"
        autoFocus
        aria-label="Search"
        placeholder="Lessons, projects, people…"
        value={q}
        onChange={(e) => Q(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            (e.currentTarget.nextElementSibling as HTMLElement)?.focus();
          }
          if (e.key === "Enter" && items[0]) go(items[0][2]);
        }}
      />
      {items.length ? (
        items.map(([t, n, url]) => (
          <Link
            key={url}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const node =
                  e.key === "ArrowDown"
                    ? e.currentTarget.nextElementSibling
                    : e.currentTarget.previousElementSibling;
                (node as HTMLElement)?.focus();
              }
            }}
            to={url}
            className="line"
          >
            <small>{t}</small> {n}
          </Link>
        ))
      ) : (
        <p>No matches. Try a shorter term.</p>
      )}
    </>
  );
}
export default function App({ landing }: { landing: boolean }) {
  const { db, who, memory } = useBoot();
  if (db) return <Shell key={who} memory={memory} />;
  // Keep public links usable even before the browser finishes loading the app.
  return (
    <>
      <noscript>
        <p>
          Enable JavaScript and reload to use interactive lessons and local
          profiles.
        </p>
      </noscript>
      {landing ? (
        <Landing />
      ) : (
        <main>
          <h1>{brand.name}</h1>
          <p role="status">Loading your local profile…</p>
          <a href="/">Return to the start page →</a>
          <p>
            If this screen stays open, check that JavaScript is enabled and
            refresh the page.
          </p>
        </main>
      )}
    </>
  );
}
function Shell({ memory }: { memory: boolean }) {
  const { d, u, users, flag, flip } = useApp(),
    [href, H] = useState(location.href),
    [modal, M] = useState(""),
    [toast, T] = useState(""),
    [online, O] = useState(navigator.onLine);
  const url = new URL(href),
    params = url.searchParams,
    [page, id = "", level = ""] = url.pathname.slice(1).split("/"),
    notes = d.notices.filter((n) => visibleNotice(n, u, d) && !n.read).length;
  const tally = unread(d, u),
    days = streak(
      Object.values(u.passes).map((t) => day(t, u.zone)),
      day(Date.now(), u.zone),
    );
  useEffect(() => {
    function route() {
      H(location.href);
      M("");
      if (!location.hash) scrollTo(0, 0);
    }
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        M("Search");
      }
    }
    function info(e: Event) {
      T((e as CustomEvent).detail);
    }
    function online() {
      O(navigator.onLine);
    }
    const events = {
      route,
      popstate: route,
      feedback: info,
      online,
      offline: online,
    };
    for (const [k, v] of Object.entries(events)) addEventListener(k, v);
    addEventListener("keydown", key);
    return () => {
      for (const [k, v] of Object.entries(events)) removeEventListener(k, v);
      removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (page === "home" && params.has("demo")) {
      if (u.id !== "maya") switchTo("maya");
      go("/home", true);
    }
  }, [href]);
  useEffect(() => {
    document.title =
      (page ? page[0].toUpperCase() + page.slice(1) + " · " : "") + brand.name;
    if (url.hash)
      setTimeout(() => {
        const node = document.getElementById(url.hash.slice(1));
        if (node) {
          node.scrollIntoView({ block: "center" });
          node.animate(
            [
              { outline: "3px solid #9abe53" },
              { outline: "0px solid transparent" },
            ],
            1600,
          );
        } else T("This item was removed. Showing its parent.");
      }, 150);
  }, [href]);
  useEffect(() => {
    const t = setTimeout(() => T(""), 3400);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const theme = u.drafts.theme || "dark";
    try {
      localStorage.setItem("road-theme", theme);
    } catch {}
    document.documentElement.dataset.theme = theme;
  }, [u.drafts.theme]);
  useEffect(() => {
    if (!u.reminder || u.paused) return;
    const t = setInterval(() => {
      const time = new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: u.zone,
        }),
        stamp = day(Date.now(), u.zone);
      if (
        time === u.reminder &&
        !quiet(time, u.start, u.end) &&
        u.days.includes(
          new Date().toLocaleDateString("en-US", {
            weekday: "short",
            timeZone: u.zone,
          }),
        ) &&
        !d.notices.some((n) => n.id === stamp && n.to === u.id) &&
        !flag("off-Learning")
      ) {
        save((s) =>
          notify(
            s,
            u.id,
            u.id,
            "Learning",
            "Your next lesson is ready",
            "/learn/" + u.track,
            stamp,
          ),
        );
        T("Your next lesson is ready");
        if (
          u.alerts &&
          "Notification" in window &&
          Notification.permission === "granted"
        )
          try {
            new Notification(brand.name, { body: "Your next lesson is ready" });
          } catch {}
      }
    }, 10000);
    return () => clearInterval(t);
  }, [d, u]);
  function list(start = 0, end: number = nav.length) {
    return nav.slice(start, end).map(([name, Icon]) => {
      const path = name.toLowerCase();
      return (
        <Link
          key={name}
          title={name}
          className={
            "nav " +
            (page === path || (page === "workspace" && path === "learn")
              ? "active"
              : "")
          }
          to={"/" + path + (path === "passport" ? "/" + u.handle : "")}
        >
          <Icon />
          <span>{name}</span>
          {path === "chat" && tally > 0 && <b>{tally}</b>}
        </Link>
      );
    });
  }
  const views: Record<string, React.ReactNode> = {
    home: <Home />,
    search: <Finder />,
    notifications: <Inbox />,
    leaderboard: <League />,
    rewards: <Rewards />,
    passport: <Passport id={id} />,
    onboarding: <Profile fresh />,
    settings: <Profile />,
    community: <Feed id={level} params={params} />,
    saved: <Feed id="" saved params={params} />,
    chat: <Chat id={id} />,
    projects: <Projects id={id} params={params} />,
    learn: <Learning track={id} level={level} />,
    workspace: (
      <Learning track={id.split("-")[0]} level={id.split("-")[1]} workspace />
    ),
  };
  return (
    <>
      {!page ? (
        <Landing learner={u} sampleHandle={d.users.maya.handle} />
      ) : (
        <div
          className={
            "shell " +
            (flag("compact") ? "compact " : "") +
            (page === "chat" && id ? "thread" : "")
          }
        >
          <aside>
            <Logo />
            {list()}
            <Link className="nav me" to={"/passport/" + u.handle}>
              <Face a={u} />
              <span>{u.name}</span>
            </Link>
          </aside>
          <div className="body">
            <header>
              <button
                className="desktop"
                aria-label="Collapse sidebar"
                onClick={() => flip("compact")}
              >
                <PanelLeft />
              </button>
              <button onClick={() => M("Search")} aria-label="Search">
                <Search />
                <span className="desk">Search　⌘ K</span>
              </button>
              <button className="chip right" onClick={() => M("Local demo")}>
                Local demo
              </button>
              <small className="row">
                <Flame size={18} />
                {days.current}
              </small>
              <small className="row desk">
                <Zap size={18} />
                {Object.keys(u.passes).length * brand.xp} XP
              </small>
              <button
                aria-label="Notifications"
                onClick={() => M("Notifications")}
              >
                <Bell />
                {notes > 0 && <b>{notes}</b>}
              </button>
              <Link aria-label="My Passport" to={"/passport/" + u.handle}>
                <Face a={u} />
              </Link>
            </header>
            <main key={href}>
              {views[page] || (
                <Link to="/home">Page unavailable · Return home</Link>
              )}
            </main>
          </div>
          <nav>
            {list(0, 4)}
            <button className="nav" onClick={() => M("More")}>
              <Ellipsis />
              <span>More</span>
            </button>
          </nav>
        </div>
      )}
      {(toast || memory || !online) && (
        <div role="status" className="toast">
          {memory ? "Storage unavailable · Memory only. " : ""}
          {!online ? "Offline · Local changes only. " : ""}
          {toast}
        </div>
      )}
      <Dialog.Root open={!!modal} onOpenChange={(v) => !v && M("")}>
        <Dialog.Portal>
          <Dialog.Overlay className="overlay" />
          <Dialog.Content aria-describedby={undefined} className="dialog">
            <div className="row">
              <Dialog.Title>{modal}</Dialog.Title>
              <Dialog.Close aria-label="Close" className="right">
                <X />
              </Dialog.Close>
            </div>
            {modal === "More" ? (
              list(4)
            ) : modal === "Search" ? (
              <Finder />
            ) : modal === "Notifications" ? (
              <Inbox compact />
            ) : (
              <>
                <p>
                  Everything stays in this browser. Open a second tab and choose
                  another learner here to try chat, replies and invitations.
                  These profiles share one local database. Use fictional
                  information only.
                </p>
                {users.map((a) => (
                  <button
                    className="line"
                    key={a.id}
                    onClick={() => {
                      go("/home");
                      switchTo(a.id);
                      M("");
                    }}
                  >
                    <Face a={a} />
                    {a.name}
                    {a.id === u.id ? " • current" : ""}
                  </button>
                ))}
                <Link className="btn" to="/onboarding">
                  New learner
                </Link>
                <button
                  onClick={() =>
                    save((_, a) => {
                      a.referrals = 50;
                      for (let i = 1; i <= 50; i++)
                        a.passes["demo" + i] = Date.now() - i * 86400000;
                      message("50 learning days and referrals loaded");
                    })
                  }
                >
                  Load rewards fixture
                </button>
                <button onClick={() => flip("fail")}>
                  {flag("fail") ? "Cancel failure" : "Fail next chat send"}
                </button>
                <button
                  onClick={async () => {
                    if (confirm("Reset every local profile?")) {
                      await save((s) => Object.assign(s, seed()));
                      switchTo("maya");
                      go("/home");
                    }
                  }}
                >
                  Reset demo
                </button>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
