"use client";
import { RigidBody } from "@react-three/rapier";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
export function Cargo(){
 const wood=useTexture("/rustport/textures/brick_pavement_02-color.jpg");
 return <>
  {Array.from({length:6},(_,i)=><RigidBody key={i} position={[268+(i%3)*1.2,2.6+Math.floor(i/3)*1.05,31]} colliders="cuboid" mass={25} friction={.8}>
   <mesh castShadow receiveShadow><boxGeometry args={[1,1,1]}/><meshStandardMaterial color="#ad855c" map={wood} roughness={.88}/></mesh>
   {[-.43,.43].map(x=><mesh key={x} position={[x,0,.51]}><boxGeometry args={[.08,1,.04]}/><meshStandardMaterial color="#866541"/></mesh>)}
  </RigidBody>)}
  {Array.from({length:4},(_,i)=><RigidBody key={i} position={[274+i*.85,2.6,30]} colliders="hull" mass={18}>
   <mesh castShadow><cylinderGeometry args={[.34,.34,1,16]}/><meshStandardMaterial color="#497382" metalness={.5} roughness={.5}/></mesh>
   {[-.3,.3].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.34,.025,6,16]}/><meshStandardMaterial color="#77848c" metalness={.7}/></mesh>)}
  </RigidBody>)}
 </>;
}
