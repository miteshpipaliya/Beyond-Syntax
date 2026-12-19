"use client";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { buildings } from "../data/cityLayout";
import { sample } from "../geometry";

const urls=Array.from({length:6},(_,i)=>`/rustport/models/buildings/building-${i}.glb`);
export function BuildingKit({position,wall,steel}:{position?:RefObject<number>;wall:THREE.Material[];steel:THREE.Material}) {
  const models=useGLTF(urls);
  const refs=useRef<(THREE.InstancedMesh|null)[]>([]);
  const last=useRef(1);
  const kit=useMemo(()=>{
    const glass=new THREE.MeshStandardMaterial({color:"#526e7c",metalness:.55,roughness:.22});
    const lit=new THREE.MeshStandardMaterial({color:"#e7ac64",emissive:"#ff9b3c",emissiveIntensity:1.2,roughness:.3});
    const result:{style:number;geometry:THREE.BufferGeometry;material:THREE.Material}[]=[];
    models.forEach((model,style)=>{
      model.scene.updateMatrixWorld(true);
      model.scene.traverse(o=>{
        if(!(o instanceof THREE.Mesh))return;
        const g=o.geometry.clone().applyMatrix4(o.matrixWorld);
        const name=o.name.split(".")[0];
        const material=name==="Wall"?wall[style%wall.length]:name==="Glass"?glass:name==="Lit"?lit:steel;
        result.push({style,geometry:g,material});
      });
    });
    return result;
  },[models,wall,steel]);
  const farMaterial=useMemo(()=>{
    const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
    const c=canvas.getContext("2d")!;
    c.fillStyle="#675f58";c.fillRect(0,0,256,256);
    for(let y=12;y<256;y+=62)for(let x=10;x<256;x+=42){
      c.fillStyle="#a19482";c.fillRect(x,y,31,43);
      c.fillStyle=(x+y)%3===0?"#c88c50":"#344d5c";c.fillRect(x+3,y+3,25,36);
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({map,roughness:.85});
  },[]);
  const far=useRef<(THREE.InstancedMesh|null)[]>([]);
  useFrame(({camera},dt)=>{
    last.current+=dt;
    if(last.current<.5)return;
    last.current=0;
    const p=position?sample(position.current):[camera.position.x,0,camera.position.z];
    const obj=new THREE.Object3D();
    const nearCount=Array(6).fill(0) as number[],farCount=Array(6).fill(0) as number[];
    for(const b of buildings) {
      const x=b.x+b.w/2,z=b.z+b.d/2,near=Math.hypot(x-p[0],z-p[2])<180;
      obj.rotation.set(0,0,0);
      if(near) {
        obj.position.set(x,2,z);obj.scale.set(b.w/20,b.height/16,b.d/24);
        const index=nearCount[b.style]++;
        obj.updateMatrix();
        kit.forEach((k,i)=>{if(k.style===b.style)refs.current[i]?.setMatrixAt(index,obj.matrix);});
      } else {
        obj.position.set(x,2+b.height/2,z);obj.scale.set(b.w,b.height,b.d);
        obj.updateMatrix();far.current[b.style]?.setMatrixAt(farCount[b.style]++,obj.matrix);
      }
    }
    kit.forEach((k,i)=>{const m=refs.current[i];if(m){m.count=nearCount[k.style];m.instanceMatrix.needsUpdate=true;}});
    far.current.forEach((m,i)=>{if(m){m.count=farCount[i];m.instanceMatrix.needsUpdate=true;}});
  });
  return <>
    {kit.map((k,i)=><instancedMesh key={i} ref={m=>{refs.current[i]=m;}} args={[k.geometry,k.material,buildings.length]}
      frustumCulled={false} castShadow receiveShadow />)}
    {Array.from({length:6},(_,i)=><instancedMesh key={i} ref={m=>{far.current[i]=m;}}
      args={[undefined,farMaterial,buildings.length]} frustumCulled={false} receiveShadow><boxGeometry /></instancedMesh>)}
  </>;
}
