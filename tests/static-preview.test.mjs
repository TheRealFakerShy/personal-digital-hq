import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,symlink} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {prepareStaticPreview} from '../scripts/prepare-static-preview.mjs';

async function fixture(){const root=await mkdtemp(join(tmpdir(),'ljl-preview-')),source=join(root,'out');await mkdir(join(source,'zh','work'),{recursive:true});await writeFile(join(source,'index.html'),'<h1>Home</h1>');await writeFile(join(source,'zh','work.html'),'<h1>Work 中文</h1>');await writeFile(join(source,'zh','work','case.html'),'<h1>Case</h1>');await writeFile(join(source,'build-info.json'),JSON.stringify({revision:'fixture-revision'}));await writeFile(join(root,'private-owner-file.txt'),'must stay outside the export');return {root,source};}
test('Static QA copies the completed export, adds index aliases and does not modify the source',async()=>{
 const {root,source}=await fixture();try{const destination=join(root,'preview'),result=await prepareStaticPreview({source,destination});assert.equal(result.sourceRevision,'fixture-revision');assert.equal(result.indexAliases,2);assert.equal(await readFile(join(destination,'public','zh','work','index.html'),'utf8'),'<h1>Work 中文</h1>');assert.equal(await readFile(join(destination,'public','zh','work','case','index.html'),'utf8'),'<h1>Case</h1>');assert.equal(await readFile(join(source,'zh','work.html'),'utf8'),'<h1>Work 中文</h1>');assert.deepEqual(JSON.parse(await readFile(join(destination,'.openai','hosting.json'),'utf8')),{static:{directory:'public'}});await assert.rejects(readFile(join(destination,'public','private-owner-file.txt')));for(const width of [390,768,2048])assert.match(await readFile(join(destination,'public',`qa-${width}.html`),'utf8'),new RegExp(`width:${width}px`));}finally{await rm(root,{recursive:true,force:true});}
});
test('Static QA refuses an existing destination and any destination inside its input export',async()=>{
 const {root,source}=await fixture();try{const destination=join(root,'existing');await mkdir(destination);await writeFile(join(destination,'keep.txt'),'original');await assert.rejects(prepareStaticPreview({source,destination}));assert.equal(await readFile(join(destination,'keep.txt'),'utf8'),'original');await assert.rejects(prepareStaticPreview({source,destination:join(source,'nested')}));await assert.rejects(prepareStaticPreview({source,destination:source}));await assert.rejects(prepareStaticPreview({source,destination:join(source,'..preview')}));}finally{await rm(root,{recursive:true,force:true});}
});
test('Static QA refuses symlinks before creating a destination',async(t)=>{
 const {root,source}=await fixture();try{
  try{await symlink(process.platform==='win32'?root:join(root,'private-owner-file.txt'),join(source,'outside.txt'),process.platform==='win32'?'junction':'file');}
  catch(error){if(process.platform==='win32'&&error.code==='EPERM'){t.skip('This Windows sandbox does not permit junction creation.');return;}throw error;}
  const destination=join(root,'preview');await assert.rejects(prepareStaticPreview({source,destination}),/symbolic links/);await assert.rejects(readFile(join(destination,'.openai','hosting.json')));
 }finally{await rm(root,{recursive:true,force:true});}
});
test('Static QA refuses incomplete builds before creating a destination',async()=>{
 const {root}=await fixture();try{const incomplete=join(root,'incomplete'),destination=join(root,'preview');await mkdir(incomplete);await writeFile(join(incomplete,'index.html'),'partial build');await assert.rejects(prepareStaticPreview({source:incomplete,destination}));await assert.rejects(readFile(join(destination,'.openai','hosting.json')));}finally{await rm(root,{recursive:true,force:true});}
});
