import {execFileSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';

const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
let revision=null;
try { const value=execFileSync('git',['rev-parse','--short=12','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();if(/^[a-f0-9]{7,40}$/.test(value))revision=value; } catch {}
// Publish only this explicit, non-sensitive schema. Never serialise the environment.
const info={schemaVersion:1,version:pkg.version,revision,builtAt:new Date().toISOString()};
await writeFile(new URL('../out/build-info.json',import.meta.url),JSON.stringify(info,null,2)+'\n');
console.log(`Wrote build-info.json (${revision??'revision unavailable'}).`);
