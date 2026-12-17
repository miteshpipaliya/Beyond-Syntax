import * as THREE from "three";
import type { Phase } from "./timeline";

export class RunnerRig {
  private mixer: THREE.AnimationMixer;
  private actions: Record<string, THREE.AnimationAction>;
  private active = "";
  constructor(root: THREE.Group, clips: THREE.AnimationClip[]) {
    const required = ["Idle", "RunStart", "Run", "RunStop", "Ready", "Finish"];
    if (
      required.some(
        (name) => !clips.some((c) => c.name === name && c.duration > 0),
      )
    )
      throw new Error("Runner animation clips are incomplete");
    this.mixer = new THREE.AnimationMixer(root);
    this.actions = Object.fromEntries(
      clips.map((c) => [c.name, this.mixer.clipAction(c)]),
    );
  }
  pose(phase: Phase, distance: number, strength: number, elapsed = 0) {
    const name =
      phase === "RunStart" ||
      phase === "Run" ||
      phase === "RunStop" ||
      phase === "Ready" ||
      phase === "Finish"
        ? phase
        : "Idle";
    if (name !== this.active) {
      this.mixer.stopAllAction();
      this.actions[name].reset().play();
      this.active = name;
    }
    const action = this.actions[name];
    action.time =
      name === "Run"
        ? ((distance / 2.88) % 1) * 0.72
        : name === "RunStart"
          ? strength * 0.6
          : name === "RunStop"
            ? (1 - strength) * 0.7
            : name === "Finish"
              ? Math.max(0, Math.min(1.59, elapsed - 0.35))
              : 0;
    action.setEffectiveWeight(name === "Run" ? strength : 1);
    this.mixer.update(0);
  }
  dispose(root: THREE.Group) {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(root);
  }
}
