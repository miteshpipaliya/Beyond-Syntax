import React, { useEffect, useSyncExternalStore } from "react";
import { openDB } from "idb";
import { DB, User, seed, toggle, uid } from "./domain";
type Mutation = (db: DB, u: User) => void;
let db: DB,
  who = "maya",
  version = 0,
  memory = false;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((f) => f());
};
const sub = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
let init: Promise<void>, channel: BroadcastChannel | undefined;
function connect() {
  return openDB("road-local", 1, {
    upgrade(d) {
      d.createObjectStore("state");
    },
  });
}
let store: Awaited<ReturnType<typeof connect>>;
export function message(s: string) {
  window.dispatchEvent(new CustomEvent("feedback", { detail: s }));
}
function announce() {
  if (channel) channel.postMessage(1);
  else localStorage.setItem("revision", uid());
}
async function update(change?: Mutation, actor = who) {
  if (!memory)
    try {
      const tx = store.transaction("state", "readwrite");
      const fresh: DB = (await tx.store.get("data")) || seed();
      if (change) {
        change(fresh, fresh.users[actor] || fresh.users.maya);
        await tx.store.put(fresh, "data");
      }
      await tx.done;
      db = fresh;
      if (!Object.hasOwn(db.users, who)) who = "maya";
      emit();
      if (change)
        try {
          announce();
        } catch {
          message("Cross-tab updates unavailable");
        }
      return;
    } catch {
      memory = true;
      message("Storage unavailable. Changes stay in memory only.");
    }
  db = structuredClone(db || seed());
  if (!Object.hasOwn(db.users, who)) who = "maya";
  change?.(db, db.users[actor] || db.users.maya);
  emit();
}
async function boot() {
  try {
    who = sessionStorage.getItem("learner") || "maya";
    store = await connect();
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("road-sync");
      channel.onmessage = () => void update();
    } else
      window.addEventListener("storage", (e) => {
        if (e.key === "revision") void update();
      });
  } catch {
    memory = true;
  }
  await update(() => {});
}
export function useBoot() {
  useSyncExternalStore(
    sub,
    () => version,
    () => 0,
  );
  useEffect(() => {
    init ??= boot();
  }, []);
  return { db, who, memory };
}
export function switchTo(id: string) {
  who = id;
  try {
    sessionStorage.setItem("learner", id);
  } catch {}
  emit();
}
export function save(fn: Mutation) {
  return update(fn);
}
export function go(path: string, replace = false) {
  if (!path.startsWith("/") || path.startsWith("//")) return;
  window.history[replace ? "replaceState" : "pushState"](null, "", path);
  window.dispatchEvent(new Event("route"));
}
export function Link({
  to,
  children,
  ...props
}: { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={to}
      {...props}
      onClick={(e) => {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
          e.preventDefault();
          go(to);
        }
      }}
    >
      {children}
    </a>
  );
}
export function useApp() {
  const u = db.users[who];
  return {
    d: db,
    u,
    users: Object.values(db.users),
    flag: (s: string) => u.flags.includes(s),
    flip: (s: string) => save((_, a) => toggle(a.flags, s)),
    draft: (s: string, val: string) =>
      save((_, a) => {
        a.drafts[s] = val;
      }),
  };
}
export async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    message("Copied");
  } catch {
    prompt("Copy this text", value);
  }
}
export function missing() {
  return (
    <div className="panel">
      <h2>This item is unavailable</h2>
      <p>It may have been removed or is private.</p>
      <Link to="/home">Return home →</Link>
    </div>
  );
}
