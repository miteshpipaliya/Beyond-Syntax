import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { AnimationMixer } from "three";

test("local runner assets load and play all clips", async () => {
  for (const file of ["runner.glb", "runner-mobile.glb"]) {
    const b = await readFile(
      new URL("../public/rustport/models/runner/" + file, import.meta.url),
    );
    const gltf = await new GLTFLoader().parseAsync(
      b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
      "",
    );
    let skins = 0;
    const bones = [];
    gltf.scene.traverse((o) => {
      if (o.isSkinnedMesh) skins++;
      if (o.isBone) bones.push(o.name);
    });
    assert.equal(skins, 1);
    assert.ok(bones.includes("LeftFoot") && bones.includes("RightFoot"));
    assert.deepEqual(
      gltf.animations.map((c) => c.name),
      ["Idle", "RunStart", "Run", "RunStop", "Ready", "Finish"],
    );
    const mixer = new AnimationMixer(gltf.scene);
    for (const clip of gltf.animations) {
      assert.ok(clip.duration > 0);
      mixer.clipAction(clip).play();
      mixer.update(0.1);
      mixer.stopAllAction();
    }
    mixer.uncacheRoot(gltf.scene);
  }
});
