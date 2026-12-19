"use client";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

type V = [number, number, number];
type Surface = THREE.MeshStandardMaterial;
function surface(maps: THREE.Texture[], tile: number, metalness = 0) {
  const [map, normalMap, roughnessMap, aoMap] = maps.map(t => {
    const copy = t.clone();
    copy.wrapS = copy.wrapT = THREE.RepeatWrapping;
    copy.repeat.set(1 / tile, 1 / tile);
    copy.needsUpdate = true;
    return copy;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, aoMap, metalness, roughness: 0.85 });
}
function Block({ p, size, mat, rotation }: { p: V; size: V; mat: Surface; rotation?: V }) {
  const geometry = useMemo(() => {
    const g = new THREE.BoxGeometry(...size);
    const pos = g.getAttribute("position"), normal = g.getAttribute("normal"), uv = g.getAttribute("uv");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (Math.abs(normal.getX(i)) > .5) uv.setXY(i, z, y);
      else if (Math.abs(normal.getY(i)) > .5) uv.setXY(i, x, z);
      else uv.setXY(i, x, y);
    }
    return g;
  }, [size]);
  return <mesh geometry={geometry} material={mat} position={p} rotation={rotation} castShadow receiveShadow />;
}
function arch(cx: number, bottom: number, spring: number, radius: number) {
  const s = new THREE.Shape();
  s.moveTo(cx - radius, bottom);
  s.lineTo(cx + radius, bottom);
  s.lineTo(cx + radius, spring);
  s.absarc(cx, spring, radius, 0, Math.PI, false);
  s.closePath();
  return s;
}
function Water() {
  const ref = useRef<THREE.Mesh>(null);
  const normal = useMemo(() => {
    const n = 128, data = new Uint8Array(n*n*4);
    for (let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const a=x/n*Math.PI*2, b=y/n*Math.PI*2, i=(y*n+x)*4;
      data[i]=128+Math.round(29*Math.cos(8*a+3*b)+15*Math.cos(17*a-11*b));
      data[i+1]=128+Math.round(29*Math.cos(5*b+2*a)+15*Math.cos(13*b+9*a));
      data[i+2]=245; data[i+3]=255;
    }
    const t=new THREE.DataTexture(data,n,n);
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(38,24);
    t.generateMipmaps=true; t.minFilter=THREE.LinearMipMapLinearFilter;
    t.magFilter=THREE.LinearFilter; t.needsUpdate=true;
    return t;
  }, []);
  useFrame(({clock}) => {
    normal.offset.set(clock.elapsedTime * .008, clock.elapsedTime * .004);
    if(ref.current) ref.current.position.y = -.88 + Math.sin(clock.elapsedTime*.4)*.012;
  });
  return <mesh ref={ref} rotation={[-Math.PI/2,0,0]} position={[480,-.88,0]} receiveShadow>
    <planeGeometry args={[2600,1600]} />
    <meshPhysicalMaterial color="#246c79" normalMap={normal} normalScale={[.07,.07]} roughness={.3} metalness={.3} />
  </mesh>;
}
export function TurbineCorner({ landmarkOnly = false }: { landmarkOnly?: boolean }) {
  const ids = ["brick_wall_08","brushed_concrete_03","asphalt_04","rusty_metal_02","ceramic_roof_01","brick_pavement_02"];
  const maps = useTexture(ids.flatMap(id => ["color","normal","roughness","ao"].map(k => `/rustport/textures/${id}-${k}.jpg`)));
  const mats = useMemo(() => {
    const make = (i: number, tile: number, metal=0) => surface(maps.slice(i*4,i*4+4),tile,metal);
    const brick=make(0,3); brick.color.set("#ff9870"); brick.normalScale.set(1.8,1.8);
    const asphalt=make(2,5); asphalt.color.set("#777777");
    return {brick, concrete:make(1,4), asphalt, steel:make(3,3,.45), roof:make(4,4,.15), paving:make(5,4)};
  }, [maps]);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({color:"#b87b55", roughness:.8}), []);
  const frame = useMemo(() => new THREE.MeshStandardMaterial({color:"#45382e",metalness:.65,roughness:.4}), []);
  const glass = useMemo(() => {
    const canvas=document.createElement("canvas"); canvas.width=256; canvas.height=384;
    const c=canvas.getContext("2d")!;
    const gradient=c.createLinearGradient(0,0,0,384);
    gradient.addColorStop(0,"#ffd696"); gradient.addColorStop(.5,"#eb923d"); gradient.addColorStop(1,"#87451d");
    c.fillStyle=gradient; c.fillRect(0,0,256,384);
    c.fillStyle="#814923";
    for(let x=12;x<256;x+=42){c.fillRect(x,42,4,342); c.fillRect(x-3,155,10,5);}
    for(let y=85;y<340;y+=74){c.fillRect(0,y,256,3);}
    c.fillStyle="#ffc478";
    for(let x=20;x<256;x+=54){c.fillRect(x,105,25,3);c.fillRect(x,230,25,3);}
    const t=new THREE.CanvasTexture(canvas); t.colorSpace=THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:"#ffffff",emissiveIntensity:1.1,metalness:.15,roughness:.3});
  }, []);
  const facade = useMemo(() => {
    const s=new THREE.Shape();
    s.moveTo(0,0); s.lineTo(56,0); s.lineTo(56,19); s.lineTo(28,27); s.lineTo(0,19); s.closePath();
    for(const cx of [10,28,46]) {
      const a=arch(cx,3.5,11.5,3.5);
      s.holes.push(new THREE.Path(a.getPoints(32)));
    }
    return new THREE.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false,curveSegments:32});
  }, []);
  const windows = useMemo(() => [10,28,46].map(cx => {
    const g=new THREE.ShapeGeometry(arch(cx,3.5,11.5,3.5),32);
    const p=g.getAttribute("position"), uv=g.getAttribute("uv");
    for(let i=0;i<p.count;i++) uv.setXY(i,(p.getX(i)-cx+3.5)/7,(p.getY(i)-3.5)/11.5);
    return g;
  }), []);
  const ring = useMemo(() => new THREE.TorusGeometry(1.7,.27,10,48), []);
  const letter = useLetter();
  return <>
    {!landmarkOnly && <Water />}
    {/* Quay, pavement and roadway meet the existing bridge approach. */}
    {!landmarkOnly && <>
    <Block p={[724,.08,65]} size={[450,2,174]} mat={mats.concrete} />
    <Block p={[488,.04,12]} size={[44,2,20]} mat={mats.concrete} />
    <Block p={[518,1.1,40]} size={[10,.26,66]} mat={mats.paving} />
    <CornerRoad mat={mats.asphalt} />
    <Block p={[511.2,1.24,40]} size={[.35,.3,65]} mat={mats.concrete} />
    {Array.from({length:5},(_,i)=><Block key={i} p={[475+i*7,1.19,12]} size={[3,.015,.13]} mat={trim} />)}
    {Array.from({length:9},(_,i)=><group key={i} position={[470+i*5,1.1,2.3]}>
      <mesh position={[0,.5,0]} material={mats.steel} castShadow><cylinderGeometry args={[.09,.15,1,10]} /></mesh>
      <mesh position={[2.5,.9,0]} rotation={[0,0,Math.PI/2]} material={mats.steel}><cylinderGeometry args={[.065,.065,5,8]} /></mesh>
    </group>)}
    {Array.from({length:5},(_,i)=><group key={i} position={[479+i*7,1.2,20]}>
      <mesh position={[0,.2,0]} material={mats.steel}><cylinderGeometry args={[.2,.3,.4,12]} /></mesh>
      <mesh position={[0,2.9,0]} material={mats.steel} castShadow><cylinderGeometry args={[.09,.15,5.6,12]} /></mesh>
      <mesh position={[0,5.65,-.6]} rotation={[Math.PI/2,0,0]} material={mats.steel}><cylinderGeometry args={[.09,.09,1.4,10]} /></mesh>
      <mesh position={[0,5.6,-1.2]} material={glass}><sphereGeometry args={[.28,12,8]} /></mesh>
    </group>)}
    </>}
    <group position={[517,1,12]} rotation={[0,-Math.PI/2,0]}>
      <mesh geometry={facade} material={mats.brick} castShadow receiveShadow />
      <Block p={[28,9.5,-35]} size={[56,19,.8]} mat={mats.brick} />
      <Block p={[.35,9.5,-17]} size={[.7,19,35]} mat={mats.brick} />
      <Block p={[55.65,9.5,-17]} size={[.7,19,35]} mat={mats.brick} />
      <group position={[-.06,0,0]} rotation={[0,-Math.PI/2,0]}>
        {[-29,-21,-13,-5].map(x=><group key={x}>
          <mesh position={[x,0,.04]} material={glass}><shapeGeometry args={[arch(0,4,11,2.2),24]} /></mesh>
          <Block p={[x,3.9,.15]} size={[5,.35,.6]} mat={trim} />
          <Block p={[x,8,.18]} size={[.16,8,.2]} mat={frame} />
          {[6,8.5,11].map(y=><Block key={y} p={[x,y,.18]} size={[4.4,.16,.2]} mat={frame} />)}
          <mesh position={[x,11,.2]}><torusGeometry args={[2.25,.17,8,28,Math.PI]} /><primitive object={trim} attach="material" /></mesh>
        </group>)}
      </group>
      {[-1,1].map(side => <Block key={side} p={[28+side*14,23,-17]} size={[30, .65,37]} rotation={[0,0,-side*Math.atan2(8,28)]} mat={mats.roof} />)}
      <Block p={[28,27,-17]} size={[.8,.7,37]} mat={mats.steel} />
      <Block p={[28,18.8,.8]} size={[56,.48,.6]} mat={trim} />
      <Block p={[28,1,.7]} size={[56,1.2,.8]} mat={mats.concrete} />
      {[1,19,37,55].map(x => <group key={x}>
        <Block p={[x,9.5,.7]} size={[1.1,18,.9]} mat={mats.brick} />
        <Block p={[x,17.7,.9]} size={[1.5,.5,1.2]} mat={trim} />
      </group>)}
      {[10,28,46].map((cx,i) => <group key={cx}>
        <mesh geometry={windows[i]} material={glass} position={[0,0,.15]} />
        <Block p={[cx,3.35,.85]} size={[8,.45,1.1]} mat={trim} />
        {[-2.2,0,2.2].map(dx => <Block key={dx} p={[cx+dx,8.1,.5]} size={[.15,9.1,.22]} mat={frame} />)}
        {[5.6,8,10.5,11.5].map(y => <Block key={y} p={[cx,y,.52]} size={[7,.16,.24]} mat={frame} />)}
        <mesh position={[cx,11.5,.65]}><torusGeometry args={[3.55,.23,8,40,Math.PI]} /><primitive object={trim} attach="material" /></mesh>
      </group>)}
      <group position={[28,22,.95]}>
        <mesh geometry={ring} material={trim} />
        {Array.from({length:10},(_,i) => {
          const a=i*Math.PI/5;
          return <Block key={i} p={[1.95*Math.cos(a),1.95*Math.sin(a),0]} size={[.55,.55,.35]} rotation={[0,0,a]} mat={trim} />;
        })}
        <mesh position={[0,0,.15]}><planeGeometry args={[2.2,2.2]} /><meshBasicMaterial transparent map={letter} /></mesh>
      </group>
      {[-8,-27].map(z => <group key={z} position={[38,0,z]}>
        <mesh position={[0,28,0]} castShadow material={mats.brick}><cylinderGeometry args={[1.25,1.8,15,20]} /></mesh>
        <mesh position={[0,35.5,0]} material={mats.steel}><cylinderGeometry args={[1.6,1.6,.7,20]} /></mesh>
      </group>)}
      {[-1,57].map(x => <mesh key={x} position={[x,9,.9]} material={mats.steel}><cylinderGeometry args={[.22,.22,17,12]} /></mesh>)}
      {[-1,1].map((side,i) => <Pipe key={side} mat={mats.steel} points={[
        [side < 0 ? -1.4 : 57.4,1,1], [side < 0 ? -1.4 : 57.4,7+i*2,1],
        [side < 0 ? -1.4 : 57.4,9+i*2,-3], [side < 0 ? -1.4 : 57.4,9+i*2,-25]
      ]} />)}
    </group>
  </>;
}
function CornerRoad({mat}:{mat:Surface}) {
  const geometry=useMemo(()=>{
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(467,1.2,12),new THREE.Vector3(491,1.2,12),
      new THREE.Vector3(503,1.2,19),new THREE.Vector3(505,1.2,38),new THREE.Vector3(505,1.2,66)
    ]);
    const pos:number[]=[],uv:number[]=[],idx:number[]=[];
    const length=curve.getLength();
    for(let i=0;i<=100;i++){
      const t=i/100,p=curve.getPointAt(t),d=curve.getTangentAt(t);
      for(const side of [-1,1]){
        pos.push(p.x+d.z*4.5*side,p.y,p.z-d.x*4.5*side);
        uv.push(t*length,(side+1)*4.5);
      }
      if(i){const n=i*2;idx.push(n-2,n,n-1,n-1,n,n+1);}
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();return g;
  },[]);
  return <mesh geometry={geometry} material={mat} receiveShadow />;
}
function Pipe({points,mat}:{points:V[];mat:Surface}) {
  const geometry=useMemo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),48,.38,12,false),[points]);
  return <mesh geometry={geometry} material={mat} castShadow receiveShadow />;
}
function useLetter() {
  return useMemo(() => {
    const c=document.createElement("canvas"); c.width=c.height=128;
    const ctx=c.getContext("2d")!;
    ctx.fillStyle="#d6a577"; ctx.font="bold 108px Georgia"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("R",64,69);
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
  }, []);
}
