import test from "node:test";
import assert from "node:assert/strict";
import {
  isRustport,
  stops,
  lessonsOnRoute,
  currentIndex,
  practiceUnlocked,
  mapTransform,
} from "../app/rustport/routeData.ts";
import {
  samples,
  stationDistances,
  sample,
  tangent,
  routeLength,
} from "../app/rustport/geometry.ts";
import { advanceTimeline } from "../app/rustport/timeline.ts";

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
test("continuous finite route and map round trips", () => {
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
  const m = mapTransform(800, 500);
  for (const s of stops) {
    const [x, z] = m.project(s.anchor[0], s.anchor[2]),
      [a, b] = m.inverse(x, z);
    assert.ok(
      Math.abs(a - s.anchor[0]) < 1e-8 && Math.abs(b - s.anchor[2]) < 1e-8,
    );
  }
});
test("ride reaches rest at different frame rates", () => {
  for (const hz of [30, 60, 120]) {
    let t = 0,
      v;
    do {
      v = advanceTimeline(t, 360, false);
      t += 1 / hz;
    } while (v.phase !== "Opening" && t < 20);
    assert.equal(v.phase, "Opening");
    assert.equal(v.distance, 360);
    assert.equal(v.speed, 0);
  }
  assert.equal(advanceTimeline(12, 360, true).phase, "Run");
});
