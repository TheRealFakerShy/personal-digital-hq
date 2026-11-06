import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";

test("service-flow exports keep bilingual identities, valid destinations and project entrances",async()=>{
  const sitemap=await readFile("out/sitemap.xml","utf8");
  for(const prefix of ["","/zh"]){
    const path=prefix+"/work/service-flow",html=await readFile("out"+path+".html","utf8");
    assert.equal((html.match(/<h1\b/g)||[]).length,1);
    assert.ok(html.includes('rel="canonical" href="https://www.ronaldoli.com'+path+'"'));
    assert.ok(sitemap.includes("https://www.ronaldoli.com"+path));
    assert.ok(html.includes('id="comments"'));
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const id of ["question","lab","reading","connections","method"]){
      assert.ok(html.includes('id="flow-'+id+'-title"'));
      assert.ok(html.includes('href="#flow-'+id+'-title"'));
    }
    for(const page of ["/work","/explore","/work/ocbc","/work/upclose","/work/service-planning"]){
      const linked=await readFile("out"+prefix+page+".html","utf8");
      assert.ok(linked.includes('href="'+path+'"')||linked.includes('href="'+path+'#flow-lab-title"'),page);
    }
  }
});
