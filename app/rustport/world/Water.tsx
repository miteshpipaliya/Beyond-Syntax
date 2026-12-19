"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

export function Water() {
  const normal=useMemo(()=>{
    const n=128,data=new Uint8Array(n*n*4);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const a=x/n*Math.PI*2,b=y/n*Math.PI*2,i=(y*n+x)*4;
      data[i]=128+Math.round(25*Math.cos(7*a+3*b)+12*Math.cos(17*a-11*b));
      data[i+1]=128+Math.round(25*Math.cos(5*b+2*a)+12*Math.cos(13*b+9*a));
      data[i+2]=245;data[i+3]=255;
    }
    const t=new THREE.DataTexture(data,n,n);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(100,70);
    t.generateMipmaps=true;t.minFilter=THREE.LinearMipMapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
    return t;
  },[]);
  useFrame(({clock})=>normal.offset.set(clock.elapsedTime*.006,clock.elapsedTime*.003));
  return <mesh rotation={[-Math.PI/2,0,0]} position={[470,0,-60]} receiveShadow>
    <planeGeometry args={[4200,2800]} />
    <meshPhysicalMaterial color="#237785" normalMap={normal} normalScale={[.12,.12]} metalness={.35} roughness={.28} />
  </mesh>;
}
