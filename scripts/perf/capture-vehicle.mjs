import {chromium} from "@playwright/test";
import {mkdir} from "node:fs/promises";
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:false,args:["--enable-gpu","--use-angle=d3d11","--ignore-gpu-blocklist"]});
try{
 const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.goto("http://localhost:3000/learn/rust",{waitUntil:"networkidle",timeout:180000});
 const marker=p.locator(".rpMarker[data-x]");await marker.waitFor({state:"attached",timeout:90000});
 const read=()=>marker.evaluate(e=>({...e.dataset}));
 let d=await read();const angle=Math.atan2(Number(d.carX)-Number(d.x),Number(d.carZ)-Number(d.z)),delta=Math.atan2(Math.sin(angle-Number(d.yaw)),Math.cos(angle-Number(d.yaw)));
 await p.mouse.move(700,450);await p.mouse.down();await p.mouse.move(700+delta/.003,450,{steps:8});await p.mouse.up();
 await p.keyboard.down("w");await p.waitForTimeout(2300);await p.keyboard.up("w");
 console.log("near car",await read());
 await p.keyboard.press("e");
 await p.waitForFunction(()=>document.querySelector(".rpMarker")?.dataset.mode==="vehicle",{},{timeout:15000});
 await p.keyboard.down("w");await p.waitForTimeout(1800);await p.keyboard.up("w");
 console.log("driving",await read());
 await mkdir("docs/screenshots/C",{recursive:true});await p.screenshot({path:"docs/screenshots/C/vehicle.png"});
 await p.keyboard.press("e");await p.waitForFunction(()=>document.querySelector(".rpMarker")?.dataset.mode==="foot",{},{timeout:15000});console.log("exit",await read(),"errors",errors);
}finally{await b.close();}



