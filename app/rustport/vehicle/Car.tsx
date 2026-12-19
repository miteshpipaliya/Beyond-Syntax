"use client";
import { useBeforePhysicsStep, useRapier, RigidBody, CuboidCollider, type RapierRigidBody } from "@react-three/rapier";
import { RoundedBox } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { roads } from "../data/cityLayout";
import { rustportStore } from "../state/store";

const wheels=[[-.82,.0,1.2],[.82,.0,1.2],[-.82,.0,-1.2],[.82,.0,-1.2]] as const;
export function Car({start}:{start:[number,number,number]}){
 const spawn=useRef<[number,number,number]>((()=>{
  let best=Infinity,point:[number,number,number]=[12,3,12];
  for(const r of roads){const horizontal=r.w>=r.d;const x=horizontal?Math.max(r.x+6,Math.min(r.x+r.w-6,start[0]+7)):r.x+r.w/2;const z=horizontal?r.z+r.d/2:Math.max(r.z+6,Math.min(r.z+r.d-6,start[2]+7));const d=Math.hypot(x-start[0],z-start[2]);if(d>=4&&d<best){best=d;point=[x,2.9,z];}}return point;
 })());
 const {world}=useRapier(),body=useRef<RapierRigidBody>(null);
 const controller=useRef<ReturnType<typeof world.createVehicleController>|null>(null);
 const keys=useRef(new Set<string>()),steer=useRef(0),wheelMeshes=useRef<(THREE.Group|null)[]>([]);
 const brake=useRef<THREE.MeshStandardMaterial>(null);
 useEffect(()=>{
  if(!body.current)return;
  const c=world.createVehicleController(body.current);c.indexUpAxis=1;c.setIndexForwardAxis=2;
  wheels.forEach(([x,y,z],i)=>{
   c.addWheel({x,y,z},{x:0,y:-1,z:0},{x:-1,y:0,z:0},.3,.34);
   c.setWheelMaxSuspensionTravel(i,.3);c.setWheelSuspensionStiffness(i,8);
   c.setWheelSuspensionCompression(i,2);c.setWheelSuspensionRelaxation(i,2.5);
   c.setWheelFrictionSlip(i,2);c.setWheelMaxSuspensionForce(i,3000);
  });controller.current=c;
  return ()=>{world.removeVehicleController(c);controller.current=null;};
 },[world]);
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.closest("input,textarea,select,[role=dialog],.cm-editor"))return;keys.current.add(e.code);};
  const up=(e:KeyboardEvent)=>keys.current.delete(e.code),clear=()=>keys.current.clear();
  addEventListener("keydown",down);addEventListener("keyup",up);addEventListener("blur",clear);
  return ()=>{removeEventListener("keydown",down);removeEventListener("keyup",up);removeEventListener("blur",clear);};
 },[]);
 useBeforePhysicsStep(()=>{
  const b=body.current,c=controller.current;if(!b||!c)return;
  const driving=rustportStore.getState().mode==="vehicle",k=keys.current;
  const forward=driving?Number(k.has("KeyW")||k.has("ArrowUp"))-Number(k.has("KeyS")||k.has("ArrowDown")):0;
  const side=driving?Number(k.has("KeyD")||k.has("ArrowRight"))-Number(k.has("KeyA")||k.has("ArrowLeft")):0;
  const speed=Math.abs(c.currentVehicleSpeed());
  const target=side*.5/(1+speed*.055);steer.current+=Math.max(-.04,Math.min(.04,target-steer.current));
  for(let i=0;i<4;i++){
   c.setWheelSteering(i,i<2?steer.current:0);
   c.setWheelEngineForce(i,i>=2?(speed<18||Math.sign(forward)!==Math.sign(c.currentVehicleSpeed())?forward:0)*450:0);
   c.setWheelBrake(i,driving?(k.has("Space")&&i>=2?35:0):8);
  }
  if(driving&&k.has("KeyR")){
   const p=b.translation(),q=b.rotation(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion(q.x,q.y,q.z,q.w),"YXZ");
   b.setTranslation({x:p.x,y:p.y+1.2,z:p.z},true);
   b.setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,e.y,0)),true);
   b.setLinvel({x:0,y:0,z:0},true);b.setAngvel({x:0,y:0,z:0},true);
  }
  c.updateVehicle(1/60);
  const lin=b.linvel(),horizontal=Math.hypot(lin.x,lin.z),scale=horizontal>20?20/horizontal:1;
  b.setLinvel({x:lin.x*scale,y:Math.max(-8,Math.min(3,lin.y)),z:lin.z*scale},true);
  const ang=b.angvel();b.setAngvel({x:ang.x*.90,y:ang.y,z:ang.z*.90},true);
  const p=b.translation(),q=b.rotation(),state=rustportStore.getState();
  state.carPosition.set(p.x,p.y,p.z);state.carRotation.set(q.x,q.y,q.z,q.w);state.carSpeed=c.currentVehicleSpeed();
  if(brake.current)brake.current.emissiveIntensity=driving&&(k.has("KeyS")||k.has("Space"))?4:1;
 });
 useFrame(()=>{
  const c=controller.current;if(!c)return;
  wheelMeshes.current.forEach((w,i)=>{if(w){w.rotation.order="YXZ";w.rotation.y=c.wheelSteering(i)??0;w.rotation.x=c.wheelRotation(i)??0;}});
 });
 return <RigidBody ref={body} colliders={false} position={spawn.current} mass={950} linearDamping={.08} angularDamping={1.5}>
  <CuboidCollider args={[.76,.32,1.75]} position={[0,.12,0]} />
  <RoundedBox args={[1.85,.52,3.8]} radius={.16} position={[0,.22,0]} castShadow><meshStandardMaterial color="#d97628" metalness={.55} roughness={.28}/></RoundedBox>
  <RoundedBox args={[1.55,.65,1.9]} radius={.18} position={[0,.75,-.19]} castShadow><meshStandardMaterial color="#273b48" metalness={.65} roughness={.18}/></RoundedBox>
  <RoundedBox args={[1.5,.1,1.5]} radius={.05} position={[0,1.09,-.25]}><meshStandardMaterial color="#d97628" metalness={.55} roughness={.28}/></RoundedBox>
  {[-1,1].map(s=><group key={s}>
   <mesh position={[s*.59,.25,1.9]}><boxGeometry args={[.4,.17,.05]}/><meshStandardMaterial color="#fff4ce" emissive="#ffdd99" emissiveIntensity={2}/></mesh>
   <mesh position={[s*.59,.25,-1.9]}><boxGeometry args={[.4,.15,.05]}/><meshStandardMaterial ref={s===1?brake:undefined} color="#ed2e16" emissive="#db1808" emissiveIntensity={1}/></mesh>
  </group>)}
  {wheels.map(([x,y,z],i)=><group key={i} position={[x,y,z]} ref={m=>{wheelMeshes.current[i]=m;}}>
   <mesh rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.34,.34,.22,20]}/><meshStandardMaterial color="#202328" roughness={.95}/></mesh>
   <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.19,.19,.23,12]}/><meshStandardMaterial color="#b4bac0" metalness={.8} roughness={.3}/></mesh>
  </group>)}
 </RigidBody>;
}


