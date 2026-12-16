import test from "node:test";
import assert from "node:assert/strict";
import { allowed, grade, quiet, streak, seed } from "../app/domain.ts";
test("prerequisites, failure, repeat and independent tracks", () => {
  const d = seed(),
    a = d.users.maya;
  assert.equal(allowed(a, "rust-2"), false);
  const attempt = {
    id: "one",
    key: "rust-1",
    who: "maya",
    pass: false,
    time: 1,
  };
  grade(d, attempt);
  assert.equal(allowed(a, "rust-2"), false);
  grade(d, { ...attempt, id: "two", pass: true });
  grade(d, { ...attempt, id: "repeat", pass: true });
  assert.equal(allowed(a, "rust-2"), true);
  assert.equal(allowed(a, "agents-1"), false);
  assert.equal(d.attempts.length, 2);
});
test("quiet hours cross midnight", () => {
  for (const t of ["23:00", "00:01"]) assert(quiet(t, "22:00", "06:00"));
  assert(!quiet("06:00", "22:00", "06:00"));
});
test("duplicate days and missed days", () =>
  assert.deepEqual(
    streak(["2026-10-03", "2026-10-03", "2026-10-04"], "2026-10-06"),
    { current: 0, best: 2, count: 2 },
  ));
