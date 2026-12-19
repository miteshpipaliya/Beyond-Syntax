"use client";
import { useState, type RefObject } from "react";
import { CityMap } from "./map/CityMap";
export function RouteMap({current,selected,choose,position}:{
 current:number;selected:number;choose:(i:number)=>void;position:RefObject<number>
}){
 const [fit,F]=useState(0),[zoom,Z]=useState(0);
 return <div className="rpMapArea">
  <CityMap position={position} selected={selected} current={current} choose={choose} fit={fit} zoom={zoom}/>
  <div className="rpMapTools">
   <button onClick={()=>Z(v=>v+1)} aria-label="+">+</button>
   <button onClick={()=>Z(v=>v-1)} aria-label="−">−</button>
   <button onClick={()=>F(v=>v+1)}>Fit route</button>
  </div>
 </div>;
}
