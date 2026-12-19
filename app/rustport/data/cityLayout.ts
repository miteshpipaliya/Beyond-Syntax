import { stops } from "../routeData.ts";

export type Rect = { x: number; z: number; w: number; d: number };
export type Road = Rect & { name: string; lanes: number; speed: number; kerb: number; pavement: number };
export type Building = Rect & { height: number; style: number; seed: number };
export const bounds: Rect = { x: -160, z: -320, w: 1260, d: 520 };
export const banks: Rect[] = [
  { x: -160, z: -320, w: 485, d: 520 },
  { x: 475, z: -320, w: 625, d: 520 },
];
export const hall: Rect = { x: 517, z: 12, w: 36, d: 56 };
export const bridge: Rect = { x: 325, z: 6, w: 150, d: 12 };
export const roadWidth = 10.5;
const westX = [-120, -40, 40, 120, 200, 280];
const eastX = [600, 700, 790, 880, 970, 1060];
const streetsZ = [-280, -200, -120, -40, 12, 80, 160];
const roads: Road[] = [];
function road(x: number, z: number, w: number, d: number, name: string, lanes = 2) {
  roads.push({ x, z, w, d, name, lanes, speed: lanes === 4 ? 50 : 30, kerb: .15, pavement: 2 });
}
for (const [xs, lo, hi, district] of [[westX, -160, 325, "Intake"], [eastX, 475, 1100, "Works"]] as const) {
  for (const z of streetsZ) {
    // The bridge meets both banks on Harbour Avenue.
    if (district === "Works" && z === 12) {
      road(475, z-roadWidth/2, 35, roadWidth, "Harbour Avenue");
      road(560, z-roadWidth/2, hi-560, roadWidth, "Works Street 12");
    } else road(lo, z - roadWidth / 2, hi - lo, roadWidth, z === 12 ? "Harbour Avenue" : district + " Street " + z);
  }
  for (const x of xs) road(x - roadWidth / 2, -320, roadWidth, 520, district + " Cross " + x);
}
road(505-roadWidth/2, 12, roadWidth, 68, "Hall Approach");
road(565-roadWidth/2, 12, roadWidth, 68, "Hall Service Road");
roads.push({ ...bridge, name: "Harbour Bridge", lanes: 2, speed: 40, kerb: .15, pavement: 1 });
export { roads };
export function intersects(a: Rect, b: Rect, margin = 0) {
  return a.x < b.x + b.w + margin && a.x + a.w + margin > b.x &&
    a.z < b.z + b.d + margin && a.z + a.d + margin > b.z;
}
let seed = 1987;
function random() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
const reserved: Rect[] = [hall, {x: 475,z: -4,w: 95,d: 82}, {x: 268,z: -15,w: 36,d: 60},
  ...stops.map(s => ({x:s.anchor[0]-9,z:s.anchor[2]-9,w:18,d:18}))];
const buildings: Building[] = [];
for (const [xs, lo, hi] of [[westX, -160, 325], [eastX, 475, 1100]] as const) {
  const edges = [lo, ...xs, hi];
  for (let i=0;i<edges.length-1;i++) for(let j=0;j<streetsZ.length-1;j++) {
    const x0=edges[i]+10, x1=edges[i+1]-10, z0=streetsZ[j]+10, z1=streetsZ[j+1]-10;
    if(x1-x0<12 || z1-z0<12) continue;
    const count=Math.max(1,Math.floor((x1-x0)/24));
    for(let k=0;k<count;k++) {
      const w=(x1-x0)/count-2, d=Math.min(z1-z0-2, 18+random()*13);
      const b={x:x0+k*(x1-x0)/count+1,z:z0+1,w,d,height:7+Math.floor(random()*5)*3.1,
        style:Math.floor(random()*6),seed:Math.floor(random()*100000)};
      if(!reserved.some(r=>intersects(b,r,2)) && !roads.some(r=>intersects(b,r,2))) buildings.push(b);
    }
  }
}
export { buildings };
// Partition the ground at road and pavement boundaries to avoid overlapping surfaces.
export function surfaceCells() {
  const xs=new Set<number>(), zs=new Set<number>();
  for(const r of [...banks,...roads]) {
    xs.add(r.x);xs.add(r.x+r.w);zs.add(r.z);zs.add(r.z+r.d);
    if(roads.includes(r as Road)) {
      xs.add(r.x-2);xs.add(r.x+r.w+2);zs.add(r.z-2);zs.add(r.z+r.d+2);
    }
  }
  const xx=[...xs].sort((a,b)=>a-b),zz=[...zs].sort((a,b)=>a-b);
  const contains=(r:Rect,x:number,z:number,m=0)=>x>=r.x-m&&x<r.x+r.w+m&&z>=r.z-m&&z<r.z+r.d+m;
  const cells: (Rect & {kind:"road"|"pavement"|"land"})[]=[];
  for(let i=0;i<xx.length-1;i++) for(let j=0;j<zz.length-1;j++){
    const x=xx[i],z=zz[j],w=xx[i+1]-x,d=zz[j+1]-z,cx=x+w/2,cz=z+d/2;
    if(!banks.some(r=>contains(r,cx,cz))) continue;
    const kind=roads.some(r=>contains(r,cx,cz))?"road":roads.some(r=>contains(r,cx,cz,2))?"pavement":"land";
    cells.push({x,z,w,d,kind});
  }
  cells.push({...bridge,kind:"road"});
  return cells;
}
