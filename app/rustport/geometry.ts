import { stops, distance, type Point } from "./routeData.ts";
const controls: Point[] = [
  [-25, 2, -3],
  stops[0].anchor,
  stops[1].anchor,
  [85, 2, 37],
  stops[2].anchor,
  [195, 2, 17],
  [250, 2, -4],
  stops[3].anchor,
  [325, 2, 12],
  [375, 6, 12],
  [425, 6, 12],
  [475, 2, 12],
  stops[4].anchor,
  stops[5].anchor,
  stops[6].anchor,
  stops[7].anchor,
  stops[8].anchor,
  stops[9].anchor,
  stops[10].anchor,
  [985, 5, -205],
];
const samples: { p: Point; s: number }[] = [];
const stationDistances: number[] = [];
for (let i = 0; i < controls.length - 1; i++) {
  const a = controls[Math.max(0, i - 1)],
    b = controls[i],
    c = controls[i + 1],
    d = controls[Math.min(controls.length - 1, i + 2)];
  const n = Math.max(2, Math.ceil(distance(b, c)));
  for (let j = 0; j < n; j++) {
    const t = j / n,
      t2 = t * t,
      t3 = t2 * t;
    const p = b.map(
      (v, k) =>
        0.5 *
        (2 * v +
          (-a[k] + c[k]) * t +
          (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t2 +
          (-a[k] + 3 * v - 3 * c[k] + d[k]) * t3),
    ) as Point;
    const prev = samples.at(-1);
    if (j === 0) {
      const index = stops.findIndex((s) => s.anchor === b);
      if (index >= 0)
        stationDistances[index] =
          (prev?.s ?? 0) + (prev ? distance(prev.p, p) : 0);
    }
    samples.push({ p, s: (prev?.s ?? 0) + (prev ? distance(prev.p, p) : 0) });
  }
}
const last = controls.at(-1)!;
samples.push({
  p: last,
  s: samples.at(-1)!.s + distance(samples.at(-1)!.p, last),
});
export { samples, stationDistances };
export const routeLength = samples.at(-1)!.s;
export function sample(s: number): Point {
  s = Math.max(0, Math.min(routeLength, s));
  let lo = 0,
    hi = samples.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (samples[m].s < s) lo = m;
    else hi = m;
  }
  const a = samples[lo],
    b = samples[hi],
    t = (s - a.s) / (b.s - a.s || 1);
  return a.p.map((v, i) => v + (b.p[i] - v) * t) as Point;
}
export function tangent(s: number): Point {
  const a = sample(s - 0.5),
    b = sample(s + 0.5),
    len = distance(a, b) || 1;
  return b.map((v, i) => (v - a[i]) / len) as Point;
}
export function restDistance(i: number) {
  return Math.max(0, stationDistances[i] - 7);
}
