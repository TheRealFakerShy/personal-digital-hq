"use client";
import { useState } from "react";
import { annualReduction, beijingAnnual, citySources } from "@/lib/city-reading";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";

export function AirReadingDesk({locale}:{locale:Locale}){
  const zh=locale==="zh",ready=useHydrated(),[period,setPeriod]=useState(0);
  const readings=zh?[
    ["1 小时 PM₂.₅","看近期变化","浓度，单位是微克／立方米。NEA 分北、南、东、西、中五区发布，适合观察一天之内的变化。"],
    ["24 小时 PSI","看综合指数","PSI 是根据多种污染物计算的指数。它的数值和 PM₂.₅ 浓度使用不同口径，阅读时先确认指标与时间范围。"],
    ["PM₂.₅ 年均值","看多年变化","把同一座城市不同年份的年均浓度放在一起，更适合讨论长期变化。下面保留北京两个已公布年份的数值。"],
  ]:[
    ["1-hour PM₂.₅","Short-term variation","A concentration in micrograms per cubic metre. NEA reports five regions: north, south, east, west and central. It shows changes within the day."],
    ["24-hour PSI","A composite index","PSI is an index derived from several pollutants. Its numbers have a different basis from PM₂.₅ concentrations. Check the measure and averaging period first."],
    ["Annual PM₂.₅","Change over years","Annual mean concentrations for the same city are a more useful basis for discussing long-term change. The two published Beijing observations appear below."],
  ];
  return <section className="air-reading-desk" aria-labelledby="air-reading-title"><p className="eyebrow">READ THE MEASURE / THEN THE NUMBER</p><h2 id="air-reading-title">{zh?"先把读数读明白。":"Read the measure first."}</h2><div className="air-periods" aria-label={zh?"选择时间尺度":"Choose an averaging period"}>{readings.map(([name],i)=><button type="button" key={name} aria-pressed={period===i} disabled={!ready} onClick={()=>setPeriod(i)}>{name}</button>)}</div><div className="air-period-copy" aria-live="polite"><h3>{readings[period][1]}</h3><p>{readings[period][2]}</p></div><noscript><p>{zh?"PM₂.₅ 浓度、PSI 指数和年均浓度使用不同的指标或时间范围。下方展示的是历史年均值。":"PM₂.₅ concentrations, PSI and annual means use different measures or periods. The chart below shows historical annual means."}</p></noscript>
    <figure className="air-annual"><figcaption>{zh?"北京 PM₂.₅ 年均浓度":"Beijing · annual mean PM₂.₅"}<span>µg/m³ / 2013 → 2024</span></figcaption><div className="air-annual-chart" aria-hidden="true">{beijingAnnual.map(item=><div key={item.year}><strong>{item.value}</strong><i style={{height:`${item.value*1.9}px`}}/><span>{item.year}</span></div>)}</div><table><caption className="sr-only">{zh?"两个年份的原始数值":"The two published observations"}</caption><thead><tr><th scope="col">{zh?"年份":"Year"}</th><th scope="col">PM₂.₅ / µg/m³</th></tr></thead><tbody>{beijingAnnual.map(item=><tr key={item.year}><th scope="row">{item.year}</th><td>{item.value}</td></tr>)}</tbody></table><p className="air-reduction"><strong>{annualReduction.toFixed(1)}%</strong><span>{zh?"2013 至 2024 年的降幅":"Reduction from 2013 to 2024"}</span></p><p className="air-annual-caption">{zh?"仅展示两个已公布年份。来源：北京市生态环境局 2024 年空气质量新闻发布会。":"Two published annual observations. Source: Beijing Municipal Ecology and Environment Bureau’s press briefing on 2024 air quality."}</p></figure>
    <div className="air-source-links"><a href={citySources.nea} target="_blank" rel="noreferrer">{zh?"查看新加坡官方实时看板":"Singapore’s official current readings"} ↗</a><a href={citySources.definitions} target="_blank" rel="noreferrer">{zh?"NEA：怎样理解这些指标（英文）":"NEA: understand the measures"} ↗</a><a href={citySources.beijing} target="_blank" rel="noreferrer">{zh?"北京：阅读原始发布会记录":"Beijing: read the source briefing"} ↗</a></div>
  </section>;
}
