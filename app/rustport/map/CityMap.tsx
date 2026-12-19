"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, MapControls } from "@react-three/drei";
import { Suspense, useEffect, useRef, type RefObject } from "react";
import type { MapControls as MapControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { City } from "../world/City";
import { stops } from "../routeData";
import { sample, tangent } from "../geometry";
import { rustportStore } from "../state/store";

type Props = { position: RefObject<number>; selected: number; current: number; choose: (i:number)=>void };
function Pins({selected,current,choose}:Omit<Props,"position">) {
  return <>{stops.map((s,i)=><group key={s.id} position={[s.anchor[0],5,s.anchor[2]]}>
    <mesh onClick={e=>{e.stopPropagation();choose(i);}}>
      <octahedronGeometry args={[selected===i?3:2,0]} />
      <meshStandardMaterial color={selected===i?"#ff8c23":i<current?"#b6ee16":"#aab8c3"} emissive={selected===i?"#7c2600":"#18232b"} />
    </mesh>
    {(selected===i || i===current) && <Html center position={[0,6,0]} zIndexRange={[3,1]}>
      <button className="rpMapPin" onClick={()=>choose(i)}>{s.title}</button>
    </Html>}
  </group>)}</>;
}
function View({position,selected,radar,fit,zoom}:{position:RefObject<number>;selected:number;radar:boolean;fit:number;zoom:number}) {
  const controls=useRef<MapControlsImpl>(null);
  const {size}=useThree();
  const goal=useRef<THREE.Vector3|null>(null);
  const previous=useRef(selected);
  useEffect(()=>{
    if(radar)return;
    if(previous.current===selected){goal.current=new THREE.Vector3(470,0,-60);return;}
    previous.current=selected;goal.current=new THREE.Vector3(...stops[selected].anchor);
  },[selected,radar]);
  useEffect(()=>{if(fit>0)goal.current=new THREE.Vector3(470,0,-60);},[fit]);
  const oldZoom=useRef(zoom);
  useEffect(()=>{if(oldZoom.current!==zoom && controls.current){const cam=controls.current.object as THREE.OrthographicCamera;cam.zoom=THREE.MathUtils.clamp(cam.zoom*Math.pow(1.5,zoom-oldZoom.current),.15,8);cam.updateProjectionMatrix();oldZoom.current=zoom;}},[zoom]);
  useFrame(({camera})=>{
    if(radar) {
      const state=rustportStore.getState(),fallback=sample(position.current),t=tangent(position.current);
      const p=state.initialized?state.player:new THREE.Vector3(...fallback);
      const yaw=state.initialized?state.heading:Math.atan2(t[0],t[2]);
      camera.position.set(p.x,150,p.z);
      camera.up.set(Math.sin(yaw),0,Math.cos(yaw));
      camera.lookAt(p.x,0,p.z);
    } else if(controls.current && goal.current) {
      const c=controls.current, delta=goal.current.clone().sub(c.target).multiplyScalar(.18);
      c.target.add(delta);camera.position.add(delta);
      const ortho=camera as THREE.OrthographicCamera;
      const desired=goal.current.x===470 ? Math.min(size.width/1450,size.height/850) : 2.5;
      ortho.zoom=THREE.MathUtils.lerp(ortho.zoom,desired,.12);
      ortho.updateProjectionMatrix();
      if(delta.length()<.02 && Math.abs(ortho.zoom-desired)<.01) goal.current=null;
      c.update();
    }
  });
  return !radar ? <MapControls ref={controls} makeDefault
    maxPolarAngle={Math.PI/2.05} minZoom={.15} maxZoom={8} enableDamping /> : null;
}
function PlayerPin({position}:{position:RefObject<number>}) {
  const ref=useRef<THREE.Group>(null);
  useFrame(()=>{
    if(!ref.current)return;
    const state=rustportStore.getState(),p=sample(position.current),t=tangent(position.current);
    ref.current.position.set(state.initialized?state.player.x:p[0],4,state.initialized?state.player.z:p[2]);
    ref.current.rotation.y=state.initialized?state.heading:Math.atan2(t[0],t[2]);
  });
  return <group ref={ref}><mesh rotation={[Math.PI/2,0,0]}>
    <coneGeometry args={[1.8,4,3]} /><meshBasicMaterial color="white" />
  </mesh></group>;
}
export function CityMap(props:Props & {radar?:boolean; fit?:number; zoom?:number}) {
  const {position,selected,current,choose,radar=false,fit=0,zoom=0}=props;
  return <Canvas orthographic camera={{zoom:radar?2.5:.5,near:.1,far:3000,position:[-140,210,170]}}
    dpr={1} gl={{antialias:true}} style={{width:"100%",height:"100%"}}>
    <color attach="background" args={["#287a8c"]} />
    <ambientLight intensity={1.8} />
    <directionalLight position={[100,250,90]} intensity={2} />
    <Suspense fallback={null}>
      <City map />
      {!radar && <Pins selected={selected} current={current} choose={choose} />}
      <PlayerPin position={position} />
    </Suspense>
    <View position={position} selected={selected} radar={radar} fit={fit} zoom={zoom} />
  </Canvas>;
}


