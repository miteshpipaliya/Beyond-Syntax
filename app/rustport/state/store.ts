import { createStore } from "zustand/vanilla";
import * as THREE from "three";
export const rustportStore=createStore(()=>({
  player:new THREE.Vector3(),
  initialized:false,
  heading:0,
  speed:0,
  grounded:false,
  mode:"foot" as "foot"|"vehicle",
  quality:"medium" as "low"|"medium"|"high",
}));
