import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPublicService, publicRoot } from '../deploy/waline/check-public.mjs';
const server='https://comments.example.net',site='https://www.example.net';
function fixture({script=server+'/admin/admin.js',origin=site,assetType='text/javascript',allowedHeaders='content-type, authorization'}={}){
 const calls=[];
 const request=async(url,options)=>{
  calls.push({url,options});
  if(String(url).endsWith('/api/token'))return new Response('',{headers:{'access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':allowedHeaders}});
  if(String(url).endsWith('/ui/login'))return new Response(`<html><script type="module" src="${script}"></script></html>`,{headers:{'content-type':'text/html'}});
  if(String(url).endsWith('/admin/admin.js'))return new Response('/* installed admin */'.repeat(20),{headers:{'content-type':assetType}});
  return Response.json({errno:0,data:{data:[],count:0}});
 };return {request,calls};
}
test('Public readiness probes are read-only, bounded and stay on the configured service origin',async()=>{
 const f=fixture(),checks=await inspectPublicService({server,site},f.request);assert.equal(checks.length,4);assert.ok(checks.every(row=>row.ok));
 assert.equal(f.calls.length,4);for(const call of f.calls){assert.equal(new URL(call.url).origin,server);assert.ok(['GET','OPTIONS'].includes(call.options.method||'GET'));assert.equal(call.options.redirect,'error');assert.equal(call.options.credentials,'omit');assert.ok(call.options.signal instanceof AbortSignal);assert.equal(call.options.body,undefined);}
});
test('Readiness rejects credential-bearing or non-root destinations before any network request',async()=>{
 for(const url of ['http://comments.example.net','https://name:password@comments.example.net','https://comments.example.net/api','https://comments.example.net/?token=x','https://comments.example.net/#x','not-a-url']){assert.equal(publicRoot(url),null);const f=fixture();await assert.rejects(inspectPublicService({server:url,site},f.request));assert.equal(f.calls.length,0);}
});
test('External admin scripts, wrong CORS or wrong asset types cannot produce a passing readiness result',async()=>{
 const external=fixture({script:'https://unpkg.com/admin.js'}),rows=await inspectPublicService({server,site},external.request);assert.equal(rows[2].ok,false);assert.equal(rows[3].ok,false);assert.equal(external.calls.length,3);
 const cors=fixture({origin:'https://other.example.net'});assert.equal((await inspectPublicService({server,site},cors.request))[1].ok,false);
 const headers=fixture({allowedHeaders:'content-type'});assert.equal((await inspectPublicService({server,site},headers.request))[1].ok,false);
 const html=fixture({assetType:'text/html'});assert.equal((await inspectPublicService({server,site},html.request))[3].ok,false);
});
test('Unavailable services return failed probe rows without false account or mail success',async()=>{
 let count=0;const rows=await inspectPublicService({server,site},async()=>{count++;throw Error('network fixture');});assert.ok(rows.every(row=>!row.ok));assert.equal(count,3);assert.ok(rows.every(row=>!('token'in row)&&!('password'in row)));
});
