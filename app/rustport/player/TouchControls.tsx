"use client";
import { useRef } from "react";
import { touchInput } from "./touchInput";
export function TouchControls(){
  const origin=useRef<{x:number;y:number}|null>(null);
  const reset=()=>{origin.current=null;touchInput.x=0;touchInput.z=0;};
  return <div className="rpTouch">
    <div className="rpStick" aria-label="Movement joystick"
      onPointerDown={e=>{e.stopPropagation();origin.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerMove={e=>{if(!origin.current)return;e.stopPropagation();const x=(e.clientX-origin.current.x)/40,z=(origin.current.y-e.clientY)/40,n=Math.max(1,Math.hypot(x,z));touchInput.x=x/n;touchInput.z=z/n;}}
      onPointerUp={reset} onPointerCancel={reset}>Move</div>
    <button onPointerDown={e=>{e.stopPropagation();touchInput.jump=true;}}>Jump</button>
    <button onPointerDown={e=>{e.stopPropagation();touchInput.sprint=true;}} onPointerUp={()=>{touchInput.sprint=false;}} onPointerCancel={()=>{touchInput.sprint=false;}}>Run</button>
  </div>;
}
