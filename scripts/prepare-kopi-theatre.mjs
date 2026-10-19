import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

// Build-time extraction only. The submitted HTML is never executed or changed.
const sourcePath='public/work/kopi-and-co/prototype.html',source=readFileSync(sourcePath,'utf8');
const literal=source.match(/var CSV = ("(?:\\.|[^"\\])*"\s*);/);assert.ok(literal,'CSV literal missing');
const lines=JSON.parse(literal[1]).trim().split('\n'),head=lines.shift().split(',');
assert.equal(head.length,22);assert.equal(lines.length,3024);
const rows=lines.map(line=>{const cells=line.split(',');assert.equal(cells.length,22,'Malformed CSV row');return Object.fromEntries(cells.map((value,index)=>[head[index],value]));});
const weeks=[...new Set(rows.map(row=>row.week_ending))].sort();assert.equal(weeks.length,12);assert.equal(new Set(rows.map(row=>row.outlet_id)).size,42);
const fields=['weekly_sales_sgd','transactions','complaints_logged','labour_hours','wastage_cost_sgd'];
const groups=new Map();for(const row of rows){const key=row.outlet_id+'|'+row.week_ending;const group=groups.get(key)||[];group.push(row);groups.set(key,group);}
for(const group of groups.values()){assert.equal(group.length,6);for(const field of fields)assert.ok(group.every(row=>row[field]===group[0][field]),'Inconsistent repeated total: '+field);}
const latest=weeks.at(-1),ids=['KL04','SG14','SG24'];
const outlets=ids.map(id=>{const selected=rows.filter(row=>row.outlet_id===id),first=selected[0];assert.ok(first);return {id,name:first.outlet_name,city:first.city,weeks:weeks.slice(-4).map(week=>{const row=groups.get(id+'|'+week)[0];const values=fields.map(field=>Number(row[field]));assert.ok(values.every(Number.isFinite));return {week,sales:values[0],transactions:values[1],complaints:values[2],hours:values[3],wasteCost:values[4]};}),products:selected.filter(row=>row.week_ending===latest).map(row=>({line:row.product_line,sales:Number(row.product_sales_sgd),outletSales:Number(row.weekly_sales_sgd)}))};});
const result=JSON.stringify({version:1,sourcePath,sourceSha256:createHash('sha256').update(source).digest('hex'),sourceRecords:3024,sourceFields:22,sourceOutlets:42,sourceWeeks:12,latestWeek:latest,outlets},null,2)+'\n';
if(process.argv.includes('--check'))assert.equal(readFileSync('lib/kopi-theatre-data.json','utf8'),result,'Regenerate theatre snapshot');else writeFileSync('lib/kopi-theatre-data.json',result);
console.log('Verified 504 outlet-weeks; extracted three samples, four weeks each, plus 18 product rows.');
