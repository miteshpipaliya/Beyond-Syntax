import { useState, useEffect, useRef } from "react";
import Markdown from "react-markdown";
import {
  Users,
  Hash,
  Copy,
  ChevronRight,
  Plus,
  CircleCheck,
  Clock3,
  CircleHelp,
  SlidersHorizontal,
  Heart,
  Bookmark,
  ArrowLeft,
  Send,
  Paperclip,
  MessageCircle,
} from "lucide-react";
import { Link, go, save, useApp, copy, missing, message } from "./store";
import {
  Entry,
  User,
  DB,
  blocked,
  uid,
  paths,
  types,
  notify,
  toggle,
  visibleNotice,
} from "./domain";
import { ago } from "./Dashboard";
import { Face } from "./App";
const url = (id: string) => "/community/posts/" + id;
const on = (u: User, s: string) => u.flags.includes(s);
const short = (t: number) =>
  new Date(t).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
function rooms(d: DB, u: User) {
  return [
    { id: "general", name: "Campus" },
    ...extraRooms,
    ...paths.map((p) => ({ id: p.id, name: p.name })),
    { id: "weekday", name: "Weekday study group" },
    { id: "weekend", name: "Weekend study group" },
    ...paths.flatMap((p) =>
      Array.from({ length: 6 }, (_, i) => ({
        id: p.id + "-" + i,
        name: p.id.toUpperCase() + " · Level " + (i + 1),
      })),
    ),
    ...d.projects
      .filter((p) => p.people.includes(u.id))
      .map((p) => ({ id: "proj-" + p.id, name: p.title })),
    ...Object.keys(d.dm)
      .filter(
        (id) =>
          id.split("~").includes(u.id) &&
          !id.split("~").some((key) => blocked(u, d.users[key])),
      )
      .map((id) => ({
        id,
        name: "@" + d.users[id.split("~").find((a) => a !== u.id)!].name,
      })),
  ];
}
const extraRooms = [
  { id: "algorithms", name: "algorithms" },
  { id: "system-design", name: "system-design" },
  { id: "rust-study", name: "Rust Fundamentals" },
  { id: "dsa", name: "DSA Practice" },
];

function SideChannels() {
  const { users, u, flag } = useApp();
  const channels = [
    { id: "rust", name: "rust" },
    ...extraRooms.slice(0, 2),
    { id: "general", name: "campus" },
    { id: "fde", name: "fde" },
    { id: "agents", name: "agentic-ai" },
  ].filter((x) => flag("joined-" + x.id));
  return (
    <section className="sideStack">
      <div className="box">
        <h2>My channels</h2>
        {channels.map((x) => (
          <Link key={x.id} to={"/chat/" + x.id}>
            <Hash />
            {x.name}
            <ChevronRight className="right" />
          </Link>
        ))}
        {!channels.length && (
          <Link to="/chat">
            Explore channels <ChevronRight />
          </Link>
        )}
      </div>
      <div className="box">
        <h2>Study groups</h2>
        <p>
          Join focused, peer-led study groups to learn, build, and stay
          consistent.
        </p>
        {extraRooms.slice(2).map((x) => (
          <Link key={x.id} to={"/chat/" + x.id}>
            <Users />
            <span>
              {x.name}
              <small>
                {
                  users.filter(
                    (a) => !blocked(a, u) && a.flags.includes("joined-" + x.id),
                  ).length
                }{" "}
                members · {flag("joined-" + x.id) ? "Joined" : "Open"}
              </small>
            </span>
            <ChevronRight className="right" />
          </Link>
        ))}
      </div>
    </section>
  );
}

function Snippet({ body, language }: { body: string; language: string }) {
  const tokens = body.split(
    /(\b(?:fn|def|return|let|const|pub|for|if|in|print_name|println!)\b|&str|"[^"\n]*")/g,
  );
  return (
    <div className="snippet">
      <div>
        {language || "code"}
        <button aria-label="Copy code" onClick={() => copy(body)}>
          <Copy />
        </button>
      </div>
      <pre>
        {tokens.map((v, i) => (
          <span
            key={i}
            style={{
              color:
                i % 2 === 0
                  ? undefined
                  : v.startsWith('"')
                    ? "#d6ef96"
                    : v === "&str"
                      ? "#ffca5c"
                      : v === "print_name"
                        ? "#88c9ff"
                        : "#e59efc",
            }}
          >
            {v}
          </span>
        ))}
      </pre>
    </div>
  );
}
function Card({ e, count }: { e: Entry; count: number }) {
  const { u, d, flag, flip } = useApp(),
    a = d.users[e.author],
    saved = flag("save-" + e.id),
    liked = e.likes.includes(u.id);
  return (
    <article className="box discussion">
      <Face a={a} />
      <div>
        <div className="author">
          <Link to={"/passport/" + a.handle}>{a.name}</Link>
          {a.id === "aditi" && <small>🇮🇳 India</small>}
          <small>·　{ago(e.time)}</small>
        </div>
        <h2>
          <span className={"topic " + e.track}>
            {e.track === "rust"
              ? "Rust"
              : e.track === "agents"
                ? "Agentic AI"
                : e.track === "fde"
                  ? "FDE"
                  : e.tags?.split(",")[0] || e.type}
          </span>
          <Link to={url(e.id)}>{e.title}</Link>
          {e.accepted && <CircleCheck className="accent" />}
        </h2>
        <Markdown
          skipHtml
          components={{
            img: () => null,
            pre: ({ children }) => children,
            code: ({ className, children }) =>
              className || String(children).includes("\n") ? (
                <Snippet
                  body={String(children).trimEnd()}
                  language={className?.replace("language-", "") || ""}
                />
              ) : (
                <code>{children}</code>
              ),
          }}
        >
          {e.body}
        </Markdown>
        <div className="reactions">
          <Link to={url(e.id)}>
            <MessageCircle />
            {count} {count === 1 ? "reply" : "replies"}
          </Link>
          <button
            aria-label="React"
            aria-pressed={liked}
            onClick={() =>
              save((s) => {
                const post = s.entries.find((x) => x.id === e.id);
                if (post) toggle(post.likes, u.id);
              })
            }
          >
            <Heart fill={liked ? "currentColor" : "none"} />
            {e.likes.length}
          </button>
          <button aria-pressed={saved} onClick={() => flip("save-" + e.id)}>
            <Bookmark fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save"}
          </button>
        </div>
      </div>
    </article>
  );
}

function Channels() {
  const { flag, flip } = useApp();
  return (
    <details className="channels">
      <summary>Topic channels and study groups</summary>
      {[
        { id: "general", name: "Campus" },
        ...extraRooms,
        ...paths,
        { id: "weekday", name: "Weekday study group" },
        { id: "weekend", name: "Weekend study group" },
      ].map((p) => (
        <div key={p.id} className="row">
          <Link to={"/chat/" + p.id}>{p.name} →</Link>
          <button className="right" onClick={() => flip("joined-" + p.id)}>
            {flag("joined-" + p.id) ? "Leave" : "Join"}
          </button>
        </div>
      ))}
    </details>
  );
}
function pending(e: Entry, u: User) {
  return (
    !!e.room &&
    (e.room.startsWith("proj-") ||
      e.room.includes("~") ||
      on(u, "joined-" + e.room)) &&
    e.author !== u.id &&
    !on(u, "read-" + e.id) &&
    !on(u, "mute-" + e.room)
  );
}
export function unread(d: DB, u: User) {
  return d.entries.filter(
    (e) =>
      e.room &&
      pending(e, u) &&
      !blocked(u, d.users[e.author]) &&
      rooms(d, u).some((r) => r.id === e.room),
  ).length;
}
function Body({ e }: { e: Entry }) {
  const { u, d, flip, flag } = useApp(),
    a = d.users[e.author],
    mine = e.author === u.id;
  return (
    <>
      <div className="row">
        <Face a={a} />
        <Link to={"/passport/" + a.handle}>{a.name}</Link>
        <small>
          @{a.handle} · {a.skill}
        </small>
        <small>
          {short(e.time)} {e.edited ? "edited" : ""}
        </small>
        <details className="right">
          <summary aria-label="Actions">•••</summary>
          <div className="menu">
            <button onClick={() => copy(e.body)}>Copy</button>
            {mine ? (
              <>
                <button
                  onClick={() => {
                    const t = prompt("Edit message", e.body)?.trim();
                    if (t && t.length <= 5000)
                      save((s) =>
                        Object.assign(
                          s.entries.find((x) => x.id === e.id)!,
                          { body: t, edited: true },
                        ),
                      );
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete permanently?")) {
                      save((s) => {
                        s.entries = s.entries.filter(
                          (x) => x.id !== e.id && x.parent !== e.id,
                        );
                        s.entries.forEach((x) => {
                          if (x.accepted === e.id) x.accepted = undefined;
                        });
                      });
                      if (e.title) go("/community");
                    }
                  }}
                >
                  Delete
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    save((s) => s.reports.push(e.id));
                    message("Report stored locally only");
                  }}
                >
                  Report locally
                </button>
                <button onClick={() => flip("block-" + a.id)}>
                  Block {a.name}
                </button>
              </>
            )}
            {e.room && (
              <button
                onClick={() =>
                  save((s) => {
                    s.entries.find((x) => x.id === e.id)!.pin = !e.pin;
                  })
                }
              >
                {e.pin ? "Unpin" : "Pin"}
              </button>
            )}
          </div>
        </details>
      </div>
      {e.reply && (
        <blockquote>
          {d.entries
            .find((x) => x.id === e.reply && !blocked(u, d.users[x.author]))
            ?.body.slice(0, 110) || "Original unavailable"}
        </blockquote>
      )}
      <div className="prose">
        <Markdown
          skipHtml
          components={{
            img: () => null,
            pre: ({ children }) => (
              <div>
                <pre>{children}</pre>
                <button
                  onClick={(ev) =>
                    copy(
                      ev.currentTarget.previousElementSibling?.textContent ||
                        "",
                    )
                  }
                >
                  Copy code
                </button>
              </div>
            ),
          }}
        >
          {e.body}
        </Markdown>
      </div>
      {e.img && <img className="attach" alt="Local attachment" src={e.img} />}
      <button
        aria-label="React"
        className={e.likes.includes(u.id) ? "accent" : ""}
        onClick={() =>
          save((s) => toggle(s.entries.find((x) => x.id === e.id)!.likes, u.id))
        }
      >
        <Heart size={15} />
        {e.likes.length}
      </button>
      {!e.room && (
        <button
          aria-label="Bookmark"
          className={flag("save-" + e.id) ? "accent" : ""}
          onClick={() => flip("save-" + e.id)}
        >
          <Bookmark size={16} />
        </button>
      )}
    </>
  );
}
export function Feed({
  id,
  params,
  saved = false,
}: {
  id: string;
  params: URLSearchParams;
  saved?: boolean;
}) {
  const { u, d, flag, flip, users } = useApp(),
    [filter, F] = useState("Latest"),
    [track, R] = useState(params.get("track") || ""),
    [q, Q] = useState(""),
    [kind, K] = useState(""),
    [reply, P] = useState(""),
    [show, S] = useState(params.has("ask")),
    [preview, V] = useState(false);
  const entries = d.entries.filter((x) => !blocked(u, d.users[x.author])),
    post = entries.find((e) => e.title && e.id === id),
    [type, Y] = useState(types[0]);
  const key = "write:" + (id || params.get("ask") || "general"),
    [body, B] = useState(u.drafts[key] || ""),
    [title, A] = useState(u.drafts[key + "title"] || ""),
    [tag, G] = useState(""),
    [level, Z] = useState(params.get("ask") || ""),
    [sort, Sort] = useState("Newest");
  function write(t: string) {
    B(t);
    save((_, a) => {
      a.drafts[key] = t;
    });
  }
  const replies = entries.filter((e) => e.parent === id),
    posts = entries
      .filter(
        (e) =>
          e.title &&
          (!saved ||
            flag("save-" + e.id) ||
            entries.some((x) => x.parent === e.id && flag("save-" + x.id))) &&
          (!track || e.track === track) &&
          (!kind || e.type === kind) &&
          (!level || e.level === level) &&
          [e.body, e.tags, e.title, e.level]
            .join(" ")
            .toLowerCase()
            .includes(q.toLowerCase()) &&
          (filter === "Latest" ||
            (filter === "Following"
              ? flag("follow-" + e.id)
              : filter === "Solved"
                ? e.accepted
                : !entries.some((r) => r.parent === e.id))),
      )
      .reverse()
      .sort((a, b) =>
        sort === "Newest"
          ? b.time - a.time
          : sort === "Oldest"
            ? a.time - b.time
            : b.likes.length - a.likes.length,
      );
  if (id && !post) return missing();
  function publish() {
    const e: Entry = {
      id: uid(),
      author: u.id,
      body: body.trim(),
      time: Date.now(),
      likes: [],
      ...(id
        ? { parent: id, reply }
        : { title: title.trim(), track, type, tags: tag, level }),
    };
    if (!e.body || e.body.length > 5000 || (!id && !e.title))
      return message(
        "Check the title and keep the body under 5,001 characters.",
      );
    save((s, a) => {
      s.entries.push(e);
      a.drafts[key] = "";
      if (!id) a.drafts[key + "title"] = "";
      for (const b of Object.values(s.users))
        if (
          b.id !== a.id &&
          !on(b, "mute-" + id) &&
          (b.id === post?.author ||
            on(b, "follow-" + id) ||
            e.body.includes("@" + b.handle) ||
            s.entries.find((x) => x.id === reply)?.author === b.id)
        )
          notify(
            s,
            b.id,
            a.id,
            "Community",
            a.name +
              (id ? " replied to " : " mentioned you in ") +
              (post?.title || title),
            url(id || e.id) + "#" + e.id,
            e.id,
          );
    }).then(() => {
      B("");
      P("");
      go(url(id || e.id) + "#" + e.id);
    });
  }
  const form = (
    <div className="panel stack">
      {!id && (
        <>
          <input
            placeholder="Post title"
            maxLength={110}
            value={title}
            onChange={(e) => {
              const t = e.target.value;
              A(t);
              save((_, a) => {
                a.drafts[key + "title"] = t;
              });
            }}
          />
          <div className="row">
            <select
              aria-label="Post type"
              value={type}
              onChange={(e) => Y(e.target.value)}
            >
              {types.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <input
              placeholder="Tags, comma separated"
              value={tag}
              onChange={(e) => G(e.target.value)}
            />
          </div>{" "}
          {level && (
            <div>
              <small>Linked task · {level}</small>
              {u.drafts[level] && (
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Insert your saved answer into this post? Review it before publishing.",
                      )
                    )
                      write(
                        body +
                          "\n\n" +
                          String.fromCharCode(96).repeat(3) +
                          "text\n" +
                          u.drafts[level] +
                          "\n" +
                          String.fromCharCode(96).repeat(3),
                      );
                  }}
                >
                  Insert saved answer
                </button>
              )}
            </div>
          )}
        </>
      )}
      {reply && (
        <button onClick={() => P("")}>
          Replying to {entries.find((x) => x.id === reply)?.body.slice(0, 36)} ×
        </button>
      )}
      {preview ? (
        <Markdown skipHtml components={{ img: () => null }}>
          {body}
        </Markdown>
      ) : (
        <textarea
          maxLength={5000}
          placeholder={
            id
              ? "Write a reply"
              : "Share a question or update · Markdown supported"
          }
          value={body}
          onChange={(e) => write(e.target.value)}
        />
      )}
      <small>{body.length} / 5000</small>
      <div className="row">
        <select
          aria-label="Mention"
          value=""
          onChange={(e) => write(body + " @" + e.target.value + " ")}
        >
          <option value="">@ Mention</option>
          {users
            .filter((a) => a.id !== u.id && !blocked(a, u))
            .map((a) => (
              <option key={a.id}>{a.handle}</option>
            ))}
        </select>
        <button
          onClick={() =>
            write(
              body +
                "\n" +
                String.fromCharCode(96).repeat(3) +
                "js\n\n" +
                String.fromCharCode(96).repeat(3),
            )
          }
        >
          Code
        </button>
        <button onClick={() => V(!preview)}>
          {preview ? "Edit" : "Preview"}
        </button>
        <button
          className="main right"
          disabled={
            body.length > 5000 || !body.trim() || (!id && !title.trim())
          }
          onClick={publish}
        >
          {id ? "Send reply" : "Publish"}
        </button>
      </div>
    </div>
  );
  if (post)
    return (
      <>
        <Link to="/community">← Community</Link>
        <article id={id}>
          <h1>{post.title}</h1>
          <Body e={post} />
          <button onClick={() => flip("follow-" + id)}>
            {flag("follow-" + id) ? "Unfollow" : "Follow"}
          </button>
          <button onClick={() => flip("mute-" + id)}>
            {flag("mute-" + id) ? "Unmute" : "Mute"}
          </button>
          {post.level && (
            <Link className="btn" to={"/workspace/" + post.level}>
              Return to task
            </Link>
          )}
        </article>
        <h3>{replies.length} replies</h3>
        {replies.map((e) => (
          <article id={e.id} key={e.id}>
            <Body e={e} />
            <button onClick={() => P(e.id)}>Reply</button>
            {post.accepted === e.id ? (
              <strong>✓ Accepted</strong>
            ) : (
              post.author === u.id &&
              e.author !== u.id && (
                <button
                  onClick={() =>
                    save((s) => {
                      s.entries.find((x) => x.id === id)!.accepted = e.id;
                      notify(
                        s,
                        e.author,
                        u.id,
                        "Community",
                        "Your answer was accepted",
                        url(id) + "#" + e.id,
                        "accept" + e.id,
                      );
                    })
                  }
                >
                  Accept answer
                </button>
              )
            )}
          </article>
        ))}
        {form}
      </>
    );
  return (
    <div className="split feed">
      <section>
        <div className="row feedTop">
          <div>
            <h1>{saved ? "Saved" : "Community"}</h1>
            <p>
              {saved
                ? "Your bookmarked discussions."
                : "Ask questions, share learnings, and build together with the BeyondSyntax community."}
            </p>
          </div>
          {!saved && (
            <button className="main right" onClick={() => S(!show)}>
              {!show && <Plus />}
              {show ? "Close" : "New post"}
            </button>
          )}
        </div>
        <div className="filters">
          <div className="switches">
            {["Following", "Latest", "Unanswered", "Solved"].map((x, i) => {
              const Icon = [Users, Clock3, CircleHelp, CircleCheck][i];
              return (
                <button
                  key={x}
                  className={filter === x ? "chosen" : ""}
                  onClick={() => F(x)}
                >
                  <Icon />
                  {x}
                </button>
              );
            })}
          </div>
          <button
            aria-label="Filter posts"
            className="filterBtn"
            onClick={() => flip("filters")}
          >
            <SlidersHorizontal />
          </button>
        </div>
        {(show || flag("filters") || track || q || kind || level) && (
          <>
            {" "}
            <div className="row">
              <select
                aria-label="Journey"
                value={track}
                onChange={(e) => {
                  R(e.target.value);
                  Z("");
                }}
              >
                <option value="">All journeys</option>
                {paths.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={kind}
                aria-label="Type"
                onChange={(e) => K(e.target.value)}
              >
                <option value="">All types</option>
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <select
                aria-label="Level"
                disabled={!track}
                value={level}
                onChange={(e) => Z(e.target.value)}
              >
                <option value="">All levels</option>
                {Array.from({ length: 6 }, (_, i) => (
                  <option key={i} value={track + "-" + i}>
                    Level {i + 1}
                  </option>
                ))}
              </select>
              <select
                aria-label="Sort"
                value={sort}
                onChange={(e) => Sort(e.target.value)}
              >
                <option>Newest</option>
                <option>Oldest</option>
                <option>Most liked</option>
              </select>
              <input
                placeholder="Search posts, tags or level"
                value={q}
                onChange={(e) => Q(e.target.value)}
              />
            </div>
            {!saved && !show && <Channels />}
          </>
        )}
        {show && form}
        {!posts.length && <p>No discussions here yet. Try another filter.</p>}
        {posts.map((e) => (
          <Card
            key={e.id}
            e={e}
            count={entries.filter((x) => x.parent === e.id).length}
          />
        ))}
      </section>
      <SideChannels />
    </div>
  );
}
export function Inbox({ compact = false }: { compact?: boolean }) {
  const { d, u } = useApp(),
    [filter, F] = useState("All"),
    [undo, U] = useState("");
  const list = d.notices
    .filter(
      (n) =>
        visibleNotice(n, u, d) &&
        (filter === "All" ||
          (filter === "Unread" && !n.read) ||
          n.category === filter),
    )
    .slice(0, compact ? 5 : undefined);
  const date = (t: number) =>
    new Date(t).toLocaleDateString("en-GB", { timeZone: u.zone });
  return (
    <>
      {!compact && <h1>Notifications</h1>}
      <div className="row">
        <select
          aria-label="Filter notifications"
          value={filter}
          onChange={(e) => F(e.target.value)}
        >
          {[
            "All",
            "Unread",
            "Learning",
            "Community",
            "Messages",
            "Projects",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <button
          onClick={() =>
            save((s) =>
              s.notices.forEach((n) => {
                if (n.to === u.id) n.read = true;
              }),
            )
          }
        >
          Mark all read
        </button>
        {undo && (
          <button
            onClick={() => {
              save((s) => {
                s.notices.find((n) => n.id === undo && n.to === u.id)!.hide =
                  false;
              });
              U("");
            }}
          >
            Undo
          </button>
        )}
      </div>
      {!list.length && <p>No notifications here.</p>}
      {["Today", "Yesterday", "Earlier"].map((label, i) => {
        const items = list.filter(
          (n) =>
            (date(n.time) === date(Date.now())
              ? 0
              : date(n.time) === date(Date.now() - 86400000)
                ? 1
                : 2) === i,
        );
        return items.length ? (
          <section key={label}>
            <h3>{label}</h3>
            {items.map((n) => {
              function patch(values: Partial<typeof n>) {
                save((s) =>
                  Object.assign(
                    s.notices.find((a) => a.id === n.id && a.to === u.id)!,
                    values,
                  ),
                );
              }
              return (
                <article key={n.id}>
                  <small>
                    {n.category} · {short(n.time)}
                  </small>
                  <button
                    className={"line " + (!n.read ? "accent" : "")}
                    onClick={() => {
                      patch({ read: true });
                      go(n.url);
                    }}
                  >
                    {n.text}
                  </button>
                  <button onClick={() => patch({ read: !n.read })}>
                    Mark {n.read ? "unread" : "read"}
                  </button>
                  <button
                    onClick={() => {
                      U(n.id);
                      patch({ hide: true });
                    }}
                  >
                    Dismiss
                  </button>
                </article>
              );
            })}
          </section>
        ) : null;
      })}
      <Link className="btn" to={compact ? "/notifications" : "/settings"}>
        {compact ? "View inbox" : "Preferences"} →
      </Link>
    </>
  );
}
export function readImage(
  file: File | undefined,
  apply: (url: string) => void,
) {
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 1000000) {
    message("Use PNG, JPEG or WebP up to 1 MB");
    return;
  }
  const r = new FileReader();
  r.onload = () => apply(String(r.result));
  r.readAsDataURL(file);
}
export function Chat({ id }: { id: string }) {
  const { u, d, flag, flip, draft, users } = useApp(),
    [q, Q] = useState(""),
    [search, S] = useState(""),
    [text, B] = useState(u.drafts["chat:" + id] || ""),
    [reply, P] = useState(""),
    [img, I] = useState(""),
    [typing, Y] = useState(""),
    [sending, W] = useState(""),
    [more, A] = useState(30),
    [pins, V] = useState(false),
    [latest, L] = useState(false),
    [match, Match] = useState(0);
  const pendingId = useRef(uid()),
    pane = useRef<HTMLDivElement>(null),
    channel = useRef<BroadcastChannel | null>(null);
  const all = rooms(d, u),
    room = all.find((r) => r.id === id),
    direct = d.dm[id],
    partner = direct
      ? d.users[id.split("~").find((a) => a !== u.id)!]
      : undefined;
  const entries = d.entries.filter(
      (e) => e.room === id && !blocked(u, d.users[e.author]),
    ),
    list = entries
      .filter(
        (e) =>
          (!pins || e.pin) &&
          e.body.toLowerCase().includes(search.toLowerCase()),
      )
      .slice(search || pins || location.hash ? 0 : -more);
  const joined =
      flag("joined-" + id) || direct === "yes" || id.startsWith("proj-"),
    first = useRef(entries.find((e) => pending(e, u))?.id);
  useEffect(() => {
    if (!room || !window.BroadcastChannel) return;
    const c = (channel.current = new BroadcastChannel("typing" + id));
    let timer: ReturnType<typeof setTimeout>;
    c.onmessage = (e) => {
      if (e.data !== u.id) {
        Y(e.data);
        clearTimeout(timer);
        timer = setTimeout(() => Y(""), 1800);
      }
    };
    return () => {
      clearTimeout(timer);
      c.close();
    };
  }, [id]);
  function read() {
    if (
      search ||
      pins ||
      !room ||
      document.hidden ||
      !joined ||
      !entries.some((e) => e.author !== u.id && !flag("read-" + e.id))
    )
      return;
    save((s, a) => {
      for (const e of entries)
        if (!on(a, "read-" + e.id)) a.flags.push("read-" + e.id);
      s.notices.forEach((n) => {
        if (n.to === a.id && n.url.startsWith("/chat/" + id + "#"))
          n.read = true;
      });
    });
  }
  function bottom() {
    if (pane.current) pane.current.scrollTop = pane.current.scrollHeight;
    L(false);
    read();
  }
  useEffect(() => {
    if (!search && !pins && !latest) bottom();
    const check = () => {
      if (!latest) read();
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [entries.length, joined, latest]);
  if (id && !room) return missing();
  const roomsList = (
    <div className="rooms">
      <h2>Chat</h2>
      <input
        value={q}
        onChange={(e) => Q(e.target.value)}
        placeholder="Find a room"
      />
      <select
        value=""
        aria-label="New conversation"
        onChange={(e) => {
          if (!e.target.value) return;
          const key = [e.target.value, u.id].sort().join("~");
          save((s) => {
            if (s.dm[key]) return;
            s.dm[key] = u.id;
            const to = key.split("~").find((a) => a !== u.id)!;
            notify(
              s,
              to,
              u.id,
              "Messages",
              u.name + " requested a chat",
              "/chat/" + key,
              "req" + key,
            );
          }).then(() => go("/chat/" + key));
        }}
      >
        <option value="">+ Direct request</option>
        {users
          .filter((a) => a.id !== u.id && a.requests && !blocked(a, u))
          .map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
      </select>
      {all
        .filter((a) => a.name.toLowerCase().includes(q.toLowerCase()))
        .sort(
          (a, b) =>
            Number(flag("pin-" + b.id)) - Number(flag("pin-" + a.id)) ||
            Number(b.id.includes("~")) - Number(a.id.includes("~")),
        )
        .map((a) => {
          const msgs = d.entries.filter(
              (e) => e.room === a.id && !blocked(u, d.users[e.author]),
            ),
            count = msgs.filter((e) => pending(e, u)).length;
          return (
            <Link
              className={"line " + (a.id === id ? "active" : "")}
              key={a.id}
              to={"/chat/" + a.id}
            >
              <span>
                {flag("pin-" + a.id) ? "★" : "#"} {a.name} {count || ""}
                <small>{msgs.at(-1)?.body.slice(0, 24)}</small>
              </span>
            </Link>
          );
        })}
    </div>
  );
  function write(v: string) {
    W("");
    B(v);
    draft("chat:" + id, v);
    channel.current?.postMessage(u.id);
  }
  async function send() {
    if (text.length > 5000)
      return message("Keep your message within 5000 characters");
    if (!joined || sending === "Saving" || (!text.trim() && !img)) return;
    W("Saving");
    if (flag("fail")) {
      await flip("fail");
      W("Failed");
      return;
    }
    const e: Entry = {
      body: text.trim(),
      img,
      id: pendingId.current,
      room: id,
      author: u.id,
      reply,
      likes: [],
      time: Date.now(),
    };
    await save((s, a) => {
      if (s.entries.some((item) => item.id === e.id)) return;
      s.entries.push(e);
      a.drafts["chat:" + id] = "";
      for (const b of Object.values(s.users))
        if (
          b.id !== a.id &&
          (on(b, "joined-" + id) ||
            (direct && id.split("~").includes(b.id)) ||
            s.projects.some(
              (p) => "proj-" + p.id === id && p.people.includes(b.id),
            )) &&
          !on(b, "mute-" + id)
        )
          notify(
            s,
            b.id,
            a.id,
            "Messages",
            a.name + " in " + (direct ? "direct chat" : room?.name),
            "/chat/" + id + "#" + e.id,
            e.id,
          );
    });
    pendingId.current = uid();
    B("");
    I("");
    P("");
    W("Saved locally");
    S("");
    V(false);
    L(false);
    requestAnimationFrame(bottom);
  }
  return (
    <div className={"chat " + (id ? "opened" : "")}>
      {roomsList}
      {!room ? (
        <div className="desk panel">Choose a conversation to begin.</div>
      ) : (
        <div className="talk">
          <div className="row">
            <Link aria-label="Rooms" to="/chat">
              <ArrowLeft />
            </Link>
            <strong>{room.name}</strong>
            <button className="right" onClick={() => V(!pins)}>
              {pins ? "All" : "Pins"}
            </button>
            <details>
              <summary aria-label="Room options">•••</summary>
              <div className="menu">
                {[
                  "pin",
                  "mute",
                  ...(!direct && !id.startsWith("proj-") ? ["joined"] : []),
                ].map((k) => (
                  <button key={k} onClick={() => flip(k + "-" + id)}>
                    {k === "joined"
                      ? joined
                        ? "Leave"
                        : "Join"
                      : flag(k + "-" + id)
                        ? "Un" + k
                        : k}
                  </button>
                ))}
                <small>Members</small>
                {users
                  .filter(
                    (a) =>
                      !blocked(a, u) &&
                      (on(a, "joined-" + id) ||
                        id.split("~").includes(a.id) ||
                        d.projects.some(
                          (p) =>
                            "proj-" + p.id === id && p.people.includes(a.id),
                        )),
                  )
                  .map((a) => (
                    <small key={a.id}>{a.name}</small>
                  ))}
              </div>
            </details>
          </div>
          <input
            placeholder="Search this chat"
            value={search}
            onChange={(e) => {
              S(e.target.value);
              Match(0);
            }}
          />
          {search && list.length > 0 && (
            <div className="row">
              <small>{list.length} matches</small>
              <button
                onClick={() => {
                  const index = match % list.length;
                  document
                    .getElementById(list[index].id)
                    ?.scrollIntoView({ block: "center" });
                  Match(index + 1);
                }}
              >
                Next match ↓
              </button>
            </div>
          )}
          <div
            className="scroll"
            ref={pane}
            onScroll={(e) => {
              const el = e.currentTarget;
              L(el.scrollHeight - el.clientHeight - el.scrollTop > 65);
            }}
          >
            {entries.length > more && !search && !pins && !location.hash && (
              <button
                onClick={() => {
                  const el = pane.current!,
                    h = el.scrollHeight;
                  A(more + 30);
                  requestAnimationFrame(
                    () => (el.scrollTop += el.scrollHeight - h),
                  );
                }}
              >
                Earlier messages
              </button>
            )}
            {!list.length && <p>No messages here.</p>}
            {list.map((e, i) => (
              <div key={e.id} id={e.id}>
                {(!i ||
                  new Date(e.time).toDateString() !==
                    new Date(list[i - 1].time).toDateString()) && (
                  <small>{new Date(e.time).toDateString()}</small>
                )}
                {first.current === e.id && (
                  <small className="accent">New messages</small>
                )}
                <Body e={e} />
                <button onClick={() => P(e.id)}>Reply</button>
                {e.author === u.id &&
                  users.some(
                    (a) =>
                      a.id !== u.id && !blocked(a, u) && on(a, "read-" + e.id),
                  ) && <small>Seen</small>}
              </div>
            ))}
          </div>
          {partner && blocked(u, partner) ? (
            <p>Conversation blocked</p>
          ) : !joined ? (
            direct ? (
              direct === u.id ? (
                <p>Request pending</p>
              ) : (
                <div>
                  {["Accept", "Decline"].map((x, i) => (
                    <button
                      key={x}
                      onClick={() => {
                        save((s) => {
                          if (i) delete s.dm[id];
                          else s.dm[id] = "yes";
                        });
                        if (i) go("/chat");
                      }}
                    >
                      {x}
                    </button>
                  ))}
                </div>
              )
            ) : (
              <button className="main" onClick={() => flip("joined-" + id)}>
                Join room
              </button>
            )
          ) : (
            <div>
              {latest && <button onClick={bottom}>Jump to latest ↓</button>}
              {reply && (
                <button onClick={() => P("")}>
                  Replying to{" "}
                  {entries.find((e) => e.id === reply)?.body.slice(0, 30)} ×
                </button>
              )}
              {img && (
                <button onClick={() => I("")}>
                  <img width={46} src={img} alt="Preview" />
                  Remove
                </button>
              )}
              <small role="status">
                {typing && d.users[typing] && !blocked(u, d.users[typing])
                  ? d.users[typing].name + " is typing…"
                  : sending}
              </small>
              <textarea
                disabled={sending === "Saving"}
                placeholder="Write a message…"
                value={text}
                maxLength={5000}
                onChange={(e) => write(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    send();
                  }
                }}
              />
              <div className="row">
                <label className="btn">
                  <Paperclip />
                  <input
                    aria-label="Attach image"
                    className="sr-only"
                    type="file"
                    accept="image/*"
                    onChange={(e) => readImage(e.target.files?.[0], I)}
                  />
                </label>
                <button
                  aria-label="Insert thumbs up"
                  onClick={() => write(text + " 👍")}
                >
                  👍
                </button>
                <button onClick={() => write(text + "\n```js\n\n```")}>
                  Code
                </button>
                <button
                  className="main right"
                  onClick={send}
                  disabled={(!text.trim() && !img) || sending === "Saving"}
                  aria-label={sending === "Failed" ? "Retry" : "Send"}
                >
                  {sending === "Failed" ? "Retry" : <Send />}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
