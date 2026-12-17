import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mkdir, writeFile } from "node:fs/promises";

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((result) => {
      this.result =
        "data:" +
        blob.type +
        ";base64," +
        Buffer.from(result).toString("base64");
      this.onloadend?.();
    });
  }
};
const out = new URL("../public/rustport/models/runner/", import.meta.url);
await mkdir(out, { recursive: true });
function build(detail) {
  const bones = [],
    byName = {},
    positions = {},
    parts = [];
  function bone(name, p, parent) {
    const b = new T.Bone();
    b.name = name;
    b.position.set(...p);
    if (parent) {
      b.position.sub(positions[parent]);
      byName[parent].add(b);
    }
    byName[name] = b;
    positions[name] = new T.Vector3(...p);
    bones.push(b);
    return b;
  }
  bone("Root", [0, 0, 0]);
  bone("Hips", [0, 0.92, 0], "Root");
  bone("Spine", [0, 1.05, 0], "Hips");
  bone("Chest", [0, 1.3, 0], "Spine");
  bone("Neck", [0, 1.48, 0], "Chest");
  bone("Head", [0, 1.58, 0], "Neck");
  for (const [side, sign] of [
    ["Left", 1],
    ["Right", -1],
  ]) {
    bone(side + "Hip", [sign * 0.115, 0.92, 0], "Hips");
    bone(side + "Knee", [sign * 0.115, 0.47, 0], side + "Hip");
    bone(side + "Foot", [sign * 0.115, 0.06, 0], side + "Knee");
    bone(side + "Toe", [sign * 0.115, 0.045, 0.15], side + "Foot");
    bone(side + "Clavicle", [sign * 0.16, 1.43, 0], "Chest");
    bone(side + "Arm", [sign * 0.28, 1.43, 0], side + "Clavicle");
    bone(side + "Forearm", [sign * 0.32, 1.17, 0], side + "Arm");
    bone(side + "Hand", [sign * 0.33, 0.94, 0], side + "Forearm");
  }
  function part(geo, p, scale, color, weight, rot = [0, 0, 0]) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    const m = new T.Matrix4().compose(
      new T.Vector3(...p),
      new T.Quaternion().setFromEuler(new T.Euler(...rot)),
      new T.Vector3(...scale),
    );
    g.applyMatrix4(m);
    const n = g.getAttribute("position").count,
      colors = [],
      indices = [],
      weights = [],
      c = new T.Color(color);
    for (let i = 0; i < n; i++) {
      colors.push(c.r, c.g, c.b);
      indices.push(bones.indexOf(byName[weight]), 0, 0, 0);
      weights.push(1, 0, 0, 0);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setAttribute("skinIndex", new T.Uint16BufferAttribute(indices, 4));
    g.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
    parts.push(g);
  }
  const box = (p, s, c, b, r = 0.03) =>
    part(new RoundedBoxGeometry(...s, detail ? 3 : 1, r), p, [1, 1, 1], c, b);
  const ball = (p, s, c, b) =>
    part(new T.SphereGeometry(1, detail ? 16 : 8, detail ? 12 : 6), p, s, c, b);
  const limb = (a, b, r, c, weight) => {
    const av = new T.Vector3(...a),
      bv = new T.Vector3(...b),
      v = bv.clone().sub(av);
    const g = new T.CapsuleGeometry(
      r,
      Math.max(0.01, v.length() - 2 * r),
      detail ? 5 : 2,
      detail ? 12 : 8,
    );
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        v.normalize(),
      ),
    );
    part(g, av.add(bv).multiplyScalar(0.5).toArray(), [1, 1, 1], c, weight);
  };
  box([0, 0.92, 0], [0.38, 0.23, 0.24], "#30343e", "Hips", 0.06);
  box([0, 1.22, 0], [0.48, 0.49, 0.26], "#343944", "Chest", 0.065);
  box([0, 1.22, 0.13], [0.18, 0.43, 0.025], "#eee5d6", "Chest");
  for (const sign of [-1, 1])
    box([sign * 0.1, 1.22, 0.146], [0.018, 0.42, 0.018], "#ef741b", "Chest");
  for (const y of [1.34, 1.39])
    for (const sign of [-1, 1])
      part(
        new RoundedBoxGeometry(0.085, 0.018, 0.018, 1, 0.006),
        [sign * 0.035, y, -0.14],
        [1, 1, 1],
        "#bded00",
        "Chest",
        [0, 0, -sign * 0.45],
      );
  ball([0, 1.5, 0], [0.075, 0.1, 0.075], "#a77155", "Neck");
  ball([0, 1.65, 0.01], [0.145, 0.19, 0.14], "#b47d60", "Head");
  if (detail) {
    ball([0, 1.65, 0.145], [0.033, 0.047, 0.045], "#b47d60", "Head");
    for (const sign of [-1, 1]) {
      ball(
        [sign * 0.059, 1.685, 0.128],
        [0.027, 0.016, 0.014],
        "#282321",
        "Head",
      );
      box(
        [sign * 0.06, 1.711, 0.132],
        [0.066, 0.012, 0.012],
        "#382720",
        "Head",
        0.005,
      );
      ball([sign * 0.142, 1.64, 0], [0.026, 0.05, 0.034], "#b47d60", "Head");
    }
  }
  ball([0, 1.76, 0], [0.155, 0.095, 0.15], "#282321", "Head");
  if (detail)
    for (let i = 0; i < 12; i++)
      ball(
        [
          Math.sin(i * 2.4) * 0.09,
          1.76 + Math.cos(i) * 0.024,
          Math.cos(i * 2.4) * 0.09,
        ],
        [0.058, 0.065, 0.06],
        "#282321",
        "Head",
      );
  for (const [side, sign] of [
    ["Left", 1],
    ["Right", -1],
  ]) {
    const x = sign * 0.115;
    limb([x, 0.92, 0], [x, 0.47, 0], 0.093, "#30343e", side + "Hip");
    limb([x, 0.47, 0], [x, 0.07, 0], 0.07, "#30343e", side + "Knee");
    box(
      [x + sign * 0.07, 0.73, 0],
      [0.045, 0.17, 0.15],
      "#3d424c",
      side + "Hip",
    );
    box([x, 0.065, 0.065], [0.15, 0.11, 0.29], "#e8dfd2", side + "Foot");
    box([x, 0.024, 0.065], [0.155, 0.035, 0.3], "#33343a", side + "Foot");
    box([x, 0.09, -0.07], [0.055, 0.08, 0.035], "#eb731e", side + "Foot");
    limb(
      [sign * 0.28, 1.43, 0],
      [sign * 0.32, 1.17, 0],
      0.079,
      "#383e48",
      side + "Arm",
    );
    limb(
      [sign * 0.32, 1.17, 0],
      [sign * 0.33, 0.96, 0],
      0.066,
      "#383e48",
      side + "Forearm",
    );
    box(
      [sign * 0.35, 1.3, -0.015],
      [0.018, 0.23, 0.04],
      "#b5e900",
      side + "Arm",
    );
    ball([sign * 0.33, 0.91, 0], [0.055, 0.1, 0.065], "#b47d60", side + "Hand");
    if (detail)
      for (let f = 0; f < 4; f++)
        ball(
          [sign * 0.33, 0.835, 0.045 - f * 0.03],
          [0.022, 0.052, 0.014],
          "#b47d60",
          side + "Hand",
        );
    if (side === "Left")
      box(
        [sign * 0.33, 0.99, 0],
        [0.13, 0.045, 0.13],
        "#22252b",
        side + "Forearm",
      );
  }
  const geo = mergeGeometries(parts, false);
  const mesh = new T.SkinnedMesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
  );
  mesh.name = "RustportRunner";
  mesh.add(byName.Root);
  mesh.updateMatrixWorld(true);
  mesh.bind(new T.Skeleton(bones));
  const clips = [];
  for (const [name, duration] of [
    ["Idle", 3.2],
    ["RunStart", 0.6],
    ["Run", 0.72],
    ["RunStop", 0.7],
    ["Ready", 0.55],
    ["Finish", 1.6],
  ]) {
    const tracks = [];
    for (const side of ["Left", "Right"])
      for (const joint of ["Hip", "Knee", "Arm"]) {
        const times = [],
          values = [];
        for (let i = 0; i <= 16; i++) {
          const a = (i / 16) * Math.PI * 2 + (side === "Left" ? 0 : Math.PI);
          const scale = ["Idle", "Ready", "Finish"].includes(name)
            ? 0
            : name === "RunStart"
              ? i / 16
              : name === "RunStop"
                ? 1 - i / 16
                : 1;
          const angle =
            (joint === "Hip"
              ? Math.sin(a) * 0.9
              : joint === "Knee"
                ? -Math.max(0, Math.cos(a)) * 0.9
                : -Math.sin(a) * 0.85 - 0.15) * scale;
          const q = new T.Quaternion().setFromEuler(new T.Euler(angle, 0, 0));
          times.push((i / 16) * duration);
          values.push(...q.toArray());
        }
        tracks.push(
          new T.QuaternionKeyframeTrack(
            side + joint + ".quaternion",
            times,
            values,
          ),
        );
      }
    if (["Idle", "Ready", "Finish"].includes(name)) {
      const times = [],
        values = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16,
          angle =
            name === "Finish"
              ? Math.sin(u * Math.PI * 2) * 0.13
              : Math.sin(u * Math.PI * 2) * 0.018;
        times.push(u * duration);
        values.push(
          ...new T.Quaternion()
            .setFromEuler(new T.Euler(angle, 0, 0))
            .toArray(),
        );
      }
      tracks.push(
        new T.QuaternionKeyframeTrack("Head.quaternion", times, values),
      );
    }
    clips.push(new T.AnimationClip(name, duration, tracks));
  }
  return { mesh, clips };
}
for (const [file, detail] of [
  ["runner.glb", true],
  ["runner-mobile.glb", false],
]) {
  const { mesh, clips } = build(detail);
  const data = await new GLTFExporter().parseAsync(mesh, {
    binary: true,
    animations: clips,
  });
  await writeFile(new URL(file, out), Buffer.from(data));
}
await writeFile(
  new URL("runner.motion.json", out),
  JSON.stringify(
    {
      units: "metres",
      up: "Y",
      forward: "+Z",
      origin: "between soles",
      rootMotion: false,
      clips: {
        Idle: 3.2,
        RunStart: 0.6,
        Run: 0.72,
        RunStop: 0.7,
        Ready: 0.55,
        Finish: 1.6,
      },
      distance: { RunStart: 1.2, Run: 2.88, RunStop: 1.4 },
      feet: ["LeftFoot", "RightFoot"],
      note: "Procedural rigid-weight approximation. Foot contacts are not baked.",
    },
    null,
    2,
  ),
);
