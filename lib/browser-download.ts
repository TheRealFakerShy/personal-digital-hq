"use client";
export function saveBrowserFile(content:string,name:string,type:string) { const url=URL.createObjectURL(new Blob([content],{type}));const link=document.createElement("a");link.href=url;link.download=name;try{link.click();}finally{setTimeout(()=>URL.revokeObjectURL(url),1000);} }
