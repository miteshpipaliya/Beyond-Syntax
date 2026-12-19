import {chromium} from "@playwright/test";
import {mkdir,writeFile} from "node:fs/promises";
import os from "node:os";
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:false,args:["--enable-gpu","--use-angle=d3d11","--ignore-gpu-blocklist"]});
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 const start=Date.now();
 await p.goto(process.env.BENCH_URL||"http://localhost:3000/learn/rust",{waitUntil:"networkidle",timeout:180000});
 const marker=p.locator(".rpMarker[data-x]");await marker.waitFor({state:"attached",timeout:120000});
 const loadMs=Date.now()-start;
 const renderer=await p.evaluate(()=>{
  const gl=document.querySelector("canvas")?.getContext("webgl2"),ext=gl?.getExtension("WEBGL_debug_renderer_info");
  return gl&&ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):"unavailable";
 });
 if(/swiftshader|basic render|llvmpipe|software|unavailable/i.test(renderer))throw new Error("Hardware GPU unavailable: "+renderer);
 await p.getByText("Harbor settings",{exact:true}).click();
 await p.locator(".rpSettings select").selectOption("high");
 await p.getByText("Harbor settings",{exact:true}).click();
 await p.waitForTimeout(10000);
 await p.keyboard.down("w");await p.keyboard.down("Shift");
 const fps=await p.evaluate(()=>new Promise(resolve=>{
  const times=[];let last=performance.now(),start=last;
  function tick(t){times.push(t-last);last=t;if(t-start<12000)requestAnimationFrame(tick);
   else {const sorted=[...times].sort((a,b)=>b-a),n=Math.max(1,Math.ceil(sorted.length*.01));resolve({average:1000*times.length/times.reduce((a,b)=>a+b,0),onePercentLow:1000/(sorted.slice(0,n).reduce((a,b)=>a+b,0)/n),frames:times.length});}}
  requestAnimationFrame(tick);
 }));
 await p.keyboard.up("Shift");await p.keyboard.up("w");
 const metrics=await marker.evaluate(e=>({drawCalls:e.dataset.drawCalls,triangles:e.dataset.triangles,textureCount:e.dataset.textureCount,estimatedTextureBytes:e.dataset.textureBytes,quality:e.dataset.quality,jsHeapBytes:performance.memory?.usedJSHeapSize,transferBytes:performance.getEntriesByType("resource").reduce((n,r)=>n+(r.transferSize||0),0)}));
 await mkdir("docs/screenshots/D",{recursive:true});await p.screenshot({path:"docs/screenshots/D/high-route.png"});
 const report={renderer,platform:os.platform(),viewport:"1920x1080",loadMs,fps,metrics,errors,notes:"12-second sprint sample. Texture bytes are an estimate from material textures and mipmaps, excluding render targets and environment maps. Renderer reports the selected adapter."};
 await writeFile("docs/perf-report.md","# GPU benchmark\n\n```json\n"+JSON.stringify(report,null,2)+"\n```\n");
 console.log(report);
}finally{await browser.close();}

