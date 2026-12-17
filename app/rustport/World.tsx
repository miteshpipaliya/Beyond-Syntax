"use client";
import { Canvas, useFrame, useThree, useLoader } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import {
  samples,
  sample,
  tangent,
  restDistance,
  routeLength,
} from "./geometry";
import { stops } from "./routeData";
import { advanceTimeline, type Phase } from "./timeline";
import { RunnerRig } from "./RunnerRig";

type Block = {
  p: number[];
  size: number[];
  color: string;
  q?: THREE.Quaternion;
};
function makeHarbor() {
  const blocks: Block[] = [];
  const box = (
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    color: string,
    q?: THREE.Quaternion,
  ) => blocks.push({ p: [x, y, z], size: [a, b, c], color, q });
  const beam = (a: number[], b: number[], w: number, color: string) => {
    const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      v.clone().normalize(),
    );
    box(
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      w,
      v.length(),
      w,
      color,
      q,
    );
  };
  let seed = 71;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const steel = "#344450",
    edge = "#586571",
    orange = "#ee6714",
    concrete = "#77746b",
    gold = "#e7a43d";
  box(480, -2, 0, 2600, 2, 1600, "#087c8a");
  box(125, 0, -15, 400, 2, 130, "#666963");
  box(48, 0, 48, 125, 2, 24, "#777974");
  for (let x = 180; x < 320; x += 20) {
    box(x, 0, 55, 8, 1.6, 45, "#777974");
    box(x, -1, 72, 2, 5, 2, "#514c43");
  }
  box(775, 0, -105, 600, 2, 330, "#736e63");
  // Repeated ripples and distant buildings
  for (let i = 0; i < 750; i++) {
    const x = -300 + rand() * 1800,
      z = -550 + rand() * 1100;
    if ((x < 325 && z > -110 && z < 135) || (x > 475 && z > -270 && z < 60))
      continue;
    box(
      x,
      -0.93,
      z,
      2 + rand() * 10,
      0.025,
      0.15 + rand() * 0.5,
      rand() > 0.6 ? "#65b2b4" : "#24949c",
    );
  }
  for (let x = -200; x < 1600; x += 23) {
    const z = -390 - rand() * 130,
      h = 18 + rand() * 110;
    box(
      x,
      h / 2 - 1,
      z,
      13 + rand() * 13,
      h,
      18 + rand() * 13,
      ["#677784", "#87939e", "#4d6877"][Math.floor(rand() * 3)],
    );
    for (let y = 8; y < h; y += 7) box(x, y, z + 12, 12, 0.5, 0.3, "#a8b7ba");
  }
  const colors = ["#a84630", "#267287", "#cb842b", "#596c69", "#9a5136"];
  for (let x = -12; x < 320; x += 19)
    for (let row = 0; row < 3; row++) {
      const z = -22 - row * 14;
      if (x < 90 && row === 0) continue;
      const count = 1 + Math.floor(rand() * 3),
        col = colors[Math.floor(rand() * colors.length)];
      for (let k = 0; k < count; k++) {
        const y = 2.2 + k * 3.1;
        box(x, y, z, 15, 3, 5.2, col);
        for (let n = -6; n <= 6; n += 2)
          box(x + n, y, z + 2.64, 0.16, 2.8, 0.13, "#8d8071");
      }
    }
  // Gantry across the road, with legs clear of traffic.
  for (const z of [-10, 34]) {
    box(286, 12, z, 4, 23, 4, orange);
    box(286, 2, z, 8, 2, 8, steel);
    for (let y = 4; y < 20; y += 4) box(283.9, y, z, 0.2, 0.65, 4.2, "#333335");
  }
  box(286, 24, 12, 5, 4, 50, orange);
  beam([286, 16, -10], [286, 23, -2], 2, orange);
  beam([286, 16, 34], [286, 23, 26], 2, orange);
  box(286, 18, -4, 6, 5, 6, "#dd8b22");
  // Bridge deck and overhead trusses.
  box(400, 1, 12, 150, 1.1, 12, steel);
  for (const z of [6, 18]) {
    beam([325, 3, z], [475, 3, z], 0.6, edge);
    for (let x = 325; x < 475; x += 15) {
      const rise = (v: number) =>
        10 + 3 * Math.sin(((v - 325) / 150) * Math.PI);
      beam([x, 3, z], [x, rise(x), z], 0.65, steel);
      beam([x, 3, z], [x + 15, rise(x + 15), z], 0.55, steel);
      beam([x, rise(x), z], [x + 15, rise(x + 15), z], 0.8, steel);
      if (z === 6) beam([x, rise(x), 6], [x, rise(x), 18], 0.65, steel);
    }
  }
  // Brick turbine hall facing the incoming bridge.
  box(535, 10, 40, 36, 19, 56, "#963e28");
  box(535, 20, 40, 39, 1.5, 58, "#61382c");
  for (let y = 2; y < 19; y += 0.7) {
    box(516.94, y, 40, 0.12, 0.055, 55, "#804731");
    for (let z = 13; z < 68; z += 3)
      box(
        516.92,
        y + 0.32,
        z + (Math.round(y * 10) % 2) * 1.5,
        0.12,
        0.6,
        0.05,
        "#824631",
      );
  }
  box(535, 22, 40, 32, 3, 49, "#74402d");
  for (let z = 15; z < 68; z += 7) {
    box(516.6, 9, z, 0.45, 10, 4.6, "#442c24");
    box(516.2, 9, z, 0.3, 8.7, 3.8, "#f9b348");
    box(515.9, 9, z, 0.3, 8.8, 0.22, "#75462c");
    for (const y of [6, 9, 12]) box(515.8, y, z, 0.35, 0.22, 4, "#75462c");
    box(516.5, 15, z, 0.4, 1.5, 3.3, "#d88936");
    box(515.9, 10, z - 3.2, 1, 18, 1, "#ad5334");
  }
  for (const z of [23, 55]) {
    box(539, 26, z, 4, 12, 4, "#704537");
    box(539, 32, z, 5, 0.9, 5, steel);
  }
  // District warehouses and rail buildings.
  for (let x = 580; x < 1000; x += 65) {
    const z = -230;
    box(x, 6, z, 35, 10, 22, "#99543a");
    box(x, 11.5, z, 38, 1, 24, steel);
    for (let j = -12; j <= 12; j += 6)
      box(x + j, 7, z + 11.1, 3, 4, 0.3, "#e9aa54");
  }
  // Guard rails follow the same samples as the roadway.
  for (let s = 0; s < routeLength; s += 5) {
    const p = sample(s),
      t = tangent(s),
      nx = t[2],
      nz = -t[0];
    for (const side of [-1, 1]) {
      const x = p[0] + nx * 4.5 * side,
        z = p[2] + nz * 4.5 * side;
      box(x, p[1] + 0.45, z, 0.23, 1, 0.23, gold);
      const q = sample(Math.min(routeLength, s + 5)),
        u = tangent(Math.min(routeLength, s + 5));
      beam(
        [x, p[1] + 0.85, z],
        [q[0] + u[2] * 4.5 * side, q[1] + 0.85, q[2] - u[0] * 4.5 * side],
        0.18,
        gold,
      );
    }
  }
  for (let s = 20; s < routeLength; s += 26) {
    const p = sample(s),
      t = tangent(s),
      x = p[0] + t[2] * 5.3,
      z = p[2] - t[0] * 5.3;
    box(x, p[1] + 2.5, z, 0.22, 5, 0.22, "#52616a");
    beam(
      [x, p[1] + 5, z],
      [x - t[2] * 1.2, p[1] + 5.2, z + t[0] * 1.2],
      0.2,
      "#52616a",
    );
    box(x - t[2] * 1.2, p[1] + 5.12, z + t[0] * 1.2, 0.8, 0.18, 0.8, "#ffc875");
  }
  return blocks;
}
function Harbor() {
  const blocks = useMemo(makeHarbor, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    if (!ref.current) return;
    const obj = new THREE.Object3D();
    blocks.forEach((b, i) => {
      obj.position.set(b.p[0], b.p[1], b.p[2]);
      obj.scale.set(b.size[0], b.size[1], b.size[2]);
      obj.quaternion.copy(b.q ?? new THREE.Quaternion());
      obj.updateMatrix();
      ref.current!.setMatrixAt(i, obj.matrix);
      ref.current!.setColorAt(i, new THREE.Color(b.color));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [blocks]);
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, blocks.length]}
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}
function Atmosphere() {
  const sky = useMemo(() => {
    const g = new THREE.SphereGeometry(1400, 48, 24),
      p = g.getAttribute("position");
    const colors = [];
    const horizon = new THREE.Color("#efc39e"),
      zenith = new THREE.Color("#467fb7"),
      low = new THREE.Color("#cfa889");
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 1400;
      const c =
        y > 0
          ? horizon.clone().lerp(zenith, Math.min(1, y * 2.8))
          : horizon.clone().lerp(low, Math.min(1, -y * 3));
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, []);
  const clouds = useMemo(() => {
    const obj = new THREE.Object3D(),
      mat: THREE.Matrix4[] = [];
    for (let i = 0; i < 34; i++) {
      const x = -450 + i * 60,
        z = -480 - (i % 4) * 55,
        y = 60 + (i % 7) * 11;
      for (let j = 0; j < 4; j++) {
        obj.position.set(x + j * 13, y + Math.sin(j * 2 + i) * 3, z + j * 2);
        obj.scale.set(19 + (i % 3) * 6, 3 + (j % 2) * 2, 10);
        obj.updateMatrix();
        mat.push(obj.matrix.clone());
      }
    }
    return mat;
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    clouds.forEach((m, i) => ref.current?.setMatrixAt(i, m));
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [clouds]);
  return (
    <>
      <mesh geometry={sky} renderOrder={-10}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} />
      </mesh>
      <instancedMesh
        ref={ref}
        args={[undefined, undefined, clouds.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 10, 7]} />
        <meshStandardMaterial color="#f5d4b3" roughness={1} />
      </instancedMesh>
    </>
  );
}
function HallDetails() {
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[516, 13.8, 15 + i * 7]}>
          <mesh rotation={[0, -Math.PI / 2, 0]}>
            <circleGeometry args={[1.9, 24]} />
            <meshStandardMaterial
              color="#eeb35c"
              emissive="#633408"
              emissiveIntensity={0.3}
            />
          </mesh>
          <mesh rotation={[0, -Math.PI / 2, 0]}>
            <ringGeometry args={[1.85, 2.13, 24, 1, 0, Math.PI]} />
            <meshStandardMaterial color="#633c2b" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      <group position={[515.5, 18, 40]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <torusGeometry args={[1.05, 0.19, 8, 24]} />
          <meshStandardMaterial color="#d2b69a" />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh
            key={i}
            position={[
              1.23 * Math.cos((i * Math.PI) / 4),
              1.23 * Math.sin((i * Math.PI) / 4),
              0,
            ]}
            rotation={[0, 0, (i * Math.PI) / 4]}
          >
            <boxGeometry args={[0.4, 0.35, 0.25]} />
            <meshStandardMaterial color="#d2b69a" />
          </mesh>
        ))}
      </group>
    </>
  );
}
function Ribbon({
  width,
  color,
  height,
}: {
  width: number;
  color: string;
  height: number;
}) {
  const texture = useMemo(() => {
    if (width < 1) return null;
    const n = 128,
      data = new Uint8Array(n * n * 4);
    let seed = 43;
    for (let i = 0; i < n * n; i++) {
      seed = (seed * 16807) % 2147483647;
      const v = 175 + (seed % 65);
      data.set([v, v, v, 255], i * 4);
    }
    const tex = new THREE.DataTexture(data, n, n);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }, [width]);
  useEffect(() => () => texture?.dispose(), [texture]);
  const geo = useMemo(() => {
    const pos: number[] = [],
      idx: number[] = [],
      uv: number[] = [];
    samples.forEach(({ p, s }, i) => {
      const t = tangent(s);
      for (const side of [-1, 1])
        pos.push(
          p[0] + ((t[2] * width) / 2) * side,
          p[1] + height,
          p[2] - ((t[0] * width) / 2) * side,
        );
      uv.push(s / 1.2, 0, s / 1.2, width / 1.2);
      if (i) {
        const n = i * 2;
        idx.push(n - 2, n - 1, n, n - 1, n + 1, n);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [width, height]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial
        color={color}
        map={texture}
        side={THREE.DoubleSide}
        polygonOffset
        polygonOffsetFactor={-height * 4}
      />
    </mesh>
  );
}
function Arrows() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const obj = new THREE.Object3D();
    let i = 0;
    if (!ref.current) return;
    for (let s = 4; s < routeLength; s += 8) {
      const p = sample(s),
        t = tangent(s);
      obj.position.set(p[0], p[1] + 0.09, p[2]);
      obj.rotation.set(0, Math.atan2(t[0], t[2]), 0);
      obj.updateMatrix();
      ref.current.setMatrixAt(i++, obj.matrix);
    }
    ref.current.count = i;
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.45, -0.4);
    s.lineTo(0, 0);
    s.lineTo(0.45, -0.4);
    s.lineTo(0.45, 0);
    s.lineTo(0, 0.45);
    s.lineTo(-0.45, 0);
    s.closePath();
    const g = new THREE.ShapeGeometry(s);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  return (
    <instancedMesh
      ref={ref}
      args={[shape, undefined, Math.ceil(routeLength / 8)]}
    >
      <meshBasicMaterial color="white" side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

// An original articulated runner, built from reusable joint groups.
function SkinnedRunner({
  root,
}: {
  root: React.RefObject<THREE.Group | null>;
}) {
  const mobile =
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 760px)").matches;
  const asset = useLoader(
    GLTFLoader,
    mobile
      ? "/rustport/models/runner/runner-mobile.glb"
      : "/rustport/models/runner/runner.glb",
  );
  const model = useMemo(() => clone(asset.scene), [asset.scene]);
  useEffect(() => {
    const g = root.current;
    if (!g) return;
    const rig = new RunnerRig(g, asset.animations);
    g.userData.rig = rig;
    return () => {
      rig.dispose(g);
      delete g.userData.rig;
    };
  }, [root, asset.animations]);
  return <primitive object={model} />;
}
function Avatar({ root }: { root: React.RefObject<THREE.Group | null> }) {
  return (
    <group ref={root}>
      <Suspense fallback={null}>
        <SkinnedRunner root={root} />
      </Suspense>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.34, 20]} />
        <meshBasicMaterial color="#14191b" transparent opacity={0.32} />
      </mesh>
    </group>
  );
}

export type Ride = {
  finish?: boolean;
  from: number;
  to: number;
  full: boolean;
  elapsed: number;
  done: boolean;
};
export type SceneControl = {
  ride: React.RefObject<Ride | null>;
  paused: React.RefObject<boolean>;
  position: React.RefObject<number>;
  onPhase: (p: Phase) => void;
  onDone: () => void;
  onReady: () => void;
  marker: React.RefObject<HTMLDivElement | null>;
  target: React.RefObject<number>;
  look: React.RefObject<{ x: number; y: number }>;
  mini: React.RefObject<SVGSVGElement | null>;
};
function Controller({ control }: { control: SceneControl }) {
  const { camera, gl } = useThree();
  const avatar = useRef<THREE.Group>(null),
    last = useRef<Phase>("Idle"),
    ready = useRef(false),
    frames = useRef(0),
    previous = useRef<number | null>(null);
  const q = useMemo(() => new THREE.Quaternion(), []);
  useEffect(() => {
    const lost = (e: Event) => {
      e.preventDefault();
      gl.domElement.dispatchEvent(
        new CustomEvent("rustport-lost", { bubbles: true }),
      );
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => gl.domElement.removeEventListener("webglcontextlost", lost);
  }, [gl]);
  useFrame((_, delta) => {
    if (!ready.current && avatar.current?.userData.rig) {
      ready.current = true;
      control.onReady();
    }
    const dt = Math.min(0.05, Math.max(0, delta)),
      ride = control.ride.current;
    let phase: Phase = "Idle",
      strength = 0,
      fade = 0;
    if (ride) {
      const paused =
        control.paused.current ||
        document.hidden ||
        !!document.querySelector('[role="dialog"]');
      if (!paused && ready.current && !ride.done) ride.elapsed += dt;
      const v = ride.finish
        ? {
            phase: (ride.elapsed < 0.35
              ? "Confirmed"
              : ride.elapsed < 1.95
                ? "Finish"
                : "Complete") as Phase,
            distance: 0,
            speed: 0,
            fade: 0,
          }
        : advanceTimeline(ride.elapsed, ride.to - ride.from, ride.full);
      phase = v.phase;
      control.position.current = ride.from + v.distance;
      strength = Math.min(1, v.speed / 3);
      fade = v.fade;
      if (ride.finish && phase === "Complete") ride.done = true;
      if (phase === "Opening" && !paused && ready.current && !ride.done) {
        ride.done = true;
        control.onDone();
      }
    }
    if (last.current !== phase) {
      last.current = phase;
      control.onPhase(phase);
    }
    const s = control.position.current,
      p = sample(s),
      t = tangent(s);
    const mini = control.mini.current;
    if (mini) {
      mini.setAttribute("viewBox", p[0] - 65 + " " + (p[2] - 42) + " 130 84");
      mini
        .querySelector("[data-geography]")
        ?.setAttribute(
          "transform",
          "rotate(" +
            (-Math.atan2(t[0], -t[2]) * 180) / Math.PI +
            " " +
            p[0] +
            " " +
            p[2] +
            ")",
        );
      mini
        .querySelector("[data-player]")
        ?.setAttribute("transform", "translate(" + p[0] + " " + p[2] + ")");
    }
    if (avatar.current) {
      avatar.current.position.set(p[0], p[1] + 0.025, p[2]);
      avatar.current.rotation.y = Math.atan2(t[0], t[2]);
      (avatar.current.userData.rig as RunnerRig | undefined)?.pose(
        phase,
        s,
        strength,
        ride?.elapsed ?? 0,
      );
    }
    const back = sample(Math.max(0, s - 4.2)),
      ahead = sample(Math.min(routeLength, s + 2));
    const look = control.look.current;
    const target = new THREE.Vector3(ahead[0], ahead[1] + 1.35, ahead[2]);
    const eye = new THREE.Vector3(back[0], back[1] + 1.85, back[2]);
    const m = new THREE.Matrix4().lookAt(
      eye,
      target,
      new THREE.Vector3(0, 1, 0),
    );
    q.setFromRotationMatrix(m);
    q.multiply(
      new THREE.Quaternion().setFromEuler(
        new THREE.Euler(look.y, look.x, 0, "YXZ"),
      ),
    );
    const cut = previous.current !== null && Math.abs(s - previous.current) > 5;
    previous.current = s;
    if (!camera.userData.ready || cut) {
      camera.position.copy(eye);
      camera.quaternion.copy(q);
      camera.userData.ready = true;
    } else {
      camera.position.lerp(eye, 1 - Math.exp(-7 * dt));
      camera.quaternion.slerp(q, 1 - Math.exp(-9 * dt));
    }
    camera.updateMatrixWorld();
    const marker = control.marker.current;
    if (marker) {
      marker.dataset.routeX = String(Math.round(p[0]));
      marker.dataset.phase = phase;
      if (++frames.current % 60 === 0) {
        marker.dataset.drawCalls = String(gl.info.render.calls);
        marker.dataset.triangles = String(gl.info.render.triangles);
      }
      const a = stops[control.target.current].anchor;
      const v = new THREE.Vector3(a[0], a[1] + 2.6, a[2]).project(camera);
      const w = gl.domElement.clientWidth,
        h = gl.domElement.clientHeight;
      marker.style.visibility =
        v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.3 && Math.abs(v.y) < 1.3
          ? "visible"
          : "hidden";
      marker.style.left =
        Math.max(110, Math.min(w - 110, ((v.x + 1) * w) / 2)) + "px";
      marker.style.top =
        Math.max(90, Math.min(h - 110, ((1 - v.y) * h) / 2)) + "px";
    }
    gl.domElement.style.opacity = String(1 - fade);
  });
  return (
    <>
      <Avatar root={avatar} />
    </>
  );
}
export default function World({
  control,
  onLost,
}: {
  control: SceneControl;
  onLost: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    el?.addEventListener("rustport-lost", onLost);
    return () => el?.removeEventListener("rustport-lost", onLost);
  }, [onLost]);
  return (
    <div ref={host} style={{ width: "100%", height: "100%" }}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 60, near: 0.1, far: 1800 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#e9b995"]} />
        <fog attach="fog" args={["#e9b995", 220, 1100]} />
        <Atmosphere />
        <ambientLight intensity={1.7} color="#ffe5d1" />
        <directionalLight
          position={[80, 100, -45]}
          intensity={2.3}
          color="#ffdbad"
        />
        <Harbor />
        <HallDetails />
        <Ribbon width={8.35} color="#777b78" height={-0.015} />
        <Ribbon width={8} color="#50545a" height={0} />
        <Ribbon width={0.55} color="#a5f000" height={0.055} />
        <Arrows />
        {stops.map((s) => (
          <mesh
            key={s.id}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[s.anchor[0], s.anchor[1] + 0.08, s.anchor[2]]}
          >
            <ringGeometry args={[1.05, 1.24, 32]} />
            <meshBasicMaterial color="#ff8500" side={THREE.DoubleSide} />
          </mesh>
        ))}
        <Controller control={control} />
      </Canvas>
    </div>
  );
}
