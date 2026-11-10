import {readFile,writeFile} from "node:fs/promises";
import ts from "typescript";
const compile=source=>ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const csv={};new Function("exports",compile(await readFile("lib/csv-row.ts","utf8")))(csv);
const engine={};new Function("exports",compile(await readFile("lib/apex-circuit.ts","utf8")))(engine);
const replay={};new Function("exports","require",compile(await readFile("lib/apex-replay.ts","utf8")))(replay,name=>name.includes("csv-row")?csv:engine);
let race=engine.createApex({...engine.defaultApex,mode:"online",humans:2,name:"Vector",second:"Nova"},2);const tape=replay.beginApexReplay(race,"demo");
while(race.phase!=="finished"){const inputs=Object.fromEntries(race.cars.filter(c=>c.human).map(car=>[car.id,engine.apexAi(race,car)])),before=race;race=engine.stepApex(before,inputs);replay.recordApexStep(tape,before,race,inputs);}
if(!replay.validApexReplay(tape))throw Error("Invalid generated replay");
await writeFile("data/apex-demo.json",JSON.stringify(tape)+"\n");
console.log(JSON.stringify({frames:tape.frames.length,duration:tape.ending.time,bytes:JSON.stringify(tape).length}));
