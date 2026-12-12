import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const model = {};
const js = ts.transpileModule(readFileSync("lib/reading-pairs.ts","utf8"), {
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;
new Function("exports",js)(model);
const read = path => readFileSync("out"+path,"utf8");
const data = JSON.parse(read("/api/reading-pairs.json"));
const notes = data.en.notes.map(({slug}, i) => ({
  slug, ...Object.fromEntries(["en","zh"].map(lang => {
    const info=data[lang].notes[i];
    assert.equal(info.slug,slug);
    return [lang,{...info,paragraphs:Array(info.paragraphs).fill("text")}];
  }))
}));

test("Both editions link every theme to a bounded pair and every passage to its note",()=>{
  assert.equal(data.version,1);
  assert.ok(notes.length>=48);
  for (const lang of ["en","zh"]) {
    const {themes,notes:index}=data[lang];
    assert.equal(themes.length,24);
    assert.deepEqual(themes.flatMap(t=>t.notes).sort(), index.map(n=>n.slug).sort());
    assert.equal(new Set(themes.map(t=>t.title)).size,24);
    const prefix=lang==="zh"?"/zh":"";
    for(const [i,theme] of themes.entries()){
      const u=new URL(theme.href,"https://example.org");
      assert.equal(u.pathname,prefix+"/life");
      assert.equal(u.hash,"#reading-pairs");
      assert.ok(theme.prompt.length>15);
      const pair=model.decodePair(u.searchParams.get("pair"),notes);
      assert.deepEqual(pair,model.preset(i,lang));
      assert.deepEqual(pair.map(p=>p.slug),theme.notes);
    }
    for(const item of index){
      assert.equal(item.href,prefix+"/life/notes/"+item.slug);
      assert.ok(item.paragraphs>0);
      const html=read(item.href+".html");
      const pairing = themes.find(t=>t.notes.includes(item.slug));
      assert.ok(html.includes('href="'+pairing.href+'"'),item.href);
      for(let line=0;line<item.paragraphs;line++){
        assert.ok(html.includes('id="note-paragraph-'+(line+1)+'"'),item.href);
        const pair=[{slug:item.slug,lang,line},model.preset(0,lang)[1]];
        assert.deepEqual(model.decodePair(model.encodePair(pair),notes),pair);
      }
    }
  }
});
test("Pair parser rejects unknown, malformed or oversized state",()=>{
  const code=model.encodePair(model.preset(0,"en"));
  for(const bad of [null,{}, [],0, "a".repeat(300), code+"~",code+".0",code.replace(".en.",".fr."),code.replace(".0",".999"),code.replace(".0",".-1"),code.replace(".0",".1e1"),code.replace(/^[^.]+/,"__proto__")]){
    assert.equal(model.decodePair(bad,notes),null);
  }
});
