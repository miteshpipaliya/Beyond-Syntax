"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Bloom, EffectComposer, SMAA, Vignette, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Suspense, useState } from "react";
import Link from "next/link";
import { Lighting } from "../rustport/world/Lighting";
import { TurbineCorner } from "../rustport/world/TurbineCorner";

export function CornerLab() {
  const [effects, setEffects] = useState(true);
  return <div style={{height:"100dvh",width:"100vw",background:"#14191d",position:"fixed",inset:0}}>
    <Canvas shadows dpr={[1,1.5]} camera={{position:[474,5,-15],fov:60,near:.2,far:1800}}>
      <Lighting />
      <Suspense fallback={null}><TurbineCorner /></Suspense>
      <OrbitControls target={[517,12,40]} maxDistance={160} minDistance={8} maxPolarAngle={Math.PI/2.02} />
      {effects && <EffectComposer multisampling={0}>
        <SMAA />
        <Bloom luminanceThreshold={1.3} intensity={0.2} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.3} darkness={0.25} />
      </EffectComposer>}
    </Canvas>
    <header style={{position:"absolute",top:16,left:16,right:16,display:"flex",alignItems:"center",gap:16,color:"white",pointerEvents:"none"}}>
      <div style={{background:"#151a20e8",padding:"12px 18px",borderRadius:10,pointerEvents:"auto"}}>
        <strong>Rustport · Turbine Hall</strong><br />
        <small>Phase 1 scene preview · Drag to orbit</small>
      </div>
      <button style={{pointerEvents:"auto",background:"#151a20",color:"white",padding:10,borderRadius:8}} onClick={()=>setEffects(v=>!v)}>{effects?"Effects on":"Effects off"}</button>
      <Link style={{pointerEvents:"auto",background:"#151a20",color:"white",padding:10,borderRadius:8}} href="/learn/rust">Rust lessons</Link>
    </header>
  </div>;
}
