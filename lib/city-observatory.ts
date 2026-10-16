import type { Locale } from "@/lib/site";

export type City = {id:string;en:string;zh:string;latitude:number;longitude:number;timeZone:string;country?:string;region?:string;countryCode?:string;population?:number;context?:Record<Locale,string>;href?:string};
export const cities = [
  { id:"singapore", en:"Singapore", zh:"新加坡", latitude:1.35, longitude:103.82, timeZone:"Asia/Singapore", context:{en:"My Singapore chapter: study, long walks and everyday questions.",zh:"在新加坡读书、走路，记录日常里的大小问题。"}, href:"/life/notes/singapore-on-foot" },
  { id:"beijing", en:"Beijing", zh:"北京", latitude:39.90, longitude:116.40, timeZone:"Asia/Shanghai", context:{en:"A question about haze led back to Beijing’s air-quality history.",zh:"从灰蒙蒙的天空，聊到北京空气质量的历史变化。"}, href:"/life/notes/a-grey-sky-and-a-longer-question" },
  { id:"ithaca", en:"Ithaca", zh:"伊萨卡", latitude:42.44, longitude:-76.50, timeZone:"America/New_York", context:{en:"Cornell: systems engineering, community needs and a school design.",zh:"康奈尔大学：系统工程、社区需求与学校设计。"}, href:"/work/sustainable-education" },
  { id:"bloomington", en:"Bloomington", zh:"布卢明顿", latitude:39.17, longitude:-86.53, timeZone:"America/Indiana/Indianapolis", context:{en:"Indiana University: informatics and the connection between people and technology.",zh:"印第安纳大学：从信息学出发，理解人与技术的关系。"}, href:"/work#learning-network" },
  { id:"hangzhou", en:"Hangzhou", zh:"杭州", latitude:30.27, longitude:120.16, timeZone:"Asia/Shanghai", context:{en:"Work at Huizhi: turning requests into usable fields, rules and acceptance criteria.",zh:"在慧智的工作经历：把业务需求整理成字段、规则和验收标准。"}, href:"/work/requirements-to-rules" },
  { id:"chengdu", en:"Chengdu", zh:"成都", latitude:30.57, longitude:104.07, timeZone:"Asia/Shanghai", context:{en:"My time at Chengdu Zhonghuan: operations, process improvement and business development.",zh:"成都中寰经历：运营、流程优化与业务拓展。"}, href:"/about#about-background-heading" },
] as const satisfies readonly City[];
export type FamiliarCityId = typeof cities[number]["id"];
export type CityId = City["id"];
export const metrics = [
  {id:"temperature_2m",provider:"weather",unit:"°C",en:"Temperature",zh:"气温",range:[-100,65]},
  {id:"precipitation_probability",provider:"weather",unit:"%",en:"Precipitation probability",zh:"降水概率",range:[0,100]},
  {id:"pm2_5",provider:"air",unit:"μg/m³",en:"PM₂.₅",zh:"PM₂.₅",range:[0,100000]},
  {id:"pm10",provider:"air",unit:"μg/m³",en:"PM₁₀",zh:"PM₁₀",range:[0,100000]},
  {id:"ozone",provider:"air",unit:"μg/m³",en:"Ozone · O₃",zh:"臭氧 · O₃",range:[0,100000]},
  {id:"nitrogen_dioxide",provider:"air",unit:"μg/m³",en:"Nitrogen dioxide · NO₂",zh:"二氧化氮 · NO₂",range:[0,100000]},
] as const;
export type Metric = typeof metrics[number];
export type MetricId = Metric["id"];
export type Provider = Metric["provider"];
export type Forecast = {time:number[]; values:Partial<Record<MetricId,(number|null)[]>>; fetchedAt:string; latitude:number; longitude:number; source:"saved"|"live"|"unloaded"};
export type CityForecast = Record<Provider,Forecast>;
export function forecastUrl(city:City,provider:Provider){const url=new URL(provider==="air"?"https://air-quality-api.open-meteo.com/v1/air-quality":"https://api.open-meteo.com/v1/forecast");url.search=new URLSearchParams({latitude:String(city.latitude),longitude:String(city.longitude),hourly:metrics.filter(m=>m.provider===provider).map(m=>m.id).join(","),forecast_hours:"24",timeformat:"unixtime",timezone:"GMT",...(provider==="air"?{domains:"cams_global"}:{})}).toString();return url.href;}
export function parseForecast(raw:unknown,provider:Provider,fetchedAt:string,source:Forecast["source"]):Forecast{
  if(!raw||typeof raw!=="object")throw new Error("Invalid forecast");
  const d=raw as Record<string,unknown>,hourly=d.hourly as Record<string,unknown>|undefined,units=d.hourly_units as Record<string,unknown>|undefined;
  const time=hourly?.time;
  if(d.utc_offset_seconds!==0||units?.time!=="unixtime"||!Array.isArray(time)||time.length!==24||!time.every((t,i)=>Number.isSafeInteger(t)&&t>0&&(i===0||t-time[i-1]===3600))||!Number.isFinite(Date.parse(fetchedAt)))throw new Error("Invalid time axis");
  const latitude=d.latitude,longitude=d.longitude;
  if(typeof latitude!=="number"||typeof longitude!=="number"||!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)throw new Error("Invalid coordinates");
  const values:Forecast["values"]={};
  for(const metric of metrics.filter(m=>m.provider===provider)){
    const series=hourly?.[metric.id];
    if(units?.[metric.id]!==metric.unit||!Array.isArray(series)||series.length!==time.length||!series.every(v=>v===null||typeof v==="number"&&Number.isFinite(v)&&v>=metric.range[0]&&v<=metric.range[1]))throw new Error("Invalid series");
    values[metric.id]=series;
  }
  return{time,values,fetchedAt,latitude,longitude,source};
}
export function cityTime(timestamp:number,city:City,locale:Locale,withDate=true){return new Intl.DateTimeFormat(locale==="zh"?"zh-CN":"en-GB",{timeZone:city.timeZone,...(withDate?{month:"short",day:"numeric"}:{}),hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(timestamp);}
export function valueAt(forecast:Forecast,metric:MetricId,time:number){const i=forecast.time.indexOf(time);return i<0?null:forecast.values[metric]?.[i]??null;}
export function commonTimes(a:Forecast,b:Forecast){return a.time.filter(t=>b.time.includes(t));}
export function displayValue(value:number|null){return value===null?"—":new Intl.NumberFormat("en-GB",{maximumFractionDigits:1}).format(value);}
export function forecastCsv(a:City,b:City,data:Record<CityId,CityForecast>,metric:Metric){
  const left=data[a.id][metric.provider],right=data[b.id][metric.provider];
  const quote=(s:string)=>`"${(/^[=+@\t\r-]/.test(s)&&! /^-?\d+(?:\.\d+)?$/.test(s)?"'":"")+s.replaceAll('"','""')}"`;
  const label=(city:City)=>`${city.en}${city.region||city.country?` (${[city.region,city.country].filter(Boolean).join(" / ")})`:""}`;
  const rows=[["UTC",`${label(a)} local time`,`${label(b)} local time`,`${label(a)} ${metric.id} (${metric.unit})`,`${label(b)} ${metric.id} (${metric.unit})`,`${a.en} source`,`${b.en} source`,`${a.en} fetched at`,`${b.en} fetched at`,"Provider / licence"],...commonTimes(left,right).map(t=>[new Date(t*1000).toISOString(),cityTime(t*1000,a,"en"),cityTime(t*1000,b,"en"),valueAt(left,metric.id,t)?.toString()??"",valueAt(right,metric.id,t)?.toString()??"",left.source,right.source,left.fetchedAt,right.fetchedAt,`${metric.provider==="air"?"CAMS via ":""}Open-Meteo / CC BY 4.0`])];
  return rows.map(row=>row.map(quote).join(",")).join("\r\n");
}
