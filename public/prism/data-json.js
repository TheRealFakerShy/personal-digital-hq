// Static gzip shards keep bilingual sources small without requiring CDN headers.
export async function loadJSON(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
 try{const response=await fetch(url,{signal:controller.signal});if(!response.ok)throw Error('Data download failed ('+response.status+')');const bytes=new Uint8Array(await response.arrayBuffer());const text=bytes[0]===31&&bytes[1]===139?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(bytes);return JSON.parse(text);}finally{clearTimeout(timer);}
}
