"use client";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Vehicle, Path, Vector3 as YVector, FollowPathBehavior } from "yuka";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { rustportStore } from "../state/store";

const carRoute=[[-120,-40],[280,-40],[280,80],[-120,80]];
const walkRoute=[[-112,-32],[-48,-32],[-48,4],[-112,4]];
function agent(route:number[][],offset:number,speed:number){
 const path=new Path();path.loop=true;
 route.forEach(([x,z],i)=>path.add(new YVector(x,0,z)));
 const v=new Vehicle();v.maxSpeed=speed;v.maxForce=35;v.position.set(route[0][0]+offset*(route[1][0]-route[0][0]),0,route[0][1]);
 v.steering.add(new FollowPathBehavior(path,speed>2?5:1.5));return v;
}
function Crowd(){
 const {gl}=useThree(),refs=useRef<(THREE.Group|null)[]>([]);
 const loader=useMemo(()=>new KTX2Loader().setTranscoderPath("/rustport/basis/").detectSupport(gl),[gl]);
 const asset=useLoader(GLTFLoader,"/rustport/models/player/player.glb",l=>{l.setMeshoptDecoder(MeshoptDecoder);l.setKTX2Loader(loader);});
 const people=useMemo(()=>Array.from({length:5},(_,i)=>{
  const model=clone(asset.scene),mixer=new THREE.AnimationMixer(model);
  const clip=asset.animations.find(c=>c.name==="Walk");if(clip)mixer.clipAction(clip).play();
  return {model,mixer,vehicle:agent(walkRoute,i/5,1.15)};
 }),[asset]);
 useFrame((_,dt)=>{
  const p=rustportStore.getState().player,step=Math.min(dt,.05);
  people.forEach((a,i)=>{
   const g=refs.current[i];if(!g)return;
   const near=Math.hypot(a.vehicle.position.x-p.x,a.vehicle.position.z-p.z);
   if(near>1.7)a.vehicle.update(step);
   g.visible=near<95;g.position.set(a.vehicle.position.x,2.16,a.vehicle.position.z);
   const v=a.vehicle.velocity;if(Math.hypot(v.x,v.z)>.01)g.rotation.y=Math.atan2(v.x,v.z);
   if(g.visible)a.mixer.update(step);
  });
 });
 return <>{people.map((a,i)=><group key={i} ref={g=>{refs.current[i]=g;}}><primitive object={a.model}/></group>)}</>;
}
function Traffic(){
 const refs=useRef<(THREE.Group|null)[]>([]);
 const cars=useMemo(()=>Array.from({length:4},(_,i)=>agent(carRoute,i/4,6+i*.5)),[]);
 useFrame((_,dt)=>{
  const p=rustportStore.getState().player;
  cars.forEach((v,i)=>{
   const g=refs.current[i];if(!g)return;
   if(Math.hypot(v.position.x-p.x,v.position.z-p.z)>5)v.update(Math.min(dt,.05));
   g.position.set(v.position.x,2.45,v.position.z);
   if(Math.hypot(v.velocity.x,v.velocity.z)>.01)g.rotation.y=Math.atan2(v.velocity.x,v.velocity.z);
  });
 });
 return <>{cars.map((_,i)=><group key={i} ref={g=>{refs.current[i]=g;}}>
  <RoundedBox args={[1.8,.52,3.7]} radius={.14} castShadow><meshStandardMaterial color={["#637d89","#a95b35","#b3a593","#485b71"][i]} metalness={.5} roughness={.3}/></RoundedBox>
  <RoundedBox args={[1.5,.62,1.85]} radius={.16} position={[0,.49,-.15]}><meshStandardMaterial color="#334c5b" metalness={.6} roughness={.2}/></RoundedBox>
  {[-.82,.82].flatMap(x=>[-1.15,1.15].map(z=><mesh key={x+":"+z} position={[x,-.2,z]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.32,.32,.2,12]}/><meshStandardMaterial color="#24272a"/></mesh>))}
 </group>)}</>;
}
function HarbourLife(){
 const boat=useRef<THREE.Group>(null),birds=useRef<THREE.Group>(null),steam=useRef<THREE.Group>(null);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  if(boat.current){boat.current.position.set(397+Math.sin(t*.035)*25,.22,-115+Math.cos(t*.035)*42);boat.current.rotation.y=Math.cos(t*.035)*.8;}
  if(birds.current){birds.current.position.set(510+Math.sin(t*.12)*35,22+Math.sin(t*.3)*2,-40+Math.cos(t*.12)*25);birds.current.rotation.y=t*.12;}
  if(steam.current)steam.current.children.forEach((o,i)=>{const f=(t*.075+i/8)%1;o.position.set(f*8, f*12, Math.sin(i*2+t*.5)*f*2);o.scale.setScalar(.3+f*2.2);});
 });
 return <>
  <group ref={boat}><mesh rotation={[Math.PI/2,0,0]}><capsuleGeometry args={[.8,5,4,12]}/><meshStandardMaterial color="#354e60"/></mesh>
   <mesh position={[0,.8,-1]}><boxGeometry args={[1.4,1.4,1.7]}/><meshStandardMaterial color="#e1cdb0"/></mesh></group>
  <group ref={birds}>{Array.from({length:5},(_,i)=><group key={i} position={[i*1.4,Math.sin(i)*.7,i*.8]}>
   {[-1,1].map(s=><mesh key={s} position={[s*.25,0,0]} rotation={[0,0,s*.35]}><boxGeometry args={[.55,.035,.13]}/><meshStandardMaterial color="#b5b6b2"/></mesh>)}
  </group>)}</group>
  <group ref={steam} position={[535,29,49]}>{Array.from({length:8},(_,i)=><mesh key={i}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#d6d0c4" transparent opacity={.13} depthWrite={false}/></mesh>)}</group>
 </>;
}
export function Life(){return <><Traffic/><Crowd/><HarbourLife/></>;}
