export const paths = [
  {
    id: "fde",
    name: "Forward Deployed Engineering",
    color: "#59d5f8",
    months: 9,
    outline:
      "Linux · Git · Algorithms · Python · APIs · AI integration · Customer delivery",
  },
  {
    id: "agents",
    name: "Agentic AI Engineering",
    color: "#b79aff",
    months: 6,
    outline: "Python · Tool use · Retrieval · Evaluation · Reliability",
  },
  {
    id: "rust",
    name: "Rust & Systems Engineering",
    color: "#ffae71",
    months: 8,
    outline: "Ownership · Borrowing · Traits · Concurrency · Systems projects",
  },
];
export const types = ["Question", "Progress", "Showcase", "Teammates"];
export const rewards = [
  "Celebration cake",
  "Crew T-shirt",
  "Engineering hoodie",
  "Surprise box",
  "Wireless earbuds",
  "Ambassador kit",
];
export const thresholds = [50, 100, 200, 250, 365, 50];
export function day(t = Date.now(), zone = "Asia/Kolkata") {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: zone }).format(t);
}
export function streak(days: string[], today = day()) {
  const list = [...new Set(days)].sort();
  let best = 0,
    current = 0,
    last = 0;
  for (const d of list) {
    const n = Date.parse(d);
    current = n - last === 86400000 ? current + 1 : 1;
    best = Math.max(current, best);
    last = n;
  }
  return {
    current: Date.parse(today) - last > 86400000 ? 0 : current,
    best,
    count: list.length,
  };
}
export function quiet(time: string, start: string, end: string) {
  return start > end
    ? time >= start || time < end
    : time >= start && time < end;
}
export function user(id: string, name: string, track = "rust") {
  return {
    id,
    name,
    handle: id,
    track,
    avatar: "",
    bio: "",
    github: "",
    portfolio: "",
    skill: "Beginner",
    days: "Mon Tue Wed Thu Fri",
    reminder: "",
    zone: "Asia/Kolkata",
    start: "22:00",
    end: "07:00",
    alerts: false,
    paused: false,
    visible: false,
    rank: false,
    requests: false,
    referrals: 0,
    flags: [] as string[],
    drafts: {} as Record<string, string>,
    passes: {} as Record<string, number>,
    claims: [] as number[],
  };
}
export type User = ReturnType<typeof user>;
export type Entry = {
  id: string;
  author: string;
  time: number;
  body: string;
  title?: string;
  track?: string;
  level?: string;
  type?: string;
  tags?: string;
  parent?: string;
  reply?: string;
  room?: string;
  img?: string;
  edited?: boolean;
  pin?: boolean;
  accepted?: string;
  likes: string[];
};
export type Project = {
  id: string;
  title: string;
  body: string;
  owner: string;
  skills: string;
  role: string;
  track: string;
  people: string[];
  limit: number;
  url: string;
  hours: string;
  difficulty: string;
  status: string;
  invited?: string[];
  apps: Record<string, { pitch: string; status: string }>;
  work: Record<string, { text: string; review?: string; shared?: boolean }>;
};
export type Notice = {
  id: string;
  to: string;
  from: string;
  category: string;
  text: string;
  url: string;
  read: boolean;
  time: number;
  hide?: boolean;
};
export type Attempt = {
  id: string;
  who: string;
  key: string;
  code: string;
  version: number;
  result: string[];
  pass: boolean;
  time: number;
};
export type DB = {
  users: Record<string, User>;
  entries: Entry[];
  projects: Project[];
  notices: Notice[];
  attempts: Attempt[];
  reports: string[];
  dm: Record<string, string>;
};
export const uid = () => crypto.randomUUID();
export function seed(): DB {
  const users: DB["users"] = {};
  const entries: Entry[] = [];
  const projects: Project[] = [];
  const now = Date.now();
  [
    "Maya Patel",
    "Noah Kim",
    "Riya Shah",
    "Leo Chan",
    "Amara Ali",
    "Dev Roy",
  ].forEach((name, i) => {
    const id = name.split(" ")[0].toLowerCase(),
      track = paths[(i + 2) % 3].id;
    const u = (users[id] = user(id, name, track));
    u.visible = u.rank = u.requests = true;
    u.bio = [
      "Building developer tools in Rust.",
      "Learning how to ship APIs.",
      "Exploring retrieval and evaluation.",
    ][i % 3];
    u.flags.push(
      "joined-general",
      "joined-" + track,
      i % 2 ? "joined-weekday" : "joined-weekend",
    );
    for (let j = 0; j < 1 + i * 2; j++)
      u.passes[paths[(i + 2 + Math.floor(j / 6)) % 3].id + "-" + (j % 6)] =
        now - (1 + i * 2 - j) * 86400000;
  });
  paths.forEach(({ id }, i) => {
    const title = [
      "Campus API gateway",
      "Notebook search agent",
      "Tiny terminal journal",
    ][i];
    const owner = ["noah", "riya", "leo"][i];
    projects.push({
      id,
      title,
      owner,
      track: id,
      skills: ["TypeScript, REST", "Python, retrieval", "Rust, CLI"][i],
      role: ["API developer", "Evaluation engineer", "Systems developer"][i],
      people: [owner],
      limit: 3,
      hours: "3h/week",
      difficulty: "Intermediate",
      url: "",
      status: "Open",
      body: [
        "Design a shared endpoint for campus club events. Start with a mock event feed and contract tests.",
        "Evaluate local search over lecture notes. We need ten example questions with cited answers.",
        "Make a keyboard-first journal that stores notes as Markdown and supports fast lookup.",
      ][i],
      apps: {},
      work: {},
    });
    [
      [
        [
          "Which status code should a missing event return?",
          "I’m choosing between 404 and 204 for GET /events/42. What would a client expect?",
        ],
        [
          "Contract tests are passing",
          "The new event schema caught two missing dates in our fixtures.",
        ],
      ],
      [
        [
          "How do you score retrieval?",
          "The answer looks right but the retrieved passages are irrelevant. Which metric would you track?",
        ],
        [
          "My first evaluation harness",
          "I saved expected passage IDs alongside each query so I can compare runs.",
        ],
      ],
      [
        [
          "Why does Rust move my String?",
          'I need to print a name twice. Why does passing it to this function move the value?\n\n```rust\nfn show(s: String) { println!("{s}"); }\n```',
        ],
        [
          "Review my first CLI design",
          "Looking for a contributor to test Unicode search on the journal project.",
        ],
      ],
    ][i].forEach(([title, body], j) =>
      entries.push({
        id: id + j,
        time: now - (4 - i + j * 4) * 3600000,
        track: id,
        author: owner,
        type: j ? types[i + 1] : types[0],
        title,
        body,
        tags: projects[i].skills,
        likes: ["dev"],
      }),
    );
  });
  ["general", "rust", "fde", "agents"].forEach((room) =>
    [
      "Welcome! What are you building this week?",
      "I’m working through " +
        (room === "general" ? "the first checkpoint" : room) +
        " exercises. Happy to pair on a project.",
      "Share a snippet if you get stuck.",
    ].forEach((body, i) =>
      entries.push({
        id: room + "m" + i,
        time: now - (20 - i) * 60000,
        room,
        author: ["noah", "maya", "riya"][i],
        body,
        likes: [],
      }),
    ),
  );
  entries.push({
    id: "reply",
    body: "Use a shared reference when the function only needs to read the string.",
    author: "dev",
    time: now - 60000,
    parent: "rust0",
    likes: [],
  });
  return {
    users,
    projects,
    entries,
    dm: {},
    attempts: [],
    reports: [],
    notices: [
      {
        id: "start",
        to: "maya",
        from: "leo",
        category: "Community",
        text: "Leo asked about Rust ownership",
        url: "/community/posts/rust0",
        time: now - 60000,
        read: false,
      },
    ],
  };
}
export function blocked(a: User, b: User) {
  return a.flags.includes("block-" + b.id) || b.flags.includes("block-" + a.id);
}
export function toggle<T>(arr: T[], v: T) {
  if (arr.includes(v)) arr.splice(arr.indexOf(v), 1);
  else arr.push(v);
}
export function notify(
  d: DB,
  to: string,
  from: string,
  category: string,
  text: string,
  url: string,
  id: string = uid(),
) {
  const u = d.users[to];
  if (
    !u ||
    (to === from && category !== "Learning") ||
    blocked(u, d.users[from]) ||
    u.flags.includes("off-" + category) ||
    d.notices.some((n) => n.id === id && n.to === to)
  )
    return;
  d.notices.unshift({
    to,
    from,
    category,
    text,
    url,
    id,
    read: false,
    time: Date.now(),
  });
}
export function visibleNotice(n: Notice, u: User, d: DB) {
  if (n.to !== u.id || n.hide || blocked(u, d.users[n.from])) return false;
  const target = n.url.split("#")[0].split("/");
  return !(
    (target[1] === "chat" || target[1] === "community") &&
    u.flags.includes("mute-" + target.at(-1))
  );
}
export function allowed(u: User, key: string) {
  const [track, index] = key.split("-");
  return (
    /^[a-z]+-[0-5]$/.test(key) &&
    paths.some((p) => p.id === track) &&
    Number(index) >= 0 &&
    Number(index) < 6 &&
    Array.from({ length: +index }, (_, i) => u.passes[track + "-" + i]).every(
      Boolean,
    )
  );
}
export function grade(d: DB, a: Attempt) {
  const u = d.users[a.who];
  if (
    !allowed(u, a.key) ||
    u.passes[a.key] ||
    d.attempts.some((x) => x.id === a.id)
  )
    return;
  d.attempts.unshift(a);
  if (!a.pass) return;
  u.passes[a.key] = a.time;
  notify(
    d,
    u.id,
    u.id,
    "Learning",
    "Checkpoint passed · View your evidence",
    "/passport/" + u.handle,
    a.id,
  );
  if (Object.keys(u.passes).length === 1)
    notify(
      d,
      u.id,
      u.id,
      "Learning",
      "First Pass badge unlocked",
      "/rewards",
      "pass",
    );
}
