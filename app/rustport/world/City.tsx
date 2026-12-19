"use client";
import { Props } from "./Props";
import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { banks, bridge, buildings, hall, roads, surfaceCells, type Rect } from "../data/cityLayout";
import { TurbineCorner } from "./TurbineCorner";
import { BuildingKit } from "./BuildingKit";
import { Water } from "./Water";

type Item = { p: [number,number,number]; s: [number,number,number]; color?: string; q?: THREE.Quaternion };
function Batch({ items, material }: {items: Item[]; material: THREE.Material}) {
  const ref=useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(()=>{
    if(!ref.current) return;
    const o=new THREE.Object3D();
    items.forEach((v,i)=>{
      o.position.set(...v.p);o.scale.set(...v.s);
      o.quaternion.copy(v.q??new THREE.Quaternion());o.updateMatrix();
      ref.current!.setMatrixAt(i,o.matrix);
      if(v.color) ref.current!.setColorAt(i,new THREE.Color(v.color));
    });
    ref.current.instanceMatrix.needsUpdate=true;
    if(ref.current.instanceColor) ref.current.instanceColor.needsUpdate=true;
    ref.current.computeBoundingSphere();
  },[items]);
  return <instancedMesh ref={ref} args={[undefined,material,items.length]} castShadow receiveShadow>
    <boxGeometry args={[1,1,1]} />
  </instancedMesh>;
}
function beam(items:Item[],a:Item["p"],b:Item["p"],r:number,color?:string) {
  const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  items.push({p:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],
    s:[r,v.length(),r],q:new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()),color});
}
function surfaceGeometry(kind:"road"|"pavement"|"land",y:number) {
  const p:number[]=[],uv:number[]=[],idx:number[]=[];
  for(const c of surfaceCells().filter(c=>c.kind===kind)) {
    const i=p.length/3;
    p.push(c.x,y,c.z,c.x,y,c.z+c.d,c.x+c.w,y,c.z,c.x+c.w,y,c.z+c.d);
    uv.push(c.x/4,c.z/4,c.x/4,(c.z+c.d)/4,(c.x+c.w)/4,c.z/4,(c.x+c.w)/4,(c.z+c.d)/4);
    idx.push(i,i+1,i+2,i+1,i+3,i+2);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
  g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
}
export function City({ map = false, position }: { map?: boolean; position?:RefObject<number> }) {
  const ids=["asphalt_04","brick_pavement_02","brushed_concrete_03","brick_wall_08","box_profile_metal_sheet","blue_metal_plate"];
  const textures=useTexture(ids.flatMap(id=>["color","normal","roughness","ao"].map(k=>`/rustport/textures/${id}-${k}.jpg`)));
  const mats=useMemo(()=>ids.map((_,i)=>{
    if(map) return new THREE.MeshStandardMaterial({color:["#7c8790","#68727a","#47545a","#657079","#56626a","#667885"][i],roughness:1});
    const [color,normalMap,roughnessMap,aoMap]=textures.slice(i*4,i*4+4).map(t=>{
      const v=t.clone();v.wrapS=v.wrapT=THREE.RepeatWrapping;v.needsUpdate=true;return v;
    });
    color.colorSpace=THREE.SRGBColorSpace;
    if(i>=3) for(const t of [color,normalMap,roughnessMap,aoMap]) t.repeat.set(3,3);
    return new THREE.MeshStandardMaterial({map:color,normalMap,roughnessMap,aoMap,roughness:.9,
      color:i===0?"#777777":"white"});
  }),[textures,map]);
  const ground=useMemo(()=>["road","pavement","land"].map((k,i)=>surfaceGeometry(k as "road"|"pavement"|"land",[2,2.15,1.95][i])),[]);
  const plan=useMemo(()=>{
    const walls:Item[][]=[[],[],[]], roofs:Item[]=[],frames:Item[]=[],glass:Item[]=[],details:Item[]=[],steel:Item[]=[],orange:Item[]=[],marks:Item[]=[];
    for(const b of buildings) {
      const x=b.x+b.w/2,z=b.z+b.d/2,y=2,h=b.height;
      walls[b.style%3].push({p:[x,y+h/2,z],s:[b.w,h,b.d],color:["#e4a183","#a7b7be","#d5c8ad","#b6b8c4","#e1ae91","#b1c4cc"][b.style]});
      roofs.push({p:[x,y+h+.22,z],s:[b.w+.6,.44,b.d+.6]});
      if(map) continue;
      details.push({p:[x,y+h+.8,z],s:[b.w*.34,1.1,b.d*.27]});
      for(let floor=0;floor<Math.floor(h/3.1);floor++) {
        const wy=y+1.65+floor*3.1;
        for(let wx=b.x+1.8;wx<b.x+b.w-1;wx+=3.1) for(const side of [-1,1]){
          const wz=z+side*(b.d/2+.035);
          frames.push({p:[wx,wy,wz],s:[1.7,1.9,.12]});
          glass.push({p:[wx,wy,wz+side*.075],s:[1.42,1.6,.035],color:(b.seed+floor*7+Math.round(wx))%5===0?"#ffbc69":"#607b88"});
        }
      }
    }
    // Bridge truss and piers share the bridge bounds used by the road graph.
    roofs.push({p:[bridge.x+bridge.w/2,1.55,12],s:[bridge.w,.8,bridge.d]});
    for(const z of [6,18]) {
      beam(steel,[325,2,z],[475,2,z],.5);
      for(let x=325;x<475;x+=15){
        const top=(v:number)=>10+3*Math.sin((v-325)/150*Math.PI);
        beam(steel,[x,2,z],[x,top(x),z],.45);
        beam(steel,[x,top(x),z],[x+15,top(x+15),z],.55);
        beam(steel,[x,2,z],[x+15,top(x+15),z],.35);
        if(z===6) beam(steel,[x,top(x),6],[x,top(x),18],.4);
      }
    }
    for(const x of [328,375,425,472]) roofs.push({p:[x,0,12],s:[3,4,15]});
    for(const z of [-10,34]) {
      beam(orange,[286,2,z],[286,24,z],2.2);
      beam(orange,[286,17,z],[286,24,z+(z<0?8:-8)],1);
    }
    beam(orange,[286,24,-14],[286,24,38],3);
    beam(steel,[286,23,12],[286,15,12],.25);
    walls[0].push({p:[286,12,12],s:[4,5,6],color:"#cf7650"});
    if(!map) for(const r of roads) {
      if(r.w>r.d) for(let x=r.x+3;x<r.x+r.w-3;x+=8) {
        const z=r.z+r.d/2;
        if(!roads.some(o=>o!==r&&o.w<o.d&&x>o.x-2&&x<o.x+o.w+2&&z>o.z&&z<o.z+o.d))
          marks.push({p:[x,2.018,z],s:[3,.025,.13]});
      } else for(let z=r.z+3;z<r.z+r.d-3;z+=8){
        const x=r.x+r.w/2;
        if(!roads.some(o=>o!==r&&o.w>o.d&&z>o.z-2&&z<o.z+o.d+2&&x>o.x&&x<o.x+o.w))
          marks.push({p:[x,2.018,z],s:[.13,.025,3]});
      }
    }
    return {walls,roofs,frames,glass,details,steel,orange,marks};
  },[map]);
  const extras=useMemo(()=>({
    frame:new THREE.MeshStandardMaterial({color:"#554b40",metalness:.5,roughness:.5}),
    glass:new THREE.MeshStandardMaterial({color:"white",emissive:"#563416",emissiveIntensity:.35,metalness:.4,roughness:.25}),
    steel:new THREE.MeshStandardMaterial({color:"#647785",metalness:.65,roughness:.4,map:map?null:mats[5].map}),
    orange:new THREE.MeshStandardMaterial({color:"#ff7726",metalness:.45,roughness:.5,map:map?null:mats[4].map}),
    mark:new THREE.MeshStandardMaterial({color:"#d9d1b7",roughness:.8}),
  }),[map,mats]);
  return <>
    {map ? <mesh rotation={[-Math.PI/2,0,0]} position={[470,0,-60]} receiveShadow>
      <planeGeometry args={[4200,2800]} />
      <meshStandardMaterial color={map?"#287a8c":"#267787"} metalness={map?0:.35} roughness={.3} />
    </mesh> : <Water />}
    {ground.map((g,i)=><mesh key={i} geometry={g} material={mats[i]} receiveShadow />)}
    {map ? <>
      {plan.walls.map((items,i)=><Batch key={i} items={items} material={mats[i+3]} />)}
      <Batch items={plan.roofs} material={mats[4]} />
    </> : <>
      <Props />
      <BuildingKit position={position} wall={[mats[3],mats[2],mats[2],mats[5],mats[3],mats[2]]} steel={mats[4]} />
      <Batch items={plan.marks} material={extras.mark} />
    </>}
    <Batch items={plan.steel} material={extras.steel} /><Batch items={plan.orange} material={extras.orange} />
    {map ? <mesh position={[hall.x+hall.w/2,14,hall.z+hall.d/2]} material={mats[3]}><boxGeometry args={[hall.w,24,hall.d]} /></mesh> :
      <TurbineCorner landmarkOnly />}
  </>;
}

