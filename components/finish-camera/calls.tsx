import { useState } from "react";
import { cars, paints, challenge, callFor, standings, type Finish } from "@/lib/finish-camera";
import styles from "./finish.module.css";

export function Calls({zh,seed,inspect,newSet}:{zh:boolean;seed:number;inspect:(race:Finish)=>void;newSet:()=>void}) {
  const [answers,setAnswers] = useState<string[]>([]);
  const [round,setRound] = useState(0);
  const race = challenge(seed,round);
  const readings = standings(race);
  const result = callFor(race);
  const score = answers.reduce((n,a,i)=>n+Number(a===callFor(challenge(seed,i))),0);
  const revealed = answers.length>round;
  const name = (id:string) => id==="group" ? (zh?"无法分出唯一第一":"Too close to call") : "#"+id;
  return <section className={styles.calls} id="finish-calls">
    <div>
      <p className={styles.kicker}>03 / {zh?"判读挑战":"TIMING CHALLENGE"} · {seed}</p>
      <h2>{zh?"凭这些读数，能判谁第一？":"Can you call a winner?"}</h2>
      <p>{zh?"每行的亮点是第一次检测到车鼻已经到线的时刻。若最早的读数属于多辆车，就选「无法分出唯一第一」。":"Each bright dot is the first check with the nose on or past the line. If more than one car shares the earliest check, choose “Too close to call”."}</p>
      <p className={styles.mono}>{zh?"第":"Round "}{round+1} / 5 {zh?" 轮 · 答对 ":" · Correct "}{score} / {answers.length}</p>
      <button onClick={newSet}>{zh?"换一组题":"New set"}</button>
    </div>
    <div className={styles.board}>
      <p>{zh?"采样间隔":"Interval"} {race.step} ms · {zh?"起点":"Offset"} {race.phase} ms</p>
      {readings.map((r,i)=><div className={styles.dots} key={i}>
        <strong style={{color:paints[i]}}>#{cars[i]}</strong>
        <span aria-hidden="true">{Array.from({length:7},(_,j)=><i key={j} style={{background:r.hit===race.phase+j*race.step?paints[i]:"#536578"}}/>)}</span>
        <b>{r.hit} ms</b>
      </div>)}
      <div className={styles.actions}>{[...cars,"group"].map(id=><button key={id} disabled={revealed} aria-pressed={answers[round]===id} onClick={()=>setAnswers([...answers,id])}>{name(id)}</button>)}</div>
      <div aria-live="polite">{revealed&&<>
        <h3>{answers[round]===result?(zh?"判对了":"Correct"):(zh?"应选":"Best call")} · {name(result)}</h3>
        <p>{zh?"实际过线":"Actual arrivals"} · {readings.map(r=>"#"+r.car+" "+r.arrival+" ms").join(" / ")}</p>
        <div className={styles.actions}>
          {round<4?<button className={styles.hot} onClick={()=>setRound(round+1)}>{zh?"下一轮":"Next round"}</button>:<button className={styles.hot} onClick={()=>{setAnswers([]);setRound(0);}}>{zh?"再做一遍":"Replay set"}</button>}
          <button onClick={()=>inspect(race)}>{zh?"在上方回看这一轮":"Inspect this round"}</button>
        </div>
      </>}</div>
    </div>
  </section>;
}
