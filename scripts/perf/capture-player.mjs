import {chromium} from "@playwright/test";
import {mkdir} from "node:fs/promises";
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:false,args:["--enable-gpu","--use-angle=d3d11","--ignore-gpu-blocklist"]});
try{
 const p=await b.newPage({viewport:{width:1366,height:768}});
 p.on("pageerror",e=>console.error(e.message));
 await mkdir("docs/screenshots/B",{recursive:true});
 await p.goto("http://localhost:3000/learn/rust",{waitUntil:"networkidle",timeout:180000});
 await p.locator(".rpMarker[data-route-x]").waitFor({state:"attached",timeout:90000});
 await p.waitForTimeout(1500);
 await p.screenshot({path:"docs/screenshots/B/spawn.png"});
 await p.keyboard.down("w");await p.keyboard.down("Shift");await p.waitForTimeout(1800);await p.keyboard.up("Shift");await p.keyboard.up("w");
 await p.keyboard.press("Space");await p.waitForTimeout(220);
 await p.screenshot({path:"docs/screenshots/B/jump.png"});
 await p.waitForTimeout(1500);
 await p.screenshot({path:"docs/screenshots/B/land.png"});
 await p.getByRole("button",{name:"Route map",exact:true}).click();
 await p.waitForTimeout(2500);
 await p.screenshot({path:"docs/screenshots/B/map.png"});
 console.log("Captured character and map");
}finally{await b.close();}
