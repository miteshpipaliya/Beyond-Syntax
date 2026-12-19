"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense } from "react";
import { City } from "../rustport/world/City";
import { Lighting } from "../rustport/world/Lighting";

const views:Record<string,{eye:[number,number,number];target:[number,number,number]}>={
  hall:{eye:[474,5,-15],target:[517,13,40]},
  intake:{eye:[-30,6,25],target:[70,9,12]},
  bridge:{eye:[345,6,12],target:[470,9,12]},
  gantry:{eye:[245,7,26],target:[300,12,12]},
  aerial:{eye:[400,750,500],target:[470,0,-60]},
};
export function CityPreview({view}:{view:string}) {
  const v=views[view]??views.hall;
  return <div style={{position:"fixed",inset:0,background:"#202830"}}>
    <Canvas shadows dpr={1} camera={{position:v.eye,fov:60,near:.2,far:3000}}>
      <Lighting />
      <Suspense fallback={null}><City /></Suspense>
      <OrbitControls target={v.target} maxDistance={1800} />
    </Canvas>
    <nav style={{position:"absolute",top:12,left:12,display:"flex",gap:8}}>
      {Object.keys(views).map(k=><a key={k} href={"?view="+k} style={{background:"#1b2229",color:"white",padding:8,borderRadius:8}}>{k}</a>)}
    </nav>
  </div>;
}
