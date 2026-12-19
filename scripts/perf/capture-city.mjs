import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless:false,args:["--enable-gpu","--use-angle=d3d11","--ignore-gpu-blocklist"]});
try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  page.on("pageerror",e=>console.error(e.message));
  await mkdir("docs/screenshots/A",{recursive:true});
  for(const view of ["hall","gantry","intake","bridge","aerial"]){
    await page.goto("http://localhost:3000/rustport-city-lab?view="+view,{waitUntil:"networkidle",timeout:180000});
    await page.locator("canvas").first().waitFor();
    await page.waitForTimeout(4000);
    await page.screenshot({path:`docs/screenshots/A/${view}.png`});
    console.log("Captured",view);
  }
  await page.goto("http://localhost:3000/learn/rust",{waitUntil:"networkidle",timeout:180000});
  await page.getByRole("button",{name:"Route map",exact:true}).click();
  await page.waitForTimeout(4000);
  await page.screenshot({path:"docs/screenshots/A/pause-map.png"});
}finally{await browser.close();}

