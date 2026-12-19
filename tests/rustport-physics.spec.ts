import {test,expect} from "@playwright/test";
test.use({headless:false,launchOptions:{executablePath:process.env.CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe",args:["--enable-gpu","--use-angle=d3d11","--ignore-gpu-blocklist"]}});
test.setTimeout(120000);
test("character moves, jumps and lands on the street",async({page})=>{
 await page.goto("/learn/rust");
 const m=page.locator(".rpMarker[data-x]");
 await expect(m).toBeAttached({timeout:90000});
 await expect.poll(async()=>Number(await m.getAttribute("data-y"))).toBeGreaterThan(2);
 const x=Number(await m.getAttribute("data-x")),z=Number(await m.getAttribute("data-z"));
 await page.keyboard.down("w");
 await expect.poll(async()=>Math.hypot(Number(await m.getAttribute("data-x"))-x,Number(await m.getAttribute("data-z"))-z),{timeout:20000}).toBeGreaterThan(1);
 await page.keyboard.up("w");
 await page.keyboard.press("Space");
 await expect(m).toHaveAttribute("data-grounded","false",{timeout:10000});
 await expect(m).toHaveAttribute("data-grounded","true",{timeout:10000});
 expect(Number(await m.getAttribute("data-y"))).toBeGreaterThan(2);
});

