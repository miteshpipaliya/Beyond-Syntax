import React, { useEffect, useSyncExternalStore } from "react";
import { openDB } from "idb";
import { DB, User, addExamples, seed, toggle, uid } from "./domain";
import { clearReceipt } from "./rustport/receipt";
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
async function update(change?: Mutation, actor = who, requireCommit = false) {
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
      return db;
    } catch (error) {
      if (requireCommit) {
        message("Could not save your submission. Please retry.");
        throw error;
      }
      memory = true;
      message("Storage unavailable. Changes stay in memory only.");
    }
  db = structuredClone(db || seed());
  if (!Object.hasOwn(db.users, who)) who = "maya";
  change?.(db, db.users[actor] || db.users.maya);
  emit();
  return db;
}
// A stalled IndexedDB request never rejects on its own. Bound both open and
// the first transaction, and keep late results out of the active session.
const startupLimitMs = 3500;
async function loadInitialState(signal: AbortSignal): Promise<DB> {
  const connection = await connect();
  if (signal.aborted) {
    connection.close();
    throw signal.reason;
  }
  try {
    const tx = connection.transaction("state", "readwrite");
    const cancel = () => {
      try {
        tx.abort();
      } catch {
        /* The transaction already finished. */
      }
      connection.close();
    };
    signal.addEventListener("abort", cancel, { once: true });
    try {
      const existing: DB | undefined = await tx.store.get("data");
      const snapshot = existing ?? seed();
      if (!existing || addExamples(snapshot))
        await tx.store.put(snapshot, "data");
      await tx.done;
      signal.throwIfAborted();
      store = connection;
      return snapshot;
    } catch (error) {
      // An aborted request and its transaction can both reject.
      void tx.done.catch(() => {});
      throw error;
    } finally {
      signal.removeEventListener("abort", cancel);
    }
  } catch (error) {
    connection.close();
    throw error;
  }
}

function listenForUpdates() {
  try {
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("road-sync");
      channel.onmessage = () => void update();
      return;
    }
  } catch {
    /* Use storage events when channels are unavailable. */
  }
  window.addEventListener("storage", (e) => {
    if (e.key === "revision") void update();
  });
}

async function boot() {
  try {
    who = sessionStorage.getItem("learner") || "maya";
  } catch {
    /* The tab can still use IndexedDB. */
  }

  const controller = new AbortController();
  let timer: number | undefined;
  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => {
        controller.abort();
        reject(controller.signal.reason);
      }, startupLimitMs);
    });
    db = await Promise.race([loadInitialState(controller.signal), deadline]);
    listenForUpdates();
  } catch {
    memory = true;
    db = seed();
  } finally {
    window.clearTimeout(timer);
  }
  if (!Object.hasOwn(db.users, who)) who = "maya";
  emit();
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
  clearReceipt();
  who = id;
  try {
    sessionStorage.setItem("learner", id);
  } catch {}
  emit();
}
export function save(fn: Mutation) {
  return update(fn);
}
export function saveVerified(fn: Mutation) {
  return update(fn, who, true);
}
export function go(path: string, replace = false) {
  if (!path.startsWith("/") || path.startsWith("//")) return;
  if (path !== "/learn/rust?advance=1") clearReceipt();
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
        if (db && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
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
