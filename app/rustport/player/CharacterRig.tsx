"use client";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export type Motion = "Idle"|"Walk"|"Jog"|"Sprint"|"JumpStart"|"JumpLoop"|"Land"|"Crouch"|"Drive"|"Ready"|"Finish";
export function CharacterRig({motion,onReady}:{motion:RefObject<Motion>;onReady:()=>void}) {
  const {gl}=useThree();
  const loader=useMemo(()=>new KTX2Loader().setTranscoderPath("/rustport/basis/").detectSupport(gl),[gl]);
  const asset=useLoader(GLTFLoader,"/rustport/models/player/player.glb",l=>{
    l.setMeshoptDecoder(MeshoptDecoder);l.setKTX2Loader(loader);
  });
  const model=useMemo(()=>clone(asset.scene),[asset.scene]);
  const mixer=useMemo(()=>new THREE.AnimationMixer(model),[model]);
  const actions=useMemo(()=>Object.fromEntries(asset.animations.map(c=>[c.name,mixer.clipAction(c)])),[asset.animations,mixer]);
  const active=useRef<Motion>("Idle");
  useEffect(()=>{
    actions.Idle?.play();onReady();
    model.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});
    return ()=>{mixer.stopAllAction();};
  },[actions,mixer,model,onReady]);
  useFrame((_,dt)=>{
    const next=motion.current;
    if(next!==active.current && actions[next]){
      const old=actions[active.current], action=actions[next];
      action.reset().setEffectiveWeight(1).play();
      old?.crossFadeTo(action,.2,false);
      active.current=next;
    }
    mixer.update(Math.min(dt,.05));
  });
  return <primitive object={model} />;
}

