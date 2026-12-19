import { createStore } from "zustand/vanilla";
import * as THREE from "three";
export const rustportStore=createStore(()=>({
  player:new THREE.Vector3(),
  carPosition:new THREE.Vector3(12,3,12),
  carRotation:new THREE.Quaternion(),
  carSpeed:0,
  autoQuality:true,
  night:false,
  initialized:false,
  heading:0,
  speed:0,
  grounded:false,
  mode:"foot" as "foot"|"vehicle",
  quality:"medium" as "low"|"medium"|"high",
}));



