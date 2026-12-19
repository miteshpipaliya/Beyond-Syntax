import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
test("player GLB has skinning, compressed geometry and required clips",async()=>{
 const b=await readFile(new URL("../public/rustport/models/player/player.glb",import.meta.url));
 assert.equal(b.toString("ascii",0,4),"glTF");
 const json=JSON.parse(b.toString("utf8",20,20+b.readUInt32LE(12)));
 assert.ok(json.skins.length>0);
 assert.ok(json.extensionsUsed.includes("EXT_meshopt_compression"));
 assert.ok(json.extensionsUsed.includes("KHR_texture_basisu"));
 assert.deepEqual(json.animations.map(a=>a.name),["Idle","Walk","Jog","Sprint","JumpStart","JumpLoop","Land","Crouch","Drive","Ready","Finish"]);
 for(const a of json.animations)assert.ok(a.channels.length>0);
});
