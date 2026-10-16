import { windowBasis, type FishingWindow, type WindowFish } from "@/lib/fishing-windows";
import type { Locale } from "@/lib/site";
const escape=(value:string)=>value.replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");
function fold(line:string) { let current="",size=0;const lines:string[]=[];for(const char of line){const bytes=new TextEncoder().encode(char).length;if(size+bytes>75){lines.push(current);current=" ";size=1;}current+=char;size+=bytes;}lines.push(current);return lines.join("\r\n"); }
export function fishCalendar(fish:WindowFish,windows:FishingWindow[],now:number,locale:Locale,lead=10) {
  if(!Number.isFinite(now)||now<0||![0,5,10,15].includes(lead))return null;
  const future=windows.filter((window,index,all)=>Number.isFinite(window.start)&&Number.isFinite(window.end)&&window.start>now&&window.end>window.start&&all.findIndex(other=>other.start===window.start)===index).sort((a,b)=>a.start-b.start).slice(0,3);if(!future.length)return null;
  const zh=locale==="zh",basis=windowBasis(fish),name=zh?fish.zh:fish.name,prey=basis.prerequisite,stamp=(ms:number)=>new Date(ms).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
  const guide=`https://fish.ffmomola.com/#/wiki/fishing/spot/${fish.spotId}/fish/${fish.id}`;
  const setup=fish.prerequisites.map(item=>`${zh?item.zh:item.name} ×${item.count}`).join(" / ");
  const description=[zh?fish.spotZh:fish.spot,prey?(zh?`前置鱼窗口：${prey.zh}。备齐其余前置后再安排鱼识。`:`Setup window: ${prey.name}. Prepare the other prerequisites for intuition.`):(zh?"时间与天气窗口。钓法见下方链接。":"Time and weather window. See the linked guide for setup."),setup,guide].filter(Boolean).join("\n");
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Ronaldo Li//Fish Watch//EN","CALSCALE:GREGORIAN",...future.flatMap(window=>{const reminder=Math.min(lead,Math.max(0,Math.floor((window.start-now)/60000)));return ["BEGIN:VEVENT",`UID:fish-${fish.id}-${window.start}@ronaldoli.com`,`DTSTAMP:${stamp(now)}`,`DTSTART:${stamp(window.start)}`,`DTEND:${stamp(window.end)}`,`SUMMARY:${escape(prey?`${name} · ${zh?"前置":"Setup"}`:name)}`,`LOCATION:${escape(zh?fish.spotZh:fish.spot)}`,`DESCRIPTION:${escape(description)}`,`URL:${guide}`,"BEGIN:VALARM",`TRIGGER:-PT${reminder}M`,"ACTION:DISPLAY",`DESCRIPTION:${escape(name)}`,"END:VALARM","END:VEVENT"]; }),"END:VCALENDAR"];
  return lines.map(fold).join("\r\n")+"\r\n";
}
