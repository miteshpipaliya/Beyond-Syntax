"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { rustportStore } from "../state/store";
import * as THREE from "three";

export function Sky() {
  const mesh=useRef<THREE.Mesh>(null);
  const material=useMemo(()=>new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    uniforms:{night:{value:0},sun:{value:new THREE.Vector3(-.94,.27,.19).normalize()}},
    vertexShader:`
      varying vec3 direction;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        direction=world.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying vec3 direction;
      uniform vec3 sun; uniform float night;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      float fbm(vec2 p){
        float v=0.,a=.5;
        for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(17.3,9.2);a*=.5;}
        return v;
      }
      void main(){
        vec3 d=normalize(direction);
        float h=max(d.y,0.), s=max(dot(d,sun),0.);
        vec3 horizon=vec3(.88,.53,.32);
        vec3 col=mix(horizon,vec3(.15,.38,.72),smoothstep(0.,.48,h));
        col=mix(col,vec3(.065,.19,.42),smoothstep(.48,1.,h));
        col+=vec3(1.,.53,.23)*pow(s,24.)*.36;
        col+=vec3(1.,.79,.48)*smoothstep(.9992,.9998,s)*2.;
        if(d.y>0.015){
          vec2 p=d.xz/(d.y+.07)*2.3;
          float cloud=fbm(p+vec2(2.8,5.1));
          float mask=smoothstep(.47,.72,cloud)*smoothstep(.015,.12,h);
          vec3 cloudColor=mix(vec3(.65,.70,.77),vec3(1.,.70,.46),pow(s,5.));
          col=mix(col,cloudColor,mask*.83);
        }
        col=mix(col,col*vec3(.035,.055,.13),night);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }),[]);
  useFrame(({camera})=>{mesh.current?.position.copy(camera.position);material.uniforms.night.value=rustportStore.getState().night?1:0;});
  return <mesh ref={mesh} material={material} renderOrder={-1000} frustumCulled={false}>
    <sphereGeometry args={[1200,32,16]} />
  </mesh>;
}

