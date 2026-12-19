"use client";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { Suspense, useEffect, useRef, type RefObject } from "react";
import { Lighting } from "./world/Lighting";
import { City } from "./world/City";
import { Cargo } from "./world/Cargo";
import { Colliders } from "./world/Colliders";
import { sample } from "./geometry";
import { Car } from "./vehicle/Car";
import { Player } from "./player/Player";
import { Life } from "./world/Life";
import { RenderQuality } from "./world/RenderQuality";
import { Effects } from "./world/Effects";
import { stops } from "./routeData";
import type { Phase } from "./phase";

export type Ride={finish?:boolean;from:number;to:number;full:boolean;elapsed:number;done:boolean};
export type SceneControl={
  ride:RefObject<Ride|null>;paused:RefObject<boolean>;position:RefObject<number>;
  onInteract:()=>void;onPhase:(p:Phase)=>void;onDone:()=>void;onReady:()=>void;
  marker:RefObject<HTMLDivElement|null>;target:RefObject<number>;look:RefObject<{x:number;y:number}>;
};
export default function World({control,onLost}:{control:SceneControl;onLost:()=>void}) {
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=host.current;
    el?.addEventListener("rustport-lost",onLost);
    return ()=>el?.removeEventListener("rustport-lost",onLost);
  },[onLost]);
  return <div ref={host} style={{width:"100%",height:"100%"}}>
    <Canvas dpr={[1,1.5]} camera={{fov:60,near:.1,far:3000}} shadows
      frameloop={control.paused.current?"never":"always"}
      onCreated={({gl})=>gl.domElement.addEventListener("webglcontextlost",e=>{
        e.preventDefault();gl.domElement.dispatchEvent(new CustomEvent("rustport-lost",{bubbles:true}));
      })}>
      <RenderQuality /><Lighting />
      <Suspense fallback={null}><City position={control.position} /><Life /></Suspense>
      {stops.map(s=><mesh key={s.id} rotation={[-Math.PI/2,0,0]} position={[s.anchor[0],2.08,s.anchor[2]]}>
        <ringGeometry args={[1.05,1.24,32]} /><meshBasicMaterial color="#ff8500" />
      </mesh>)}
      <Suspense fallback={null}>
        <Physics timeStep={1/60} interpolate paused={control.paused.current} gravity={[0,-9.81,0]}>
          <Colliders />
          <Cargo />
          <Car start={sample(control.position.current)} />
          <Player control={control} />
        </Physics>
      </Suspense>
      <Effects />
    </Canvas>
  </div>;
}






