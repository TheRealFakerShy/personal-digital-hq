import {cp,lstat,mkdir,readFile,readdir,writeFile,copyFile} from 'node:fs/promises';
import {resolve,relative,dirname,basename,join,sep,isAbsolute} from 'node:path';
import {constants} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const routes=[['Work EN','/work/'],['工作','/zh/work/'],['F1 EN','/formula-1/'],['F1 中文','/zh/formula-1/'],['Gaming EN','/gaming/'],['游戏','/zh/gaming/'],['Life EN','/life/'],['生活','/zh/life/'],['Explore EN','/explore/'],['探索','/zh/explore/'],['Case comments','/zh/work/kopi-and-co/']];
const responsiveWidths=[390,768,2048];
function isWithin(parent,target){const path=relative(parent,target);return !path||(path!=='..'&&!path.startsWith('..'+sep)&&!isAbsolute(path));}
async function regularFiles(root){const files=[];for(const entry of await readdir(root)){const path=join(root,entry),info=await lstat(path);if(info.isSymbolicLink())throw Error('Static preview source must not contain symbolic links.');if(info.isDirectory())files.push(...await regularFiles(path));else if(info.isFile())files.push(path);else throw Error('Static preview source must contain only regular files.');}return files;}

// Package only the completed public export. It is a local QA snapshot, never a production build or another server.
export async function prepareStaticPreview({source,destination}){
 source=resolve(source);destination=resolve(destination);
 if(isWithin(source,destination))throw Error('Preview destination must be outside the source export.');
 if((await lstat(source)).isSymbolicLink())throw Error('Static preview source must not contain symbolic links.');
 await readFile(join(source,'index.html'));const build=JSON.parse(await readFile(join(source,'build-info.json'),'utf8'));
 const files=await regularFiles(source);
 await mkdir(destination); // Refuse an existing destination; never overwrite an older snapshot.
 const publicRoot=join(destination,'public');await cp(source,publicRoot,{recursive:true,errorOnExist:true,force:false});
 let aliases=0;
 for(const file of files){if(!file.endsWith('.html')||basename(file)==='index.html')continue;const local=relative(source,file),target=join(publicRoot,local.slice(0,-5),'index.html');await mkdir(dirname(target),{recursive:true});await copyFile(file,target,constants.COPYFILE_EXCL);aliases++;}
 await mkdir(join(destination,'.openai'));await writeFile(join(destination,'.openai','hosting.json'),JSON.stringify({static:{directory:'public'}},null,2)+'\n');
 const links=routes.map(([label,path])=>`<a href="${path}" target="preview">${label}</a>`).join(' ');
 for(const width of responsiveWidths){const html=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Responsive QA ${width}</title><style>body{margin:0;background:#ddd;font:16px/1.7 system-ui}nav{padding:12px;display:flex;gap:16px;flex-wrap:wrap}iframe{display:block;width:${width}px;height:1000px;margin:0 auto;border:0}a{color:#123b75}</style><nav aria-label="QA pages">${links}</nav><iframe title="Website preview at ${width} CSS pixels" name="preview" id="preview" src="/zh/work/"></iframe></html>\n`;await writeFile(join(publicRoot,`qa-${width}.html`),html);}
 return {destination,sourceRevision:build.revision??null,files:files.length,indexAliases:aliases,responsiveWidths};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const {values}=parseArgs({options:{source:{type:'string'},destination:{type:'string'}}});if(!values.destination)throw Error('Use --destination with a new directory outside the repository.');const project=resolve(dirname(fileURLToPath(import.meta.url)),'..'),destination=resolve(values.destination);if(isWithin(project,destination))throw Error('Choose a destination outside the repository.');console.log(JSON.stringify(await prepareStaticPreview({source:values.source??join(project,'out'),destination}),null,2));}catch(error){console.error(error.message);process.exitCode=1;}
}
