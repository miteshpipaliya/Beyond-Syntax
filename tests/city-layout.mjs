import test from "node:test";
import assert from "node:assert/strict";
import { banks, bridge, buildings, roads, intersects, surfaceCells } from "../app/rustport/data/cityLayout.ts";
import { stops } from "../app/rustport/routeData.ts";

test("city lots stay on land and clear of roads and stops",()=>{
  assert.ok(buildings.length>100);
  for(const b of buildings){
    assert.ok(banks.some(r=>b.x>=r.x && b.z>=r.z && b.x+b.w<=r.x+r.w && b.z+b.d<=r.z+r.d));
    assert.ok(!roads.some(r=>intersects(b,r,1)));
    assert.ok(!stops.some(s=>intersects(b,{x:s.anchor[0]-8,z:s.anchor[2]-8,w:16,d:16})));
  }
});
test("road graph connects both banks and serves every stop",()=>{
  const visited=new Set([0]),queue=[0];
  while(queue.length){
    const i=queue.pop();
    roads.forEach((r,j)=>{if(!visited.has(j)&&intersects(roads[i],r,.01)){visited.add(j);queue.push(j);}});
  }
  assert.equal(visited.size,roads.length);
  assert.ok(roads.some(r=>r.x===bridge.x&&r.w===bridge.w));
  for(const s of stops) assert.ok(roads.some(r=>intersects(r,{x:s.anchor[0]-12,z:s.anchor[2]-12,w:24,d:24})),s.id);
});
test("ground cells have positive area",()=>{
  for(const c of surfaceCells())assert.ok(c.w>0&&c.d>0);
});
