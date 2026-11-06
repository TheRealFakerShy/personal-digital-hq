import type {Locale} from "@/lib/site";

export const meetCities=[
 {id:"singapore",en:"Singapore",zh:"新加坡",zone:"Asia/Singapore"},
 {id:"beijing",en:"Beijing",zh:"北京",zone:"Asia/Shanghai"},
 {id:"hangzhou",en:"Hangzhou",zh:"杭州",zone:"Asia/Shanghai"},
 {id:"chengdu",en:"Chengdu",zh:"成都",zone:"Asia/Shanghai"},
 {id:"ithaca",en:"Ithaca",zh:"伊萨卡",zone:"America/New_York"},
 {id:"bloomington",en:"Bloomington",zh:"布卢明顿",zone:"America/Indiana/Indianapolis"},
 {id:"new-york",en:"New York",zh:"纽约",zone:"America/New_York"},
 {id:"london",en:"London",zh:"伦敦",zone:"Europe/London"},
 {id:"los-angeles",en:"Los Angeles",zh:"洛杉矶",zone:"America/Los_Angeles"},
 {id:"delhi",en:"New Delhi",zh:"新德里",zone:"Asia/Kolkata"},
 {id:"kathmandu",en:"Kathmandu",zh:"加德满都",zone:"Asia/Kathmandu"},
 {id:"adelaide",en:"Adelaide",zh:"阿德莱德",zone:"Australia/Adelaide"},
 {id:"tokyo",en:"Tokyo",zh:"东京",zone:"Asia/Tokyo"},
 {id:"berlin",en:"Berlin",zh:"柏林",zone:"Europe/Berlin"},
 {id:"sydney",en:"Sydney",zh:"悉尼",zone:"Australia/Sydney"},
] as const;
export type MeetCityId=typeof meetCities[number]["id"];
export type MeetMember={city:MeetCityId;from:number;until:number};
export type MeetState={date:string;duration:number;slot:number;members:MeetMember[]};
export const meetDurations=[15,30,45,60,90,120] as const;
export const meetDefault:MeetState={date:"2026-11-07",duration:60,slot:80,members:[
 {city:"singapore",from:1080,until:1380},{city:"beijing",from:1080,until:1380},
 {city:"ithaca",from:420,until:720},{city:"bloomington",from:420,until:720},
]};
export const meetPresets=[
 {id:"study",en:"Cities along the way",zh:"求学与生活中的城市",state:meetDefault},
 {id:"fractional",en:"Half-hours and quarter-hours",zh:"半小时与 45 分钟时差",state:{date:"2026-11-07",duration:60,slot:48,members:[{city:"singapore",from:540,until:1080},{city:"delhi",from:540,until:1080},{city:"kathmandu",from:540,until:1080},{city:"adelaide",from:540,until:1080}]} as MeetState},
 {id:"spring",en:"New York: spring forward",zh:"纽约：春季跳时",state:{date:"2026-03-08",duration:60,slot:58,members:[{city:"singapore",from:720,until:1080},{city:"new-york",from:60,until:240},{city:"london",from:240,until:600}]} as MeetState},
 {id:"autumn",en:"New York: autumn repeat",zh:"纽约：秋季回拨",state:{date:"2026-11-01",duration:60,slot:54,members:[{city:"singapore",from:720,until:1080},{city:"new-york",from:0,until:240},{city:"london",from:240,until:600}]} as MeetState},
];
export const meetCity=(id:MeetCityId)=>meetCities.find(city=>city.id===id)!;
const formatters=new Map<string,Intl.DateTimeFormat>();
export function localParts(timestamp:number,zone:string){
  let format=formatters.get(zone);
  if(!format){format=new Intl.DateTimeFormat("en-GB",{timeZone:zone,calendar:"gregory",numberingSystem:"latn",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});formatters.set(zone,format);}
  const parts=Object.fromEntries(format.formatToParts(timestamp).map(p=>[p.type,p.value]));
  const year=Number(parts.year),month=Number(parts.month),day=Number(parts.day),hour=Number(parts.hour),minute=Number(parts.minute);
  return {date:`${parts.year}-${parts.month}-${parts.day}`,minute:hour*60+minute,offset:(Date.UTC(year,month-1,day,hour,minute)-Math.floor(timestamp/60000)*60000)/60000};
}
export function validMeetDate(value:string){
 if(!/^20(?:2\d|3\d|40)-\d{2}-\d{2}$/.test(value))return false;
 const date=new Date(value+"T00:00:00Z");
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
export function referenceStart(date:string){
 const utc=Date.parse(date+"T00:00:00Z");
 return utc-localParts(utc,"Asia/Singapore").offset*60000;
}
export const minuteText=(minute:number)=>String(Math.floor(minute/60)).padStart(2,"0")+":"+String(minute%60).padStart(2,"0");
export function parseMinute(raw:string){
 if(!/^\d{2}:\d{2}$/.test(raw))return null;
 const [h,m]=raw.split(":").map(Number);
 return h<24&&m<60&&m%15===0?h*60+m:null;
}
export function inWindow(minute:number,member:MeetMember){
 if(member.from===member.until)return false;
 return member.from<member.until?minute>=member.from&&minute<member.until:minute>=member.from||minute<member.until;
}
export function offsetText(offset:number){
 return "UTC"+(offset<0?"−":"+")+minuteText(Math.abs(offset));
}
export function meetPlan(state:MeetState){
 const start=referenceStart(state.date),steps=state.duration/15;
 const tracks=state.members.map(member=>{
   const zone=meetCity(member.city).zone;
   const parts=Array.from({length:97},(_,i)=>localParts(start+i*900000,zone));
   return {member,parts,available:parts.slice(0,96).map(p=>inWindow(p.minute,member))};
 });
 const candidates=Array.from({length:97-steps},(_,index)=>{
   const inside=tracks.map(t=>t.available.slice(index,index+steps).every(Boolean));
   return {index,start:start+index*900000,end:start+(index+steps)*900000,inside,covered:inside.filter(Boolean).length};
 });
 const selected=candidates[Math.min(state.slot,candidates.length-1)];
 const matches=candidates.filter(c=>c.covered===state.members.length);
 return {start,tracks,candidates,selected,matches};
}
export type MeetPlan=ReturnType<typeof meetPlan>;
export function encodeMeet(s:MeetState){return ["1",s.date,s.duration,s.slot,s.members.map(m=>[m.city,m.from,m.until].join(",")).join(";")].join("|");}
export function decodeMeet(raw:string):{state:MeetState;invalid:boolean}{
 const value=new URLSearchParams(raw).get("meet");
 const fallback=()=>({state:structuredClone(meetDefault),invalid:true});
 if(value===null)return {state:structuredClone(meetDefault),invalid:false};
 if(value.length>1000)return fallback();
 const parts=value.split("|");
 if(parts.length!==5||parts[0]!=="1"||!validMeetDate(parts[1])||!/^\d+$/.test(parts[2])||!/^\d+$/.test(parts[3]))return fallback();
 const duration=Number(parts[2]),slot=Number(parts[3]);
 if(!(meetDurations as readonly number[]).includes(duration)||slot<0||slot>96-duration/15)return fallback();
 const rows=parts[4].split(";");
 if(rows.length<2||rows.length>4)return fallback();
 const members:MeetMember[]=[];
 for(const row of rows){
   const p=row.split(",");
   if(p.length!==3||!meetCities.some(c=>c.id===p[0])||!/^\d+$/.test(p[1])||!/^\d+$/.test(p[2]))return fallback();
   const from=Number(p[1]),until=Number(p[2]);
   if(from<0||until<0||from>1425||until>1425||from%15||until%15||members.some(m=>m.city===p[0]))return fallback();
   members.push({city:p[0] as MeetCityId,from,until});
 }
 return {state:{date:parts[1],duration,slot,members},invalid:false};
}
export function slotLines(state:MeetState,locale:Locale){
 const zh=locale==="zh",plan=meetPlan(state),slot=plan.selected;
 return plan.tracks.map((track,i)=>{
  const city=meetCity(track.member.city),first=localParts(slot.start,city.zone),last=localParts(slot.end,city.zone);
  return city[locale]+": "+first.date+" "+minuteText(first.minute)+" ("+offsetText(first.offset)+") → "+last.date+" "+minuteText(last.minute)+" ("+offsetText(last.offset)+") · "+(slot.inside[i]?(zh?"可用":"Available"):(zh?"超出可用时段":"Outside window"));
 });
}
export function meetMemo(state:MeetState,locale:Locale,title:string){
 const zh=locale==="zh",plan=meetPlan(state);
 return ["# "+(title.trim()||(zh?"跨城时间对照":"Cross-city time comparison")),
   (zh?"参照日期（新加坡）":"Reference date (Singapore)")+": "+state.date,
   (zh?"实际经过时间":"Elapsed duration")+": "+state.duration+(zh?" 分钟":" min"),
   "UTC: "+new Date(plan.selected.start).toISOString()+" → "+new Date(plan.selected.end).toISOString(),
   ...slotLines(state,locale),
   "",zh?"## 每日可用时段":"## Daily availability windows",
   ...state.members.map(m=>meetCity(m.city)[locale]+": "+minuteText(m.from)+"–"+minuteText(m.until)),
   "",zh?"可用时段每天重复；起止相同表示无可用时段。按 15 分钟格逐格检查整个会面。示例窗口由本站设定，未读取个人日历。转换采用运行环境的时区数据。":"Windows repeat daily; equal endpoints mean no availability. The entire meeting is checked in 15-minute cells. Example windows are website-authored; no personal calendar is read. Conversions use the runtime’s time-zone data.",
   "https://www.ronaldoli.com"+(zh?"/zh":"")+"/life/time-bridge?meet="+encodeURIComponent(encodeMeet(state))+"#meet-lab-title",
 ].join("\n");
}
const utcStamp=(ms:number)=>new Date(ms).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
export function calendarText(value:string){
 return value.replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
}
export function foldCalendarLine(line:string){
 const output:string[]=[];let current="",bytes=0;
 for(const character of line){
   const width=new TextEncoder().encode(character).length;
   if(bytes+width>75){output.push(current);current=" "+character;bytes=1+width;}
   else{current+=character;bytes+=width;}
 }
 output.push(current);return output.join("\r\n");
}
export function meetingCalendar(state:MeetState,locale:Locale,title:string,createdAt=Date.now()){
 const plan=meetPlan(state),slot=plan.selected;
 const summary=Array.from((title.trim()||(locale==="zh"?"跨城时间对照":"Cross-city time comparison")).replace(/[\u0000-\u001f\u007f]/g," ")).slice(0,120).join("");
 const description=slotLines(state,locale).join("\n")+"\n"+(locale==="zh"?"本站跨城时间工作台；可用时段为输入假设。":"Ronaldo Li cross-city time planner; availability windows are input assumptions.");
 const uid="cross-city-"+slot.start+"-"+state.duration+"-"+state.members.map(m=>m.city).join("-")+"@ronaldoli.com";
 return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Ronaldo Li//Cross-city time planner//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+uid,"DTSTAMP:"+utcStamp(createdAt),"DTSTART:"+utcStamp(slot.start),"DTEND:"+utcStamp(slot.end),"SUMMARY:"+calendarText(summary),"DESCRIPTION:"+calendarText(description),"END:VEVENT","END:VCALENDAR"].map(foldCalendarLine).join("\r\n")+"\r\n";
}
export function meetingCsv(state:MeetState){
 const plan=meetPlan(state);
 const headers=["utc_start","utc_end","covered","cities",...state.members.flatMap(m=>{const name=meetCity(m.city).en;return [name+" zone",name+" local start",name+" local end",name+" daily window",name+" full slot covered"];})];
 const rows=[headers,...plan.candidates.map(c=>[new Date(c.start).toISOString(),new Date(c.end).toISOString(),String(c.covered),String(state.members.length),...state.members.flatMap((m,index)=>{
   const city=meetCity(m.city),first=localParts(c.start,city.zone),last=localParts(c.end,city.zone);
   return [city.zone,first.date+" "+minuteText(first.minute)+" "+offsetText(first.offset),last.date+" "+minuteText(last.minute)+" "+offsetText(last.offset),minuteText(m.from)+"-"+minuteText(m.until),String(c.inside[index])];
 })])];
 return rows.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(",")).join("\r\n")+"\r\n";
}
