"use client";
import { useState } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import type { Locale } from "@/lib/site";

const towns = [
  ["Asia/Shanghai","北京","Beijing"],
  ["America/Indiana/Indianapolis","布卢明顿","Bloomington"],
  ["America/New_York","伊萨卡","Ithaca"],
  ["Asia/Singapore","新加坡","Singapore"]
];
function stamp(ms:number){
  return new Date(ms).toISOString().replaceAll("-","").replaceAll(":","").slice(0,15)+"Z";
}

export function CityClock({epoch,locale}:{epoch:number;locale:Locale}){
  const [target,setTarget]=useState<number|null>(null);
  const [open,show]=useState(false);
  const zh=locale==="zh",at=target??epoch;
  const places=[[Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC","你所在的时区","Your zone"],...towns];
  function keep(){
    const data=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Ronaldo Li//City Clock//EN","BEGIN:VEVENT",
      "UID:"+stamp(at)+"-clock@ronaldoli.com","DTSTAMP:"+stamp(epoch),"DTSTART:"+stamp(at),
      "DTEND:"+stamp(at+1800000),"SUMMARY:"+(zh?"跨时区时间安排":"Time across cities"),"CLASS:PRIVATE","END:VEVENT","END:VCALENDAR",""];
    saveBrowserFile(data.join("\r\n"),"city-time.ics","text/calendar;charset=utf-8");
  }
  if(!epoch)return null;
  return <details className="city-clock" onToggle={e=>show(e.currentTarget.open)}>
    <summary>{zh?"对照四座城市的时间":"Compare time across four cities"}</summary>
    {open&&<>
      <div className="city-clock-grid">{places.map(([timeZone,cn,en],i)=>{
        const t=new Intl.DateTimeFormat(zh?"zh-CN":"en-GB",{timeZone,hourCycle:"h23",hour:"2-digit",minute:"2-digit"}).format(at);
        const d=new Intl.DateTimeFormat(zh?"zh-CN":"en-GB",{timeZone,weekday:"short",month:"short",day:"numeric"}).format(at);
        return <div key={i}><span>{zh?cn:en}</span><strong>{t}</strong><small>{d}</small></div>;
      })}</div>
      <div className="city-clock-controls">
        <button onClick={()=>setTarget(at-3600000)}>−1 h</button>
        <button onClick={()=>setTarget(at+3600000)}>+1 h</button>
        <button onClick={()=>setTarget(null)}>{zh?"回到现在":"Now"}</button>
        <button onClick={keep}>{zh?"存到日历 · 30 分钟":"Calendar · 30 min"} ↓ ICS</button>
      </div>
      <p>{zh?"保存的是个人日历文件，不会向任何人发送邀请。":"The file creates a personal calendar entry. No invitation is sent."}</p>
    </>}
  </details>;
}
