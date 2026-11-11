"use client";
export async function lightPng(svg:string):Promise<Blob>{
  const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
  try{const image=new Image();image.src=url;await image.decode();const canvas=document.createElement("canvas");canvas.width=1600;canvas.height=1000;const context=canvas.getContext("2d");if(!context)throw Error("canvas-unavailable");context.drawImage(image,0,0,1600,1000);return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("png-unavailable")),"image/png"));}finally{URL.revokeObjectURL(url);}
}
