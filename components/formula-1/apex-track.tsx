import {apexGeometry,apexPosition,type ApexRace} from "@/lib/apex-circuit";
import s from "./apex-circuit.module.css";
export function ApexTrack({race,ghost=null,label}:{race:ApexRace;ghost?:number|null;label:string}){
  const geometry=apexGeometry(race.setup.track),start=apexPosition(geometry,0);
  return <svg viewBox="0 0 1000 640" role="img" aria-label={label} className={s.track}>
    <rect width="1000" height="640" fill="#101f27"/><path d="M-20 560 Q290 410 450 600 T1040 540" fill="none" stroke="#173c4b" strokeWidth="68"/>
    {[120,260,410,580,750,900].map((x,i)=><g key={x} opacity=".45"><rect x={x} y={i%2?35:580} width="65" height="18" rx="3" fill="#69858b"/><path d={`M${x} ${i%2?42:587}h65`} stroke="#a7c4c6" strokeWidth="2"/></g>)}
    <path d={geometry.path} fill="none" stroke="#39545c" strokeWidth="74" strokeLinejoin="round"/><path d={geometry.path} fill="none" stroke="#d2d5cb" strokeWidth="59"/><path d={geometry.path} fill="none" stroke="#d56d66" strokeWidth="59" strokeDasharray="14 14"/><path d={geometry.path} fill="none" stroke="#263239" strokeWidth="49"/><path d={geometry.path} fill="none" stroke="#93a5a4" strokeWidth="1" strokeDasharray="4 14" opacity=".55"/>
    <g transform={`translate(${start.x} ${start.y}) rotate(${start.angle*180/Math.PI})`}><path d="M0-25V25M6-25V25" stroke="#fff" strokeWidth="3" strokeDasharray="4 4"/></g>
    <text x="500" y="330" textAnchor="middle" fill="#d3e3e6" fontSize="26" fontFamily="monospace" letterSpacing="8">APEX / CIRCUIT</text><text x="500" y="360" textAnchor="middle" fill="#95b2b8" fontSize="14" fontFamily="monospace">LJL · ORIGINAL CIRCUITS</text>
    {ghost!==null?<g transform={`translate(${apexPosition(geometry,ghost).x} ${apexPosition(geometry,ghost).y}) rotate(${apexPosition(geometry,ghost).angle*180/Math.PI})`} opacity=".5"><rect x="-16" y="-7" width="32" height="14" rx="5" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="3 2"/></g>:null}
    {race.cars.map((car,i)=>{const p=apexPosition(geometry,car.distance),lane=(i%3-1)*11;return <g key={car.id} transform={`translate(${p.x-Math.sin(p.angle)*lane} ${p.y+Math.cos(p.angle)*lane}) rotate(${p.angle*180/Math.PI})`} opacity={car.finish!==null?.65:1}><title>{car.name}</title><rect x="-13" y="-11" width="8" height="5" rx="1" fill="#080c11"/><rect x="-13" y="6" width="8" height="5" rx="1" fill="#080c11"/><rect x="7" y="-11" width="7" height="5" rx="1" fill="#080c11"/><rect x="7" y="6" width="7" height="5" rx="1" fill="#080c11"/><path d="M-18-8H-12V-5H5L16-3V3L5 5H-12V8H-18Z" fill={car.colour} stroke="#142027" strokeWidth="1"/><rect x="-4" y="-3" width="9" height="6" rx="3" fill="#11212c"/><path d="M14-10V10" stroke={car.colour} strokeWidth="4"/>{car.human?<circle cx="-5" cy="0" r="2" fill="#fff"/>:null}</g>;})}
  </svg>;
}

