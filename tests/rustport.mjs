import test from "node:test";
import assert from "node:assert/strict";
import {
  isRustport,
  stops,
  lessonsOnRoute,
  currentIndex,
  practiceUnlocked,
} from "../app/rustport/routeData.ts";
import {
  samples,
  stationDistances,
  sample,
  tangent,
  routeLength,
} from "../app/rustport/geometry.ts";

test("only the exact Rust overview is eligible", () => {
  for (const p of ["/learn/rust", "/learn/rust/"])
    assert.equal(isRustport(p), true);
  for (const p of [
    "/learn",
    "/learn/rust/0",
    "/learn/rust/extra",
    "/learn/rust-system-design",
    "/workspace/rust-0",
    "/learn/rust//0",
  ])
    assert.equal(isRustport(p), false);
});
test("route keys, chapters and prerequisites", () => {
  assert.deepEqual(
    lessonsOnRoute.map((s) => s.id),
    Array.from({ length: 6 }, (_, i) => "rust-" + i),
  );
  assert.equal(
    new Set(stops.filter((s) => s.kind === "practice").map((s) => s.id)).size,
    5,
  );
  assert.equal(currentIndex({}), 0);
  const passes = Object.fromEntries(lessonsOnRoute.map((s) => [s.id, 1]));
  assert.equal(currentIndex(passes), -1);
  assert.equal(practiceUnlocked(stops[3], {}), false);
  assert.equal(practiceUnlocked(stops[3], { "rust-1": 1 }), true);
  assert.equal(stops[5].chapter, 1);
});
test("continuous finite route", () => {
  assert.equal(stationDistances.length, 11);
  assert.ok(
    samples.every(
      (v, i) => v.p.every(Number.isFinite) && (!i || v.s > samples[i - 1].s),
    ),
  );
  assert.ok(
    stationDistances.every((v, i) => !i || v > stationDistances[i - 1]),
  );
  for (const s of [0, ...stationDistances, routeLength]) {
    assert.ok(sample(s).every(Number.isFinite));
    assert.ok(tangent(s).every(Number.isFinite));
  }
});
