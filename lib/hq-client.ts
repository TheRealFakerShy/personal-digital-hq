const actorKey='ljl-public-player-v1';let temporary='';
export function publicActor(){try{const current=localStorage.getItem(actorKey);if(current&&/^[a-f0-9]{32}$/.test(current))return current;const value=crypto.randomUUID().replaceAll('-','');localStorage.setItem(actorKey,value);return value;}catch{temporary||=crypto.randomUUID().replaceAll('-','');return temporary;}}
export async function hqRequest(action:string,input?:unknown){const response=await fetch('/api/hq/'+action,{method:input?'POST':'GET',headers:input?{'Content-Type':'application/json'}:{},...(input?{body:JSON.stringify(input)}:{}),signal:AbortSignal.timeout(8000),credentials:'omit',cache:'no-store',redirect:'error'});if(!response.ok)throw Error(String(response.status));return response.json();}

let readingId='';
export function readingActor(){try{const key='ljl-counted-reading-session';const current=sessionStorage.getItem(key);if(current&&/^[a-f0-9]{32}$/.test(current))return current;const value=crypto.randomUUID().replaceAll('-','');sessionStorage.setItem(key,value);return value;}catch{readingId||=crypto.randomUUID().replaceAll('-','');return readingId;}}
