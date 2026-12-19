"use client";
import { Environment } from "@react-three/drei";
import { Suspense, useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Sky } from "./Sky";

export function Lighting() {
  const { gl, scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.target.position.set(520, 0, 35);
    scene.add(light.target);
    return () => { scene.remove(light.target); };
  }, [scene]);
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1;
  }, [gl]);
  return <>
    <color attach="background" args={["#e9b995"]} />
    <fog attach="fog" args={["#e9b995", 650, 2300]} />
    <Sky />
    <Suspense fallback={null}>
      <Environment files="/rustport/hdri/industrial_sunset_02-environment.hdr" environmentIntensity={0.65} />
    </Suspense>
    <directionalLight ref={sun} position={[430, 48, 55]} color="#ffd1a0" intensity={2.5}
      castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-65}
      shadow-camera-right={65} shadow-camera-top={65} shadow-camera-bottom={-65}
      shadow-camera-near={1} shadow-camera-far={350} shadow-normalBias={0.035} />
    <hemisphereLight args={["#ffdfbd", "#667d97", 0.55]} />
  </>;
}
