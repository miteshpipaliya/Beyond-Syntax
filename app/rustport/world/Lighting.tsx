"use client";
import { Environment } from "@react-three/drei";
import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Sky } from "./Sky";
import { rustportStore } from "../state/store";
export function Lighting(){
 const sun=useRef<THREE.DirectionalLight>(null),fill=useRef<THREE.HemisphereLight>(null);
 const target=useRef(new THREE.Object3D());
 useFrame(({camera})=>{
  const night=rustportStore.getState().night;
  if(sun.current){
   sun.current.target=target.current;
   target.current.position.set(camera.position.x,0,camera.position.z);
   sun.current.position.copy(target.current.position).add(night?new THREE.Vector3(-30,80,15):new THREE.Vector3(-55,34,24));
   sun.current.color.set(night?"#88aaff":"#ffd1a0");sun.current.intensity=night?.45:2.5;
  }
  if(fill.current)fill.current.intensity=night?.22:.55;
 });
 return <>
  <color attach="background" args={["#e9b995"]}/><fog attach="fog" args={["#e9b995",650,2300]}/>
  <primitive object={target.current}/><Sky/>
  <Suspense fallback={null}><Environment files="/rustport/hdri/industrial_sunset_02-environment.hdr" environmentIntensity={.65}/></Suspense>
  <directionalLight ref={sun} castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-65}
   shadow-camera-right={65} shadow-camera-top={65} shadow-camera-bottom={-65}
   shadow-camera-near={1} shadow-camera-far={220} shadow-normalBias={.035}/>
  <hemisphereLight ref={fill} args={["#ffdfbd","#667d97",.55]}/>
 </>;
}
