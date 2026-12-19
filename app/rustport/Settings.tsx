"use client";
import { useEffect, useState } from "react";
import { rustportStore } from "./state/store";
export function Settings(){
 const [auto,A]=useState(rustportStore.getState().autoQuality);
 const [quality,Q]=useState(rustportStore.getState().quality),[night,N]=useState(rustportStore.getState().night);
 useEffect(()=>rustportStore.subscribe(s=>{Q(s.quality);N(s.night);A(s.autoQuality);}),[]);
 return <details className="rpSettings">
  <summary>Harbor settings</summary>
  <div>
   <label><input type="checkbox" checked={auto} onChange={e=>rustportStore.setState({autoQuality:e.target.checked})}/> Automatic quality</label>
   <label>Quality <select value={quality} onChange={e=>rustportStore.setState({quality:e.target.value as typeof quality,autoQuality:false})}>
    <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
   </select></label>
   <label><input type="checkbox" checked={night} onChange={e=>rustportStore.setState({night:e.target.checked})}/> Night mode</label>
  </div>
 </details>;
}
export function ControlsHelp(){
 return <details className="rpHelp"><summary>Controls</summary>
  <div>WASD / arrows move · Shift run · Space jump · C crouch · E interact / enter car · M map · drag to look. In the car, Space brakes and R resets.</div>
 </details>;
}


