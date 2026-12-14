import { films, evaluate, type Shot } from "@/lib/reel";
import s from "./reel.module.css";

const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
const navy="#10162b", steel="#273554", cream="#fff1ca";
function Skyline({ink}:{ink:string}){
  return <>
    <circle cx="562" cy="174" r="94" fill={ink} opacity=".14"/>
    <circle cx="562" cy="174" r="76" fill={ink}/>
    <path d="M0 228 Q96 103 190 195 T425 194 T720 154 V400H0" fill="#343356" opacity=".66"/>
    {seq(23).map(i=>{
      const h=44+(i*79)%125;
      return <g key={i} transform={`translate(${i*33-14} ${295-h})`}>
        <path d={`M0 ${h}V0H32V${h}`} fill={i%3?steel:"#202643"}/>
        <path d="M8 0V-9H18V0 M12 -9V-26" stroke={steel} strokeWidth="2" fill={steel}/>
        {seq(8).map(j=><rect key={j} x={5+j%2*12} y={7+Math.floor(j/2)*10} width="7" height="3" fill={ink} opacity={(i*23+j*3)%7/9}/>)}
      </g>;
    })}
    <rect y="282" width="720" height="122" fill={navy}/>
    {seq(96).map(i=><path key={i} stroke={ink} opacity=".19" d={`M${i*97%720} ${295+(i*67)%108}h${8+(i*7)%43}`}/>)}
  </>;
}

function Coffee({a,b}:Shot){
  const count=Math.max(0,a-2*b);
  return <g>
    <path d="M0 30H368V322H0" fill={navy}/>
    <path d="M0 111H345V310H0" fill="#753b37"/>
    <path d="M0 119H329V278H0" fill="#f6a864"/>
    {seq(4).map(i=><g key={i} transform={`translate(${i*80+40} 115)`}>
      <path d="M0 0V34M-16 48L-7 32H7L16 48" fill={navy} stroke={navy} strokeWidth="3"/>
      <path d="M-15 49H15L40 111H-40Z" fill={cream} opacity=".3"/>
      <path d="M-24 109H29V119H-24" fill="#a35035"/>
      {i<b?<g fill={steel}><circle cy="78" r="14"/><path d="M-22 117Q-21 91 0 91T23 117"/></g>:null}
      <path d="M-34 0V124" stroke="#5a2e37" strokeWidth="6"/>
    </g>)}
    <path d="M0 230H350V247H0 M0 293H350V325H0" fill={navy}/>
    <path d="M0 236H343M0 311H337" stroke="#ffa067" strokeWidth="3"/>
    <path d="M0 80H370L393 124H0" fill="#c04b43"/>
    {seq(9).map(i=><path key={i} d={`M${i*43} 80h19l22 44h-19Z`} fill={cream}/>)}
    <text x="32" y="67" fontFamily="monospace" fontSize="28" fontWeight="bold" letterSpacing="7" fill={cream}>09:10 / CAFÉ</text>
    <path d="M360 59L420 59V102" stroke={navy} fill="none" strokeWidth="7"/>
    <circle cx="420" cy="108" r="34" fill={navy}/><circle cx="420" cy="108" r="29" fill="#d96541"/>
    <path d="M403 103H432Q432 120 418 120T403 103 M429 104Q445 104 429 114" fill={cream}/>
    <path d="M414 100q-6 -4 0 -9M421 100q-6 -4 0 -9" fill="none" stroke={cream} strokeWidth="2"/>
    {[...seq(count)].map(i=><g key={i} transform={`translate(${385+i*54} ${328+i%2*6})`}>
      <path d="M-8 0L-6 -56H10L12 0" fill="none" stroke="#090e21" strokeWidth="10"/>
      <circle cy="-96" r="13" fill={navy}/>
      <path d="M-19 -43L-15 -76Q0 -97 15 -76L21 -43Z" fill={["#f08852","#4e93ac","#efc473"][i%3]}/>
    </g>)}
    <path d="M707 330V110l-16 -17H635 M626 94h26" fill="none" stroke={navy} strokeWidth="7"/>
    <path d="M627 100H650" stroke={cream} strokeWidth="5"/>
  </g>;
}
function Energy({level}:{level:number}){
  return <g>
    {seq(3).map(i=><g key={i} transform={`translate(${110+i*147} ${106+i%2*54}) scale(${1-i*.17})`}>
      <path d="M0 0L6 216H-6Z" fill={cream}/>
      <g className={s.rotor}>{[0,120,240].map(d=><path key={d} transform={`rotate(${d})`} d="M0 0L-6 -31L-2 -87L5 -32Z" fill={cream}/>)}</g>
    </g>)}
    <path d="M0 329L170 297L473 318L720 281V406H0" fill={steel}/>
    {seq(10).map(i=><g key={i} transform={`translate(${(i%5)*77+34} ${322+Math.floor(i/5)*38}) skewX(-22)`}>
      <rect width="73" height="34" fill="#1b264a" stroke="#94cdc5"/><path d="M0 17H73M24 0V34M48 0V34" stroke="#507a99"/>
    </g>)}
    <rect x="489" y="222" width="167" height="104" rx="12" fill={navy} stroke={cream} strokeWidth="4"/>
    <path d="M658 254h11v39h-11" fill={cream}/>
    <rect x="501" y="235" width={144*level} height="78" rx="4" fill="#98e5cf"/>
    {seq(5).map(i=><path key={i} d={`M${525+i*24} 235v78`} stroke={navy} strokeWidth="4"/>)}
  </g>;
}

function Track({level,photo,b}:{level:number;photo:boolean;b:number}){
  return <g transform="translate(0 214) skewY(-7)">
    <rect width="720" height="294" y="-12" fill={steel}/>
    <path stroke="#f36b56" strokeWidth="15" d="M0 0H720M0 252H720"/>
    <path stroke={cream} strokeWidth="15" strokeDasharray="36 36" d="M0 0H720M0 252H720"/>
    <path stroke={cream} opacity=".55" strokeDasharray="30 20" d="M0 126H720"/>
    {seq(24).map(i=><path key={i} d={`M560 ${7+i*10}h40`} stroke={i%2?navy:cream} strokeWidth="10" strokeDasharray="10 10"/>)}
    {seq(24).map(i=><path key={i} d={`M570 ${7+i*10}h40`} stroke={i%2?cream:navy} strokeWidth="10" strokeDasharray="10 10"/>)}
    {photo&&seq(1+Math.floor(b/12)).map(i=><path key={i} d={`M${554-i*6000/b} 6v237`} stroke="#ffc350" strokeWidth="2" opacity=".7"/>)}
    {[0,1].map(i=><g key={i} transform={`translate(${i?(photo?370-140*level:248):photo?370:88+320*level} ${66+119*i})`}>
      <g className={s.car}>
        <path d="M-100 0H0M-50 -29H-12M-72 33H-10" stroke={cream} strokeWidth="2" opacity=".65"/>
        <path fill={navy} d="M-5 -42h18v84H-5z M21 -44h38v88H21z M132 -42h29v84H132z M166 -39h17v78h-17z"/>
        <path fill={i?"#71d3ce":"#ff704c"} d="M0 -8L53 -24H95L134 -10L180 -4V4L134 10L95 24H53L0 8Z"/>
        <ellipse cx="98" rx="21" ry="12" fill={navy}/><circle cx="94" r="8" fill={cream}/>
      </g>
    </g>)}
  </g>;
}
function Beat({a,b}:Shot){
  return <g transform="translate(360 194)">
    <circle r="174" fill={navy} opacity=".9"/>
    {[a,b].map((count,i)=><g key={i}>
      <circle r={145-i*56} fill="none" stroke={cream} opacity=".4"/>
      {seq(count).map(j=><g key={j} transform={`rotate(${j*360/count})`}>
        <circle cy={i*56-145} r="11" fill={i?"#8ce1d8":"#edacdf"}/>
        <path d={`M0 ${i*56-145}L0 0`} stroke={cream} opacity=".12"/>
      </g>)}
      <path d={`M0 0V${i*56-145}`} className={s.needle} strokeWidth="5" stroke={i?"#8ce1d8":"#edacdf"} style={{animationDuration:count*.5+"s"}}/>
    </g>)}
    <circle r="15" fill={cream}/>
  </g>;
}

export function Still({shot}:{shot:Shot}){
  const {id}=shot,ink=films[id].ink,{level}=evaluate(shot,"en");
  return <svg className={s.still} aria-hidden="true" viewBox="0 0 720 404" preserveAspectRatio="xMidYMid slice">
    {seq(60).map(i=><rect key={i} y={i*5} width="720" height="6" fill={ink} opacity={.05+i/67}/>)}
    {seq(38).map(i=><circle key={i} cx={i*311%720} cy={i*i*31%119} r={i%3===0?1.6:.8} fill={cream}/>)}
    <Skyline ink={ink}/>
    {id===0?<Coffee {...shot}/>:id===1?<Energy level={level}/>:id===4?<Beat {...shot}/>:id===3?<g>
      <path d="M0 204H720M0 325H720M0 339H720" stroke={navy} strokeWidth="9"/>
      <g className={s.train} style={{transform:`translate(${level*280-200}px,232px)`}}>
        <path d="M0 0H517Q558 0 587 63Q589 79 569 79H0Z" fill={cream}/>
        <path d="M0 57H583V68H0" fill="#e45541"/>
        <path d="M502 6H532Q550 6 571 42H502Z" fill={navy}/>
        {seq(9).map(i=><rect key={i} x={10+i*54} y="10" width="45" height="33" rx="4" fill={steel}/>)}
        <circle cx="567" cy="54" r="5" fill="#fff"/>
      </g>
      {seq(4).map(i=><path key={i} d={`M${27+i*207} 160v204m-39 -158 38 44 37 -44`} fill="none" stroke={navy} strokeWidth="7"/>)}
    </g>:<Track level={level} photo={id===5} b={shot.b}/>}
  </svg>;
}
