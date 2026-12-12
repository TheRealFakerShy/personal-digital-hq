import assert from "node:assert/strict";
import { readFileSync,existsSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function load(name,imports={}){
  const library={};
  const js=ts.transpileModule(readFileSync("lib/"+name+".ts","utf8"),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
  }).outputText;
  new Function("exports","require",js)(library,id=>imports[id]);
  return library;
}
const lines=load("night-lines"),music=load("night-score",{"./night-lines":lines});

test("Night Lines accepts bounded tickets and rejects incomplete or ambiguous values",()=>{
  for(const city of [0,1,2,3])for(const light of [0,1,2])for(const weather of [0,1,2]){
    for(const frame of [0,1,46,100]){
      const scene={city,light,weather,frame,seed:9999};
      assert.deepEqual(lines.parseTicket(lines.ticket(scene)),scene);
    }
  }
  for(const bad of ["","-1-0-1-20-2","4-0-0-1-1","1-3-1-1-1","1-1-3-1-1","3-1-1-101-1","1-1-1-2-0","1-1-1-2-99999","0-0-0-09-2","0-0-0-1-01","0-0-1-2-1&message=x",null])
    assert.equal(lines.parseTicket(bad),null);
});

test("All four original WAV loops have eight bars, non-silent PCM and repeatable rain",()=>{
  for(const [city,line] of lines.windows.entries()){
    const scene={...lines.initialScene,city,weather:1};
    const buf=Buffer.from(music.nightScore(scene));
    assert.equal(buf.toString("ascii",0,4),"RIFF");
    assert.equal(buf.toString("ascii",8,12),"WAVE");
    assert.equal(buf.readUInt32LE(24),24000);
    assert.equal(buf.readUInt32LE(40),buf.length-44);
    assert.equal(buf.length,44+2*Math.round(32*24000*60/line.tempo));
    let sum=0;
    for(let n=44;n<buf.length;n+=2)sum+=Math.abs(buf.readInt16LE(n));
    assert.ok(sum/(buf.length/2)>100);
    assert.deepEqual(Buffer.from(music.nightScore(scene)),buf);
    assert.notDeepEqual(Buffer.from(music.nightScore({...scene,weather:0})),buf);
  }
});

test("Night Lines publishes twelve bilingual windows with real destinations, artwork and alternate links",()=>{
  const read=p=>readFileSync("out/"+p,"utf8");
  const data=JSON.parse(read("api/night-lines.json"));
  assert.equal(data.lines.length,4);
  assert.equal(data.fictional,true);
  for(const locale of ["en","zh"]){
    const prefix=locale==="zh"?"zh/":"";
    const html=read(prefix+"life/night-lines.html");
    assert.ok(html.includes("<noscript>"));
    assert.ok(html.includes('hreflang="zh-CN"')||html.includes('hrefLang="zh-CN"'));
    for(const route of ["index","life","explore"]){
      const page=route==="index"&&prefix?"zh":prefix+route;
      assert.ok(read(page+".html").includes('href="/'+prefix+'life/night-lines"'));
    }
    assert.ok(read("sitemap.xml").includes("/"+prefix+"life/night-lines"));
    for(const [city,line] of data.lines.entries()){
      assert.equal(line.stops.length,3);
      assert.ok(existsSync("out/images/night-lines/"+city+".webp"));
      for(const [light,item] of line.stops.entries()){
        const stop=item[locale];
        assert.ok(html.includes(stop.title));
        assert.ok(html.includes('href="'+stop.href.slice(stop.href.indexOf("#"))+'"'));
        assert.deepEqual(lines.parseTicket(stop.href.split("=")[1]),lines.sceneFor(city,light));
        assert.ok(existsSync("out"+stop.read+".html"),stop.read);
      }
    }
  }
});
