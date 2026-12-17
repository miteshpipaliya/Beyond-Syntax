type Receipt = {
  user: string;
  source: string;
  target: number;
  attempt: string;
  time: number;
};
let pending: Receipt | undefined;
export function clearReceipt() {
  pending = undefined;
}
export function recordReceipt(r: Receipt) {
  pending = r;
}
export function takeReceipt(user: string, passes: Record<string, unknown>) {
  const r = pending;
  pending = undefined;
  if (
    !r ||
    r.user !== user ||
    Date.now() - r.time > 30000 ||
    !passes[r.source] ||
    passes["rust-" + r.target]
  )
    return;
  for (let i = 0; i < r.target; i++) if (!passes["rust-" + i]) return;
  return r;
}
