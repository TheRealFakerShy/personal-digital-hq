import type { DirectoryItem } from "@/lib/content-directory";
export const directoryPageSize=12;
const categoryOrder=["work","race","gaming","life","creative","tools"] as const;
// Keep the authored order within a category, while making all six categories visible near the start.
export function browseDirectory(items:readonly DirectoryItem[]) {
 const queues=categoryOrder.map(category=>items.filter(item=>item.category===category));
 const result:DirectoryItem[]=[];
 for(let row=0;queues.some(q=>row<q.length);row++)for(const queue of queues)if(queue[row])result.push(queue[row]);
 return result;
}
export function directoryPage(items:readonly DirectoryItem[],requested:number) {
 const pages=Math.max(1,Math.ceil(items.length/directoryPageSize));
 const page=Math.min(pages,Math.max(1,Number.isFinite(requested)?Math.floor(requested):1));
 const start=(page-1)*directoryPageSize;
 return {items:items.slice(start,start+directoryPageSize),page,pages,first:items.length?start+1:0,last:Math.min(items.length,start+directoryPageSize),total:items.length};
}
export function directoryPageLinks(pages:number,current:number):(number|null)[] {
 if(pages<=7)return Array.from({length:pages},(_,i)=>i+1);
 const selected=new Set([1,pages,current-1,current,current+1]);
 if(current<=3)for(const n of [2,3,4])selected.add(n);
 if(current>=pages-2)for(const n of [pages-3,pages-2,pages-1])selected.add(n);
 const numbers=[...selected].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b),result:(number|null)[]=[];
 numbers.forEach((n,i)=>{if(i&&n-numbers[i-1]>1)result.push(null);result.push(n);});return result;
}
