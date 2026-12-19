"use client";
import { CapsuleCollider, RigidBody, useBeforePhysicsStep, useRapier, type RapierRigidBody } from "@react-three/rapier";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { sample, tangent, samples, stationDistances } from "../geometry";
import { stops } from "../routeData";
import { findPath, type NavPoint } from "../data/navigation";
import { rustportStore } from "../state/store";
import { CharacterRig, type Motion } from "./CharacterRig";
import type { SceneControl } from "../World";
import type { Phase } from "../timeline";

import { touchInput } from "./touchInput";
export function Player({control}:{control:SceneControl}) {
  const {world,rapier}=useRapier();
  const body=useRef<RapierRigidBody>(null),model=useRef<THREE.Group>(null);
  const motion=useRef<Motion>("Idle"),keys=useRef(new Set<string>());
  const motor=useRef<ReturnType<typeof world.createCharacterController>|null>(null);
  const yaw=useRef<number|null>(null),heading=useRef(0),pitch=useRef(.12);
  const velocity=useRef(new THREE.Vector3()),vertical=useRef(0),grounded=useRef(false);
  const jumpBuffer=useRef(0),coyote=useRef(0),lastSafe=useRef(new THREE.Vector3());
  const lastRoute=useRef(control.position.current),lastPhase=useRef<Phase>("Idle");
  const auto=useRef<{ride:unknown;path:NavPoint[];index:number;arrived:number}|null>(null);
  const live=useRef(control);live.current=control;
  const jumpPressed=useRef(false);
  const cameraReady=useRef(false);
  const start=useRef(sample(control.position.current));
  useEffect(()=>{
    const c=world.createCharacterController(.02);
    c.enableAutostep(.4,.2,true);c.enableSnapToGround(.3);
    c.setMaxSlopeClimbAngle(50*Math.PI/180);c.setMinSlopeSlideAngle(35*Math.PI/180);
    c.setApplyImpulsesToDynamicBodies(true);c.setCharacterMass(75);motor.current=c;
    return ()=>{world.removeCharacterController(c);motor.current=null;};
  },[world]);
  useEffect(()=>{
    const down=(e:KeyboardEvent)=>{
      if((e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable],.cm-editor,[role=dialog]"))return;
      if(e.code==="KeyE"&&!e.repeat){
        const state=rustportStore.getState(),b=body.current;if(!b)return;
        if(state.mode==="vehicle"){
          const exit=new THREE.Vector3(2.3,0,0).applyQuaternion(state.carRotation).add(state.carPosition);
          b.setEnabled(true);b.setTranslation({x:exit.x,y:exit.y+.6,z:exit.z},true);
          vertical.current=0;velocity.current.set(0,0,0);
          state.mode="foot";return;
        }
        if(state.player.distanceTo(state.carPosition)<4.5 && !live.current.ride.current){
          state.mode="vehicle";b.setEnabled(false);return;
        }
        const p=state.player,a=stops[live.current.target.current].anchor;
        if(Math.hypot(p.x-a[0],p.z-a[2])<8)live.current.onInteract();return;
      }
      if(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","ShiftLeft","ShiftRight","KeyC"].includes(e.code)){
        e.preventDefault();keys.current.add(e.code);
        if(e.code==="Space"&&!e.repeat)jumpPressed.current=true;
      }
    };
    const up=(e:KeyboardEvent)=>keys.current.delete(e.code);
    const clear=()=>keys.current.clear();
    addEventListener("keydown",down);addEventListener("keyup",up);addEventListener("blur",clear);
    return ()=>{removeEventListener("keydown",down);removeEventListener("keyup",up);removeEventListener("blur",clear);};
  },[]);
  const initial=start.current;
  useBeforePhysicsStep(()=>{
    const c=live.current,b=body.current,mc=motor.current;
    if(!b||!mc)return;
    const dt=1/60,col=b.collider(0);
    let p=b.translation();
    if(yaw.current===null){
      const t=tangent(c.position.current);
      yaw.current=Math.atan2(t[0],t[2]);heading.current=yaw.current;
      lastSafe.current.set(p.x,p.y,p.z);
    }
    if(rustportStore.getState().mode==="vehicle")return;
    if(c.paused.current || document.hidden){b.setNextKinematicTranslation(p);return;}
    if(Math.abs(c.position.current-lastRoute.current)>1 && !c.ride.current){
      const dest=sample(c.position.current);
      b.setTranslation({x:dest[0],y:dest[1]+.895,z:dest[2]},true);
      lastRoute.current=c.position.current;vertical.current=0;velocity.current.set(0,0,0);
      const t=tangent(c.position.current);yaw.current=Math.atan2(t[0],t[2]);heading.current=yaw.current;
      return;
    }
    const v=velocity.current,ride=c.ride.current;
    let x=0,z=0,phase:Phase="Idle",sprint=false,crouch=false;
    if(ride && !ride.done){
      if(!auto.current || auto.current.ride!==ride){
        const dest=stops[c.target.current].anchor;
        auto.current={ride,path:findPath([p.x,p.z],[dest[0],dest[2]]),index:1,arrived:0};
      }
      const a=auto.current;
      ride.elapsed+=dt;
      if(ride.elapsed>1000 || (!ride.full && ride.elapsed>.5) || !a.path.length || ride.finish){
        const dest=ride.finish?sample(ride.to):stops[c.target.current].anchor;
        p={x:dest[0],y:dest[1]+.895,z:dest[2]};
        b.setTranslation(p,true);vertical.current=0;velocity.current.set(0,0,0);
        a.index=a.path.length;
      }
      while(a.index<a.path.length && Math.hypot(a.path[a.index][0]-p.x,a.path[a.index][1]-p.z)<.65)a.index++;
      if(a.index<a.path.length){
        const dest=a.path[a.index],dx=dest[0]-p.x,dz=dest[1]-p.z,len=Math.hypot(dx,dz);
        x=dx/len;z=dz/len;sprint=true;phase="Run";
      } else {
        a.arrived+=dt;phase=ride.finish?"Finish":a.arrived<.35?"RunStop":"Opening";
        if(a.arrived>.4){
          ride.done=true;
          c.position.current=stationDistances[c.target.current];lastRoute.current=c.position.current;
          if(!ride.finish)c.onDone();
          else phase="Complete";
        }
      }
    } else if(!ride) {
      auto.current=null;
      const k=keys.current;
      const forward=(k.has("KeyW")||k.has("ArrowUp")?1:0)-(k.has("KeyS")||k.has("ArrowDown")?1:0)+touchInput.z;
      const side=(k.has("KeyD")||k.has("ArrowRight")?1:0)-(k.has("KeyA")||k.has("ArrowLeft")?1:0)+touchInput.x;
      const pad=typeof navigator!=="undefined"?navigator.getGamepads?.()[0]:null;
      const f=forward+(Math.abs(pad?.axes[1]??0)>.15?-(pad?.axes[1]??0):0);
      const r=side+(Math.abs(pad?.axes[0]??0)>.15?(pad?.axes[0]??0):0);
      x=Math.sin(yaw.current)*f+Math.cos(yaw.current)*r;
      z=Math.cos(yaw.current)*f-Math.sin(yaw.current)*r;
      sprint=k.has("ShiftLeft")||k.has("ShiftRight")||touchInput.sprint;
      crouch=k.has("KeyC")||touchInput.crouch;
      if(jumpPressed.current||touchInput.jump){jumpBuffer.current=.12;jumpPressed.current=false;touchInput.jump=false;}
    }
    const len=Math.hypot(x,z);if(len>1){x/=len;z/=len;}
    const speed=crouch?.9:sprint?6.5:1.7;
    const desired=new THREE.Vector3(x*speed,0,z*speed);
    const diff=desired.clone().sub(v),limit=(len>0?25:30)*dt;
    if(diff.length()>limit)diff.setLength(limit);v.add(diff);
    coyote.current=grounded.current?.12:Math.max(0,coyote.current-dt);
    jumpBuffer.current=Math.max(0,jumpBuffer.current-dt);
    if(jumpBuffer.current>0 && coyote.current>0){
      vertical.current=4.6;jumpBuffer.current=0;coyote.current=0;grounded.current=false;
    } else vertical.current=Math.max(-30,vertical.current-14*dt);
    mc.computeColliderMovement(col,{x:v.x*dt,y:vertical.current*dt,z:v.z*dt},rapier.QueryFilterFlags.EXCLUDE_SENSORS);
    const move=mc.computedMovement();grounded.current=mc.computedGrounded();
    if(grounded.current && vertical.current<0)vertical.current=-.5;
    const next={x:p.x+move.x,y:p.y+move.y,z:p.z+move.z};
    if(next.y<-8){next.x=lastSafe.current.x;next.y=lastSafe.current.y;next.z=lastSafe.current.z;vertical.current=0;}
    if(grounded.current)lastSafe.current.set(next.x,next.y,next.z);
    b.setNextKinematicTranslation(next);
    const state=rustportStore.getState();
    state.player.set(next.x,next.y-.875,next.z);state.initialized=true;state.speed=Math.hypot(v.x,v.z);state.grounded=grounded.current;
    if(state.speed>.1){
      const target=Math.atan2(v.x,v.z);
      const angle=Math.atan2(Math.sin(target-heading.current),Math.cos(target-heading.current));
      heading.current+=Math.max(-4*Math.PI*dt,Math.min(4*Math.PI*dt,angle));
    }
    state.heading=heading.current;
    motion.current=!grounded.current?(vertical.current>0?"JumpStart":"JumpLoop"):
      crouch?"Crouch":phase==="Finish"?"Finish":state.speed>4.5?"Sprint":state.speed>2?"Jog":state.speed>.15?"Walk":"Idle";
    if(phase!==lastPhase.current){lastPhase.current=phase;c.onPhase(phase);}
    // Keep the legacy route coordinate useful for lesson handoffs and fast travel.
    if(!ride && Math.floor(performance.now()/1000)!==Math.floor((performance.now()-17)/1000)){
      let nearest=samples[0];
      for(const s of samples)if(Math.hypot(s.p[0]-next.x,s.p[2]-next.z)<Math.hypot(nearest.p[0]-next.x,nearest.p[2]-next.z))nearest=s;
      c.position.current=nearest.s;lastRoute.current=nearest.s;
    }
  });
  const {camera}=useThree();
  useFrame((_,delta)=>{
    const c=live.current,b=body.current;if(!b)return;
    const dt=Math.min(.05,delta),p=b.translation();
    const state=rustportStore.getState();
    if(c.marker.current){const d=c.marker.current.dataset;d.x=String(p.x);d.y=String(p.y);d.z=String(p.z);d.yaw=String(yaw.current??0);d.grounded=String(grounded.current);d.mode=state.mode;d.carSpeed=String(state.carSpeed);d.carX=String(state.carPosition.x);d.carZ=String(state.carPosition.z);}
    if(state.mode==="vehicle"){
      const forward=new THREE.Vector3(0,0,1).applyQuaternion(state.carRotation);
      const eye=state.carPosition.clone().addScaledVector(forward,-6);eye.y+=2.6;
      camera.position.lerp(eye,1-Math.exp(-8*dt));camera.lookAt(state.carPosition.clone().addScaledVector(forward,2));
      if(camera instanceof THREE.PerspectiveCamera){camera.fov=60+Math.min(12,Math.abs(state.carSpeed)*.6);camera.updateProjectionMatrix();}return;
    }
    if(camera instanceof THREE.PerspectiveCamera && camera.fov!==60){camera.fov=60;camera.updateProjectionMatrix();}
    if(yaw.current===null)return;
    yaw.current+=c.look.current.x;pitch.current=THREE.MathUtils.clamp(pitch.current+c.look.current.y,-.65,.85);
    c.look.current.x=0;c.look.current.y=0;
    if(model.current)model.current.rotation.y=heading.current;
    const forward=new THREE.Vector3(Math.sin(yaw.current),0,Math.cos(yaw.current));
    const head=new THREE.Vector3(p.x,p.y+.55,p.z);
    const eye=head.clone().addScaledVector(forward,-4.2*Math.cos(pitch.current));
    eye.y+=1.2+4.2*Math.sin(pitch.current);
    const dir=eye.clone().sub(head),length=dir.length();dir.normalize();
    const hit=world.castRay(new rapier.Ray(head,dir),length,true,rapier.QueryFilterFlags.EXCLUDE_SENSORS,undefined,undefined,b);
    if(hit)eye.copy(head).addScaledVector(dir,Math.max(.3,hit.timeOfImpact-.2));
    if(!cameraReady.current){camera.position.copy(eye);cameraReady.current=true;}
    else camera.position.lerp(eye,1-Math.exp(-10*dt));
    camera.lookAt(head.clone().addScaledVector(forward,1.6));
    const marker=c.marker.current;
    if(marker){
      const a=stops[c.target.current].anchor;
      const v=new THREE.Vector3(a[0],a[1]+2.6,a[2]).project(camera);
      const w=window.innerWidth,h=window.innerHeight;
      marker.dataset.routeX=String(Math.round(p.x));marker.dataset.phase=lastPhase.current;
      marker.style.visibility=v.z<1&&v.z>-1&&Math.abs(v.x)<1.2&&Math.abs(v.y)<1.2?"visible":"hidden";
      marker.style.left=Math.max(110,Math.min(w-110,(v.x+1)*w/2))+"px";
      marker.style.top=Math.max(90,Math.min(h-110,(1-v.y)*h/2))+"px";
    }
  });
  return <RigidBody ref={body} type="kinematicPosition" colliders={false} position={[initial[0],initial[1]+.895,initial[2]]}>
    <CapsuleCollider args={[.575,.3]} />
    <group ref={model} position={[0,-.875,0]}><CharacterRig motion={motion} onReady={control.onReady} /></group>
  </RigidBody>;
}





