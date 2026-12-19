"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { roads, buildings } from "../data/cityLayout";

type Part={p:[number,number,number];s:[number,number,number];c:string};
function Instances({parts,round=false,glow=false}:{parts:Part[];round?:boolean;glow?:boolean}){
 const ref=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{
  if(!ref.current)return;
  const o=new THREE.Object3D();
  parts.forEach((p,i)=>{o.position.set(...p.p);o.scale.set(...p.s);o.updateMatrix();ref.current!.setMatrixAt(i,o.matrix);ref.current!.setColorAt(i,new THREE.Color(p.c));});
  ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere();
 },[parts]);
 return <instancedMesh ref={ref} args={[undefined,undefined,parts.length]} castShadow={!glow} receiveShadow>
  {round?<cylinderGeometry args={[.5,.5,1,8]}/>:<boxGeometry args={[1,1,1]}/>}
  <meshStandardMaterial color="white" metalness={glow?0:.35} roughness={.68} emissive={glow?"#ffb853":"#000000"} emissiveIntensity={glow?2:0}/>
 </instancedMesh>;
}
export function Props(){
 const plan=useMemo(()=>{
  const boxes:Part[]=[],rounds:Part[]=[],lights:Part[]=[];
  const put=(a:Part[],p:Part["p"],s:Part["s"],c:string)=>a.push({p,s,c});
  for(const r of roads){
   const horizontal=r.w>r.d, len=horizontal?r.w:r.d;
   for(let t=12;t<len-8;t+=32){
    const x=horizontal?r.x+t:r.x-2.3,z=horizontal?r.z-2.3:r.z+t;
    if(buildings.some(b=>x>b.x-1&&x<b.x+b.w+1&&z>b.z-1&&z<b.z+b.d+1))continue;
    put(rounds,[x,4.8,z],[.16,5.3,.16],"#48535b");
    put(boxes,[x+.45,7.35,z],[1.1,.13,.14],"#48535b");
    put(lights,[x+.9,7.27,z],[.48,.11,.32],"#ffdd96");
    put(rounds,[x,2.3,z],[.38,.3,.38],"#50575c");
    put(rounds,[x+1.5,2.55,z],[.18,.8,.18],"#e2a129");
   }
  }
  for(const x of [320,480])for(let z=-230;z<150;z+=8){
   put(rounds,[x,2.4,z],[.32,.8,.32],"#d6a33e");
  }
  for(let x=560;x<850;x+=5){
   put(boxes,[x,2.03,-208],[.22,.13,3.5],"#746154");
   for(const z of [-209,-207])put(boxes,[x+2.5,2.16,z],[5,.14,.12],"#879098");
  }
  return {boxes,rounds,lights};
 },[]);
 return <><Instances parts={plan.boxes}/><Instances parts={plan.rounds} round/><Instances parts={plan.lights} glow/></>;
}
