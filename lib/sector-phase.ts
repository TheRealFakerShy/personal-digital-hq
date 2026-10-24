import type {AnalysisLap} from "@/lib/race-analysis";
import {telemetryWindowRange} from "@/lib/telemetry-window";
import {csvRow} from "@/lib/csv-row";
export type PhaseSector=1|2|3;
export const validPhase=(sector:number,percent:number)=>[1,2,3].includes(sector)&&Number.isFinite(percent)&&percent>=0&&percent<=100;
const validSignal=(s:number[])=>s.length===5&&s.every(Number.isFinite)&&s[1]>=0&&s[1]<=400&&s[2]>=0&&s[2]<=100&&[0,100].includes(s[3])&&Number.isInteger(s[4])&&s[4]>=0&&s[4]<=8;
export function sectorPhaseTrace(lap:AnalysisLap,sector:PhaseSector){
 if(!validPhase(sector,0))return null;
 const range=telemetryWindowRange(lap,{sector,from:0,to:100});
 if(!range||!lap.samples.every((s,i)=>Number.isFinite(s[0])&&s[0]>=0&&s[0]<=lap.duration&&(!i||s[0]>lap.samples[i-1][0])))return null;
 return {...range,points:lap.samples.flatMap((sample,index)=>sample[0]>=range.start&&sample[0]<=range.end&&validSignal(sample)?[{sample,index,percent:(sample[0]-range.start)/(range.end-range.start)*100}]:[])};
}
export function sectorPhasePoint(lap:AnalysisLap,sector:PhaseSector,percent:number){
 if(!validPhase(sector,percent))return null;const trace=sectorPhaseTrace(lap,sector);if(!trace)return null;
 const requested=trace.start+(trace.end-trace.start)*percent/100;
 // Select an observed point within the sector, at most one second away; later wins an exact tie.
 const closest=trace.points.reduce<typeof trace.points[number]|null>((best,point)=>!best||Math.abs(point.sample[0]-requested)<=Math.abs(best.sample[0]-requested)?point:best,null);
 return {...trace,requested,observed:closest&&Math.abs(closest.sample[0]-requested)<=1?{...closest,offset:closest.sample[0]-requested}:null};
}
export function sectorPhaseBrakes(lap:AnalysisLap,sector:PhaseSector){
 const trace=sectorPhaseTrace(lap,sector);return trace?.points.filter(point=>{const previous=lap.samples[point.index-1];return point.sample[3]===100&&previous&&validSignal(previous)&&previous[3]===0&&point.sample[0]-previous[0]<=2;})??[];
}
export function sectorPhaseCsv(laps:readonly AnalysisLap[],sector:PhaseSector,percent:number){
 if(!validPhase(sector,percent))throw new RangeError("Invalid sector phase");
 const number=(value:number|undefined)=>value===undefined?"":Number(value.toFixed(9));
 return ["# LJL sector time phase v1; each lap uses its own sector duration; not distance alignment; nearest observed point within sector and <=1s; no interpolated signals",csvRow(["driver","lap","lap_start_utc","sector","sector_time_percent","requested_elapsed_s","sample_elapsed_s","sample_offset_s","speed_kmh","throttle_percent","brake_0_100","gear"]),...laps.map(lap=>{const point=sectorPhasePoint(lap,sector,percent),sample=point?.observed?.sample;return csvRow([lap.code,lap.lap,lap.start,sector,number(percent),number(point?.requested),sample?.[0]??"",number(point?.observed?.offset),sample?.[1]??"",sample?.[2]??"",sample?.[3]??"",sample?.[4]??""]);})].join("\r\n")+"\r\n";
}
