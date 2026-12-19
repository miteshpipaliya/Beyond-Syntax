import { roads } from "./cityLayout";
export type NavPoint=[number,number];
type Segment=[NavPoint,NavPoint];
const segments:Segment[]=roads.map(r=>r.w>=r.d
  ? [[r.x,r.z+r.d/2],[r.x+r.w,r.z+r.d/2]]
  : [[r.x+r.w/2,r.z],[r.x+r.w/2,r.z+r.d]]);
function project(p:NavPoint,[a,b]:Segment):NavPoint {
  const x=b[0]-a[0],z=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z)));
  return [a[0]+x*t,a[1]+z*t];
}
const dist=(a:NavPoint,b:NavPoint)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function nearest(p:NavPoint) {
  let index=0,point=project(p,segments[0]);
  segments.forEach((s,i)=>{const q=project(p,s);if(dist(p,q)<dist(p,point)){index=i;point=q;}});
  return {index,point};
}
export function findPath(start:NavPoint,end:NavPoint):NavPoint[] {
  const a=nearest(start),b=nearest(end);
  const points:NavPoint[]=[],edges:Map<number,number>[]=[];
  const node=(p:NavPoint)=>{
    const i=points.findIndex(q=>dist(p,q)<.02);
    if(i>=0)return i;
    points.push(p);edges.push(new Map());return points.length-1;
  };
  const lists=segments.map(([p,q])=>[node(p),node(q)]);
  for(let i=0;i<segments.length;i++)for(let j=i+1;j<segments.length;j++){
    const [p,q]=segments[i],[r,s]=segments[j],dx=q[0]-p[0],dz=q[1]-p[1],ex=s[0]-r[0],ez=s[1]-r[1];
    const den=dx*ez-dz*ex;if(Math.abs(den)<.001)continue;
    const t=((r[0]-p[0])*ez-(r[1]-p[1])*ex)/den;
    const u=((r[0]-p[0])*dz-(r[1]-p[1])*dx)/den;
    if(t>=0&&t<=1&&u>=0&&u<=1){
      const n=node([p[0]+t*dx,p[1]+t*dz]);lists[i].push(n);lists[j].push(n);
    }
  }
  const first=node(a.point),last=node(b.point);
  lists[a.index].push(first);lists[b.index].push(last);
  lists.forEach((list,i)=>{
    const origin=segments[i][0];
    const sorted=[...new Set(list)].sort((x,y)=>dist(points[x],origin)-dist(points[y],origin));
    for(let j=1;j<sorted.length;j++){
      const x=sorted[j-1],y=sorted[j],d=dist(points[x],points[y]);
      edges[x].set(y,d);edges[y].set(x,d);
    }
  });
  const costs=new Map([[first,0]]),prev=new Map<number,number>(),open=new Set([first]),closed=new Set<number>();
  while(open.size){
    let n=-1,best=Infinity;
    for(const i of open)if((costs.get(i)??Infinity)<best){n=i;best=costs.get(i)!;}
    if(n<0)break;
    if(n===last){
      const route:NavPoint[]=[points[n]];
      while(prev.has(n)){n=prev.get(n)!;route.unshift(points[n]);}
      return [start,...route,end].filter((p,i,all)=>i===0||dist(p,all[i-1])>.1);
    }
    open.delete(n);closed.add(n);
    for(const [next,d] of edges[n])if(!closed.has(next)&&best+d<(costs.get(next)??Infinity)){
      costs.set(next,best+d);prev.set(next,n);open.add(next);
    }
  }
  return [];
}
