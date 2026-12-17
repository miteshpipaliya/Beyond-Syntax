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
    demoPractice: {} as Record<string, number>,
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
  const state: DB = {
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
  addExamples(state);
  return state;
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

// Add the illustrated demo once, preserving all profiles from older builds.
export function addExamples(d: DB) {
  if (d.users.showcase) return false;
  const now = Date.now();
  const sample = user("showcase", "Mitesh Pipaliya");
  function unusedHandle(base: string) {
    const handles = new Set(Object.values(d.users).map((a) => a.handle));
    let handle = base;
    for (let i = 1; handles.has(handle); i++) handle = base + "-demo-" + i;
    return handle;
  }
  sample.handle = unusedHandle("mitesh");
  sample.bio = "Building systems with Rust and Python.";
  sample.flags.push(
    "joined-general",
    "joined-rust",
    "joined-algorithms",
    "joined-system-design",
    "joined-rust-study",
    "joined-dsa",
  );
  const today = Date.parse(day(now, sample.zone));
  sample.flags.push(
    "plan-" +
      day(today - ((new Date(today).getUTCDay() + 6) % 7) * 86400000, "UTC") +
      "-rust-0",
  );
  [
    "rust-0",
    "rust-1",
    "agents-0",
    "agents-1",
    "agents-2",
    "agents-3",
    "agents-4",
    "agents-5",
    "fde-0",
    "fde-1",
    "fde-2",
    "fde-3",
  ].forEach(
    (key, i) =>
      (sample.passes[key] =
        now - [1, 0, 330, 284, 226, 159, 74, 53, 15, 6, 4, 3][i] * 86400000),
  );
  // Illustrate a year of practice separately from graded days, XP and rewards.
  let sequence = 5489;
  for (let i = 7; i < 365; i++) {
    sequence = (sequence * 16807) % 2147483647;
    const sessions = [0, 0, 0, 1, 1, 2, 2, 3, 4][sequence % 9];
    if (sessions)
      sample.demoPractice[
        new Date(today - i * 86400000).toISOString().slice(0, 10)
      ] = sessions;
  }
  d.users.showcase = sample;
  for (const [id, name] of [
    ["aditi", "Aditi Sharma"],
    ["rohan", "Rohan Mehta"],
  ]) {
    const a = user(id, name);
    a.visible = true;
    a.flags.push(
      "joined-rust",
      "joined-rust-study",
      "joined-dsa",
      "joined-algorithms",
    );
    a.handle = unusedHandle(id);
    d.users[id] = a;
  }
  const add = (
    id: string,
    author: string,
    title: string,
    body: string,
    tags: string,
    minutes: number,
  ) => {
    d.entries.push({
      id,
      author,
      title,
      body,
      tags,
      type: types[0],
      time: now - minutes * 60000,
      track: tags === "Rust" ? "rust" : "",
      likes: ["maya", "noah"],
    });
  };
  add(
    "borrow-help",
    "aditi",
    "Why does borrowing fix this error?",
    'I’m getting a borrow checker error in Rust when passing a String to a function. It works when I use a reference (&), but I’m not fully sure why. Can someone explain what’s happening here?\n\n```rust\nfn print_name(name: &str) {\n    println!("Hello, {}!", name);\n}\n```',
    "Rust",
    24,
  );
  add(
    "queue",
    "rohan",
    "Visualizing BFS with a queue",
    "I built a small visualizer to understand how BFS works step by step on a graph. Would love feedback on the approach and the edge cases I might be missing!",
    "Algorithms",
    58,
  );
  d.entries.push({
    id: "borrow-answer",
    author: "rohan",
    parent: "borrow-help",
    time: now - 1200000,
    body: "A shared reference lets the function read the string without taking ownership. The caller can still use it afterwards.",
    likes: [],
  });
  for (const [id, title, body, skills] of [
    [
      "mini-kv",
      "MiniKV",
      "A minimal persistent key-value store in Rust.",
      "Rust, Systems",
    ],
    [
      "event-flow",
      "EventFlow",
      "High-throughput event processing system in Rust with Kafka and Postgres.",
      "Rust, Kafka, Postgres",
    ],
    [
      "dev-atlas",
      "DevAtlas",
      "Developer environment orchestration with Docker, Kubernetes and a CLI.",
      "Python, Docker, Kubernetes, CLI",
    ],
  ]) {
    const project = {
      id,
      title,
      body,
      skills,
      owner: "aditi",
      people: ["aditi"],
      status: "Open",
      role: "Developer",
      limit: 3,
      apps: {},
      work: {},
      url: "",
      hours: "3h/week",
      difficulty: "Intermediate",
      track: "rust",
    };
    if (id !== "mini-kv")
      Object.assign(project, {
        status: "Completed",
        people: ["aditi", "showcase"],
        work: { showcase: { text: body, review: "aditi", shared: true } },
      });
    d.projects.push(project);
  }
  return true;
}
