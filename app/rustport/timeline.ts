export type Phase =
  | "Finish"
  | "Idle"
  | "Confirmed"
  | "RunStart"
  | "Run"
  | "RunStop"
  | "Ready"
  | "Opening"
  | "Complete";
export function advanceTimeline(
  elapsed: number,
  length: number,
  full: boolean,
) {
  const start = 1.2,
    stop = 1.4,
    speed = 4;
  const cruise = Math.max(0, length - start - stop);
  const duration = cruise / speed;
  const condensed = !full && duration > 8;
  const cruiseTime = condensed ? 7 : duration;
  const t = Math.max(0, elapsed);
  if (t < 0.35)
    return { phase: "Confirmed" as Phase, distance: 0, speed: 0, fade: 0 };
  const v = t - 0.35;
  if (v < 0.6)
    return {
      phase: "RunStart" as Phase,
      distance: start * (v / 0.6) ** 2,
      speed: (4 * v) / 0.6,
      fade: 0,
    };
  const r = v - 0.6;
  if (r < cruiseTime) {
    let progress = r / (cruiseTime || 1);
    let fade = 0;
    if (condensed && cruise > 80) {
      // Keep the crane and bridge visible at their real running pace.
      const segment = Math.min(3, Math.floor(r / 1.75));
      const local = r - segment * 1.75;
      const starts = [0, cruise * 0.44, cruise * 0.76, cruise - 7];
      progress = (starts[segment] + local * speed) / cruise;
      const boundary = Math.round(r / 1.75) * 1.75;
      if (boundary > 0 && boundary < 7)
        fade = Math.max(0, 1 - Math.abs(r - boundary) / 0.22);
    } else if (condensed) {
      const cut = 3.2;
      const before = Math.min(cruise, cut * speed);
      const after = Math.min(cruise - before, (cruiseTime - cut) * speed);
      const remaining = cruise - after;
      const blend = Math.max(0, Math.min(1, (r - cut + 0.25) / 0.5));
      const raw =
        r < cut ? Math.min(before, r * speed) : remaining + (r - cut) * speed;
      progress = cruise ? Math.min(cruise, raw) / cruise : 1;
      fade = Math.max(0, 1 - Math.abs(blend - 0.5) * 2);
    }
    return {
      phase: "Run" as Phase,
      distance: start + cruise * progress,
      speed,
      fade,
    };
  }
  const braking = r - cruiseTime;
  if (braking < 0.7) {
    const u = braking / 0.7;
    return {
      phase: "RunStop" as Phase,
      distance: length - stop + stop * (2 * u - u * u),
      speed: 4 * (1 - u),
      fade: 0,
    };
  }
  if (braking < 1.25)
    return { phase: "Ready" as Phase, distance: length, speed: 0, fade: 0 };
  return { phase: "Opening" as Phase, distance: length, speed: 0, fade: 0 };
}
