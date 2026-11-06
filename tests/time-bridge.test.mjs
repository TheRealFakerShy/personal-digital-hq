import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";

test("time workspace exports share reading identity and native bilingual entrances",async()=>{
 const sitemap=await readFile("out/sitemap.xml","utf8");
 for(const prefix of ["","/zh"]){
  const path=prefix+"/life/time-bridge",html=await readFile("out"+path+".html","utf8");
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.ok(html.includes('rel="canonical" href="https://www.ronaldoli.com'+path+'"'));
  assert.ok(html.includes('id="comments"'));
  assert.ok(sitemap.includes("https://www.ronaldoli.com"+path));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const id of ["context","lab","reading","onward","method"]){
   assert.ok(html.includes('id="meet-'+id+'-title"'));
   assert.ok(html.includes('href="#meet-'+id+'-title"'));
  }
  for(const page of ["/life","/explore","/life/city-observatory","/life/singapore"]){
   assert.ok((await readFile("out"+prefix+page+".html","utf8")).includes('href="'+path+'"'),page);
  }
 }
});
