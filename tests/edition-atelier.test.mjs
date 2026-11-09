import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source=fs.readFileSync(new URL('../lib/edition-atelier.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const m=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('all format/layout image and text rectangles remain positive and within their canvas',()=>{
  for(const format of m.editionFormats)for(const layout of m.editionLayouts){const g=m.editionGeometry({...m.defaultEdition,format,layout});
    for(const rect of [g.image,g.text]){assert.ok(rect.width>0&&rect.height>0);assert.ok(rect.x>=0&&rect.y>=0);assert.ok(rect.x+rect.width<=g.width);assert.ok(rect.y+rect.height<g.footer);}
  }
});
test('contain preserves every source edge and its aspect ratio',()=>{
  const target={x:30,y:40,width:500,height:300};
  for(const [w,h]of [[1122,1402],[1200,900],[1600,500]]){const c=m.editionCrop(w,h,target,m.defaultEdition);assert.equal(c.sx,0);assert.equal(c.sy,0);assert.equal(c.sw,w);assert.equal(c.sh,h);assert.ok(c.dw<=500&&c.dh<=300);assert.ok(Math.abs(c.dw/c.dh-w/h)<1e-9);}
});
test('cover samples stay inside the source at both framing extremes and every zoom step',()=>{
  for(const format of m.editionFormats)for(const x of [0,50,100])for(const y of [0,50,100])for(let zoom=10;zoom<=20;zoom++){
    const s={...m.defaultEdition,format,fit:'cover',x,y,zoom},target=m.editionGeometry(s).image,c=m.editionCrop(1122,1402,target,s);
    assert.ok(c.sx>=0&&c.sy>=0&&c.sw>0&&c.sh>0);assert.ok(c.sx+c.sw<=1122+1e-7&&c.sy+c.sh<=1402+1e-7);assert.equal(c.dw,target.width);assert.equal(c.dh,target.height);
  }
});
test('validated links canonicalise their fields and exclude custom text',()=>{
  for(const s of m.editionPresets)assert.deepEqual(m.readEditionHash(m.editionHash(s)),s);
  const link=m.editionHash({...m.defaultEdition,title:'PRIVATE'});assert.ok(!link.includes('PRIVATE'));
  for(const s of [{...m.defaultEdition,art:'https://bad.test/a.png'},{...m.defaultEdition,x:-1},{...m.defaultEdition,y:101},{...m.defaultEdition,zoom:11.5},{...m.defaultEdition,layout:'__proto__'},{...m.defaultEdition,palette:'missing'}])assert.equal(m.validEdition(s),false);
  for(const link of ['', '#edition=%','#edition='+encodeURIComponent('{"v":2}'),'#edition='+ 'a'.repeat(2000)])assert.equal(m.readEditionHash(link),null);
});
test('editable recipes round trip text without accepting invalid or oversized designs',()=>{
  const text={title:'月下的图书馆',caption:'Small scenes, a little room. <script>literal text</script>'};
  const raw=m.editionRecipe(m.defaultEdition,text),r=m.readEditionRecipe(raw);assert.deepEqual(r,{v:1,state:m.defaultEdition,text});
  for(const raw of ['{}','null','x'.repeat(17000),JSON.stringify({v:1,state:m.defaultEdition,text:{title:'',caption:''}}),JSON.stringify({v:1,state:{...m.defaultEdition,x:200},text})])assert.equal(m.readEditionRecipe(raw),null);
  const extra=m.readEditionRecipe(JSON.stringify({v:1,state:{...m.defaultEdition,private:'discard'},text:{...text,html:'discard'}}));assert.equal(extra.state.private,undefined);assert.equal(extra.text.html,undefined);
});
test('character counts and wrapping preserve graphemes, CJK and long words',()=>{
  assert.equal(m.graphemes('👨‍👩‍👧‍👦').length,1);assert.equal(m.graphemes('e\u0301').length,1);
  assert.equal(m.validEditionText({title:'👨‍👩‍👧‍👦'.repeat(64),caption:''}),true);assert.equal(m.validEditionText({title:'字'.repeat(65),caption:''}),false);
  assert.equal(m.validEditionText({title:'ok',caption:'字'.repeat(141)}),false);
  for(const text of ['one two three four five','thisisaverylongunbrokenword','月下的图书馆里，有一条小鱼。','emoji 👨‍👩‍👧‍👦 and e\u0301']){const lines=m.measuredLines(text,8,s=>m.graphemes(s).length);assert.ok(lines.every(line=>m.graphemes(line).length<=8));assert.equal(lines.join('').replace(/\s/g,''),text.replace(/\s/g,''));}
});
