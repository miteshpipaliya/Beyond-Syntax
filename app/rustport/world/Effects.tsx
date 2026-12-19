"use client";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useState } from "react";
import { rustportStore } from "../state/store";
export function Effects() {
  const [enabled,E]=useState(false);
  useEffect(()=>{
    const update=()=>E(rustportStore.getState().quality!=="low"&&!matchMedia("(prefers-reduced-motion: reduce)").matches);
    update();return rustportStore.subscribe(update);
  },[]);
  return enabled?<EffectComposer multisampling={0}>
    <N8AO quality="low" halfRes aoRadius={1.5} intensity={1} />
    <SMAA /><Bloom luminanceThreshold={1.3} intensity={.18} mipmapBlur />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} /><Vignette offset={.3} darkness={.2} />
  </EffectComposer>:null;
}
