export function isRustport(path: string) {
  return path.replace(/\/+$/, "") === "/learn/rust";
}

export type Point = [number, number, number];
type Stop = {
  id: string;
  title: string;
  anchor: Point;
  landmark: string;
  chapter: number;
} & (
  | { kind: "lesson"; index: number }
  | {
      kind: "practice";
      answer: string;
      choices: string[];
      prompt: string;
      explanation: string;
    }
);
export const stops: Stop[] = [
  {
    kind: "lesson",
    index: 0,
    id: "rust-0",
    title: "Borrow a String",
    anchor: [0, 2, 0],
    landmark: "Intake gate",
    chapter: 0,
  },
  {
    kind: "practice",
    id: "manifest",
    title: "Cargo manifest",
    anchor: [52, 2, 48],
    landmark: "Warehouse turn",
    chapter: 0,
    answer: "&str with &name",
    choices: ["String with name", "&str with &name"],
    prompt: "Choose a parameter and argument that preserve name.",
    explanation: "A shared slice borrows the string.",
  },
  {
    kind: "lesson",
    index: 1,
    id: "rust-1",
    title: "Ownership and moves",
    anchor: [130, 2, 14],
    landmark: "Container depot",
    chapter: 0,
  },
  {
    kind: "practice",
    id: "calculator",
    title: "CLI calculator",
    anchor: [310, 2, 12],
    landmark: "Orange gantry",
    chapter: 0,
    answer: "12",
    choices: ["2", "12", "35"],
    prompt: "A borrowed add command receives 7 and 5. Choose its output.",
    explanation: "Addition produces 12 and the command can remain borrowed.",
  },
  {
    kind: "lesson",
    index: 2,
    id: "rust-2",
    title: "Mutable references",
    anchor: [490, 2, 12],
    landmark: "Turbine hall",
    chapter: 0,
  },
  {
    kind: "practice",
    id: "parser",
    title: "Text parser",
    anchor: [553, 2, -46],
    landmark: "Inspection booth",
    chapter: 1,
    answer: "Missing quantity",
    choices: ["Valid record", "Missing quantity"],
    prompt: "Inspect BOX-7|. What is missing?",
    explanation: "The field after the separator is empty.",
  },
  {
    kind: "lesson",
    index: 3,
    id: "rust-3",
    title: "Result handling",
    anchor: [610, 3, -112],
    landmark: "Customs office",
    chapter: 1,
  },
  {
    kind: "practice",
    id: "audit",
    title: "Cargo audit",
    anchor: [704, 3, -78],
    landmark: "Sorting shed",
    chapter: 1,
    answer: "Err",
    choices: ["Ok", "Err"],
    prompt:
      "A cargo count contains the text unknown. Which Result variant represents the failure?",
    explanation: "Err carries the parsing failure.",
  },
  {
    kind: "lesson",
    index: 4,
    id: "rust-4",
    title: "Iterators",
    anchor: [777, 4, -156],
    landmark: "Conveyor gallery",
    chapter: 1,
  },
  {
    kind: "practice",
    id: "dispatch",
    title: "Dispatch planner",
    anchor: [887, 4, -109],
    landmark: "Rail interchange",
    chapter: 1,
    answer: "B, D",
    choices: ["A, C", "B, D", "A, D"],
    prompt:
      "Select ready jobs in order: A blocked, B ready, C blocked, D ready.",
    explanation: "B and D are ready, in input order.",
  },
  {
    kind: "lesson",
    index: 5,
    id: "rust-5",
    title: "Worker queues",
    anchor: [969, 5, -199],
    landmark: "Control tower",
    chapter: 1,
  },
];
export const lessonsOnRoute = stops.filter(
  (s): s is Extract<Stop, { kind: "lesson" }> => s.kind === "lesson",
);
export function distance(a: Point, b: Point) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}
export const distances = stops
  .map((s, i) => (i ? distance(stops[i - 1].anchor, s.anchor) : 0))
  .map((_, i, all) => all.slice(0, i + 1).reduce((a, b) => a + b, 0));
export function currentIndex(passes: Record<string, unknown>) {
  return lessonsOnRoute.findIndex((s) => !passes[s.id]);
}
export function mapTransform(width: number, height: number) {
  const scale = Math.min(width / 1050, height / 360);
  return {
    scale,
    x: (width - 1050 * scale) / 2 + 35 * scale,
    y: (height - 360 * scale) / 2 + 260 * scale,
    project: (x: number, z: number) => [
      x * scale + ((width - 1050 * scale) / 2 + 35 * scale),
      z * scale + ((height - 360 * scale) / 2 + 260 * scale),
    ],
    inverse: (x: number, y: number) => [
      (x - ((width - 1050 * scale) / 2 + 35 * scale)) / scale,
      (y - ((height - 360 * scale) / 2 + 260 * scale)) / scale,
    ],
  };
}
export function practiceUnlocked(stop: Stop, passes: Record<string, unknown>) {
  const i = stops.indexOf(stop);
  const prior = stops
    .slice(0, i)
    .filter((s) => s.kind === "lesson")
    .at(-1);
  return !prior || !!passes[prior.id];
}
