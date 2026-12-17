export type Session = {
  cwd: string;
  dirs: string[];
  files: string[];
  entered: boolean;
  history: { path: string; command: string; output: string }[];
  cleared: number;
};
export const emptySession: Session = {
  cwd: "",
  dirs: [""],
  files: [],
  entered: false,
  history: [],
  cleared: 0,
};
export const objectives = (s: Session) => [
  s.dirs.includes("/engineering"),
  s.entered,
  s.files.includes("/engineering/main.py"),
];
export function execute(previous: Session, command: string) {
  const s = structuredClone(previous);
  const [cmd, arg, ...rest] = command.trim().split(/\s+/);
  const path = s.cwd;
  let output = "";
  const dir =
    arg?.startsWith("~") || arg?.startsWith("/home/learner") ? "" : path;
  const parts = dir.split("/").filter(Boolean);
  for (const token of (arg || "")
    .replace(/^(~|\/home\/learner)(\/|$)/, "")
    .split("/")) {
    if (token === "..") parts.pop();
    else if (token && token !== ".") parts.push(token);
  }
  const target = parts.length ? "/" + parts.join("/") : "";
  const parent = target.slice(0, target.lastIndexOf("/"));
  if (
    rest.length ||
    (arg &&
      (!/^[\w./~-]+$/.test(arg) ||
        (arg.startsWith("/") && !/^\/home\/learner(\/|$)/.test(arg))))
  )
    output = "Use one file or directory inside /home/learner.";
  else
    switch (cmd) {
      case "help":
        output =
          "mkdir NAME • cd DIR • touch FILE • ls • pwd • clear • history";
        break;
      case "clear":
        s.cleared = s.history.length + 1;
        break;
      case "history":
        output = s.history.map((x) => x.command).join("\n");
        break;
      case "pwd":
        output = "/home/learner" + path;
        break;
      case "ls":
        output = s.dirs.includes(target)
          ? [...s.dirs, ...s.files]
              .filter(
                (x) => x !== "" && x.slice(0, x.lastIndexOf("/")) === target,
              )
              .map((x) => x.split("/").at(-1))
              .join("  ")
          : "Directory not found";
        break;
      case "cd":
        if (!arg) s.cwd = "";
        else if (!s.dirs.includes(target)) output = "cd: no such directory";
        else {
          s.cwd = target;
          if (target === "/engineering") s.entered = true;
        }
        break;
      case "mkdir":
      case "touch":
        if (!arg) output = cmd + ": missing name";
        else if (!s.dirs.includes(parent))
          output = "Parent directory not found";
        else if (s.dirs.includes(target) || s.files.includes(target))
          output = cmd === "mkdir" ? "File exists" : "";
        else (cmd === "mkdir" ? s.dirs : s.files).push(target);
        break;
      default:
        output = "Unknown simulated command. Type help for available commands.";
    }
  s.history.push({ command, path, output });
  if (s.history.length > 100) {
    s.history.shift();
    s.cleared = Math.max(0, s.cleared - 1);
  }
  return s;
}
