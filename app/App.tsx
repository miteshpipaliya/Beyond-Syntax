"use client";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookOpen,
  Monitor,
  ChartNoAxesColumnIncreasing,
  Folder,
  Gift,
  House,
  IdCard,
  MessageSquare,
  Search,
  Settings,
  Users,
  X,
  Terminal,
  Workflow,
  Cpu,
  ChevronRight,
  Ellipsis,
} from "lucide-react";
import { Dashboard } from "./Dashboard";
import { LinuxLab } from "./LinuxLab";
import dynamic from "next/dynamic";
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
import { isRustport } from "./rustport/routeData";
import { Profile, Passport, Rewards, Projects, League } from "./People";
const Challenge = dynamic(() => import("./Challenge"), {
  ssr: false,
  loading: () => <p>Opening challenge editor…</p>,
});
const nav = [
  ["Home", House],
  ["Learn", BookOpen],
  ["Community", Users],
  ["Chat", MessageSquare],
  ["Projects", Folder],
  ["Passport", IdCard],
  ["Leaderboard", ChartNoAxesColumnIncreasing],
  ["Rewards", Gift],
  ["Saved", Bookmark],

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
      ) : ["maya", "showcase", "aditi", "rohan", "noah", "riya"].includes(
          a.id,
        ) ? (
        <img
          alt=""
          src={
            "/" +
            (["aditi", "riya"].includes(a.id)
              ? "aditi"
              : ["rohan", "noah", "maya"].includes(a.id)
                ? "rohan"
                : "engineer") +
            ".webp"
          }
        />
      ) : (
        a.name.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}
function Logo() {
  return (
    <Link to="/" className="logo">
      <svg className="mark" aria-hidden="true" viewBox="0 0 38 34">
        <path
          d="M5 5 15 17 5 29M21 5 31 17 21 29"
          stroke="currentColor"
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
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
function Finder() {
  const [q, Q] = useState(""),
    { users, u, d } = useApp();
  const items = [
    ["Challenge", "Two Sum · DSA · Arrays", "/workspace/two-sum"],
    ["Lab", "Linux terminal", "/workspace/fde-0"],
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
    harbor = isRustport(url.pathname) && process.env.NEXT_PUBLIC_RUSTPORT !== "off",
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
      if (u.id !== "showcase") switchTo("showcase");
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
    home: <Dashboard />,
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
    workspace:
      id === "two-sum" ? (
        <Challenge />
      ) : id === "fde-0" ? (
        <LinuxLab />
      ) : (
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
            "shell " + (harbor ? "rustportShell " : "") + "page-" +
            page +
            " " +
            (flag("compact") ? "compact " : "") +
            (page === "chat" && id ? "thread" : "")
          }
        >
          <aside>
            <Logo />
            {list()}
          </aside>
          <div className="body">
            <header>
              {harbor && <div className="rpBrand">
                <strong>Rust</strong><span>Rustport</span>
                <small>{Object.keys(u.passes).filter(k=>/^rust-[0-5]$/.test(k)).length} / 6 lessons</small>
              </div>}
              <button
                className="finder"
                onClick={() => M("Search")}
                aria-label="Search"
              >
                <Search />
                <span>Search...</span>
                <kbd>Ctrl K</kbd>
              </button>
              <button className="chip right" onClick={() => M("Local demo")}>
                <Monitor />
                <i />
                Local demo
              </button>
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
                <button onClick={() => flip("compact")}>
                  {flag("compact") ? "Expand" : "Collapse"} sidebar
                </button>
                <div>
                  {Object.keys(u.passes).length * brand.xp} XP · {days.current}{" "}
                  day streak
                </div>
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
