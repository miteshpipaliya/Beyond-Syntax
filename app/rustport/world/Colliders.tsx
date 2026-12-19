"use client";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { banks, bridge, buildings, hall } from "../data/cityLayout";
export function Colliders() {
  const solids=[
    ...banks.map(b=>({p:[b.x+b.w/2,.95,b.z+b.d/2],s:[b.w/2,1,b.d/2]})),
    {p:[bridge.x+bridge.w/2,1.5,12],s:[bridge.w/2,.5,bridge.d/2]},
    ...buildings.map(b=>({p:[b.x+b.w/2,2+b.height/2,b.z+b.d/2],s:[b.w/2,b.height/2,b.d/2]})),
    {p:[hall.x+hall.w/2,14,hall.z+hall.d/2],s:[hall.w/2,12,hall.d/2]},
    ...[-10,34].map(z=>({p:[286,13,z],s:[1.2,11,1.2]})),
    ...[6,18].map(z=>({p:[400,2.55,z],s:[75,.55,.25]})),
  ];
  return <RigidBody type="fixed" colliders={false}>
    {solids.map((b,i)=><CuboidCollider key={i} position={b.p as [number,number,number]} args={b.s as [number,number,number]} />)}
  </RigidBody>;
}
