import { cities, forecastUrl, parseForecast, type City, type CityForecast, type CityId, type FamiliarCityId, type Forecast, type Provider } from "@/lib/city-observatory";
import saved from "@/lib/city-forecast-snapshot.json";
export const citySnapshot = Object.fromEntries(cities.map(city=>[city.id,Object.fromEntries((["weather","air"] as const).map(provider=>{const entry=saved[city.id as FamiliarCityId][provider];return[provider,parseForecast(entry.data,provider,entry.fetchedAt,"saved")];}))])) as Record<CityId,CityForecast>;
const cache=new Map<string,Forecast>();
let cooldownUntil=0;
export type FeedResult={city:CityId;provider:Provider;forecast?:Forecast;cached?:boolean;error?:"unavailable"|"limited"};
export async function readCityForecast(city:City,provider:Provider,signal:AbortSignal):Promise<FeedResult>{
  const key=`${city.id}:${city.latitude}:${city.longitude}:${provider}`,previous=cache.get(key);
  if(previous&&Date.now()-Date.parse(previous.fetchedAt)<30*60*1000&&previous.time[23]*1000>Date.now())return{city:city.id,provider,forecast:previous,cached:true};
  if(Date.now()<cooldownUntil)return{city:city.id,provider,error:"limited"};
  const controller=new AbortController(),abort=()=>controller.abort();
  signal.addEventListener("abort",abort,{once:true});
  if(signal.aborted)controller.abort();
  const timer=setTimeout(abort,10000);
  try{
    const response=await fetch(forecastUrl(city,provider),{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer"});
    if(response.status===429){cooldownUntil=Date.now()+60000;return{city:city.id,provider,error:"limited"};}
    if(!response.ok)throw new Error("Provider unavailable");
    const forecast=parseForecast(await response.json(),provider,new Date().toISOString(),"live");
    if(Math.abs(forecast.latitude-city.latitude)>1.5||Math.min(Math.abs(forecast.longitude-city.longitude),360-Math.abs(forecast.longitude-city.longitude))>1.5)throw new Error("Unexpected model location");
    if(forecast.time[0]*1000>Date.now()+2*3600000||forecast.time[23]*1000<Date.now())throw new Error("Outdated forecast");
    if(signal.aborted)throw new Error("Aborted");
    cache.set(key,forecast);if(cache.size>48)cache.delete(cache.keys().next().value!);return{city:city.id,provider,forecast,cached:false};
  }catch{return{city:city.id,provider,error:"unavailable"};}
  finally{clearTimeout(timer);signal.removeEventListener("abort",abort);}
}
