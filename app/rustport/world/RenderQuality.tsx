"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { rustportStore } from "../state/store";
export function RenderQuality(){
 const {gl}=useThree(),elapsed=useRef(0),frames=useRef(0);
 useEffect(()=>{
  const ctx=gl.getContext(),ext=ctx.getExtension("WEBGL_debug_renderer_info");
  const renderer=ext?String(ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL)):"";
  if(rustportStore.getState().autoQuality){
   const software=/swiftshader|llvmpipe|software|basic render/i.test(renderer);
   rustportStore.setState({quality:software?"low":navigator.hardwareConcurrency>=8?"high":"medium"});
  }
  const old=gl.info.autoReset;gl.info.autoReset=false;
  return ()=>{gl.info.autoReset=old;};
 },[gl]);
 useFrame(({setDpr,scene},dt)=>{
  elapsed.current+=dt;frames.current++;
  if(elapsed.current>=8){
   const fps=frames.current/elapsed.current,state=rustportStore.getState();
   if(state.autoQuality&&fps<27&&state.quality!=="low")rustportStore.setState({quality:state.quality==="high"?"medium":"low"});
   const q=rustportStore.getState().quality;
   setDpr(Math.min(window.devicePixelRatio,q==="high"?1.5:q==="medium"?1.25:1));
   const textures=new Set<THREE.Texture>();
   const collect=(m:THREE.Material)=>{for(const v of Object.values(m))if(v instanceof THREE.Texture)textures.add(v);};
   scene.traverse(o=>{if(o instanceof THREE.Mesh){if(Array.isArray(o.material))o.material.forEach(collect);else collect(o.material);}});
   let bytes=0;
   textures.forEach(t=>{
    const mips=t.mipmaps as {data?:ArrayBufferView}[];
    if(mips.length&&mips.every(m=>m.data))bytes+=mips.reduce((n,m)=>n+(m.data?.byteLength??0),0);
    else {const im=t.image as {width?:number;height?:number};bytes+=(im?.width??0)*(im?.height??0)*4*(t.generateMipmaps?4/3:1);}
   });
   const marker=document.querySelector<HTMLElement>(".rpMarker");
   if(marker){Object.assign(marker.dataset,{fps:fps.toFixed(1),drawCalls:String(gl.info.render.calls),triangles:String(gl.info.render.triangles),textureCount:String(textures.size),textureBytes:String(Math.round(bytes)),quality:q});}
   elapsed.current=0;frames.current=0;
  }
  gl.info.reset();
 },-100);
 useEffect(()=>rustportStore.subscribe((s,prev)=>{
  if(s.quality!==prev.quality){elapsed.current=0;frames.current=0;}
 }),[]);
 return null;
}
