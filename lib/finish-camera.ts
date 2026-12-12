export const finishPath = "/formula-1/finish-camera";
export const finishTitle = { en: "Finish Camera", zh: "终点判读室" };
export const finishDescription = {
  en: "Scrub the last few metres of a fictional race. Read a photo finish, change the timing interval and try five calls from the timing desk.",
  zh: "倒回冲线前的几米，逐毫秒看三辆车谁先到。换个采样间隔，再来挑战五轮终点判读。"
};
export const cars = ["19", "27", "06"];
export const paints = ["#ff633e", "#59e3d7", "#f2c945"];
export const intervals = [1, 2, 5, 10, 20];
export type Car = [number, number]; // nose arrival in ms, constant speed in km/h
export type Finish = { lanes: Car[]; step: number; phase: number };
export type FinishFrame = { race: Finish; time: number; mark: number };
export const minTime = -30, maxTime = 100;
const study = (lanes: Car[], step: number, phase: number, en: string, zh: string, tip: string, hint: string) =>
  ({ race: { lanes, step, phase }, title: { en, zh }, hint: { en: tip, zh: hint } });

export const finishes = [
  study([[12,252],[15,306],[34,225]], 10, 0, "Three milliseconds", "只差三毫秒",
    "Stop at 12 ms. The second nose still has 25.5 cm to travel. Can the 10 ms clock tell them apart?",
    "停在第 12 毫秒。第二辆车的车鼻还差 25.5 厘米。每隔 10 毫秒读一次，能分清先后吗？"),
  study([[26,180],[26,324],[26,252]], 5, 1, "Three abreast", "三车并排",
    "Park the cursor at 26 ms. All three noses meet the line, yet the tails leave three different traces.",
    "把游标移到第 26 毫秒。三个车鼻同时压线，车尾却在终点图上落在了三个位置。"),
  study([[29,324],[20,180],[42,270]], 5, 0, "After the flag", "过线以后",
    "Compare 20 and 45 ms. The faster orange car pulls ahead after the finish. Which frame would you keep?",
    "对照第 20 和第 45 毫秒。橙车过线后才反超。如果只留一帧，你会选哪一帧？"),
  study([[35,288],[10,288],[11,288]], 10, 0, "On the tick", "恰好踩点",
    "Move the clock offset from 0 to 1 ms. Watch a one-millisecond lead disappear from the sampled result.",
    "把采样起点从 0 调到 1 毫秒。原来相差一毫秒的两辆车，会被记在同一个采样点上。"),
  study([[1,216],[20,252],[59,324]], 20, 0, "A hidden margin", "藏起来的差距",
    "The first two noses arrive 19 ms apart. Reduce the interval until the display separates them.",
    "前两辆实际相差 19 毫秒。缩短采样间隔，看看什么时候能把它们分开。"),
  study([[44,198],[21,270],[2,306]], 2, 1, "Read from the left", "从左读起",
    "Find the first nose on the strip, then follow its row back to the track. Lane order can be misleading.",
    "先找终点图最左边的车鼻，再回到赛道找同一车道。别让上下顺序影响了判断。"),
  study([[60,180],[0,180],[30,180]], 10, 5, "Equal speeds", "三辆车一样快",
    "Compare the lengths on the strip. Each tail crosses exactly 100 ms after its nose.",
    "量一量终点图上的车长。三辆车都要用整整 100 毫秒才能从车鼻过线走到车尾过线。"),
  study([[8,324],[7,288],[7,216]], 1, 0, "A shared win", "一起到达",
    "One millisecond is enough to separate orange from the other two. What happens to the tie at finer resolution?",
    "一毫秒足以把橙车和另两辆分开。剩下两辆若同时到达，采样再快还能分出先后吗？")
];

export function frameFor(race: Finish): FinishFrame {
  const arrivals = race.lanes.map(([t]) => t).sort((a,b) => a-b);
  return { race, time: arrivals[0], mark: arrivals[1] };
}
export const initialFinish = frameFor(finishes[0].race);
export const distanceAt = ([t, speed]: Car, time: number) => (t-time)*speed/3600;
export const sampleAt = (race: Finish, t: number) => race.phase + Math.ceil((t-race.phase)/race.step)*race.step;
export function standings(race: Finish) {
  const times = race.lanes.map(([t]) => t);
  const hits = times.map(t => sampleAt(race,t));
  const rank = (values: number[], t: number) => 1 + values.filter(x => x<t).length;
  return race.lanes.map(([arrival, speed], i) => ({
    car: cars[i], arrival, speed, rank: rank(times,arrival), gap: arrival-Math.min(...times),
    tail: arrival+18000/speed, previous: hits[i]-race.step, hit: hits[i],
    sampledRank: rank(hits,hits[i]), sampledGap: hits[i]-Math.min(...hits)
  }));
}
export function encodeFinish({race,time,mark}:FinishFrame) {
  return [1, ...race.lanes.flat(),race.step,race.phase,time,mark].join(",");
}
const bounded = (n:number, lo:number, hi:number) => Number.isInteger(n) && lo<=n && n<=hi;
export function decodeFinish(code:unknown):FinishFrame|null {
  if(typeof code!=="string" || code.length>90 || !/^1(,-?\d{1,3}){10}$/.test(code)) return null;
  const [,a,b,c,d,e,f,step,phase,time,mark] = code.split(",").map(Number);
  const lanes:Car[] = [[a,b],[c,d],[e,f]];
  if(!lanes.every(([t,s])=>bounded(t,0,60)&&bounded(s,180,324)) || !intervals.includes(step) ||
      !bounded(phase,0,step-1) || ![time,mark].every(t=>bounded(t,minTime,maxTime))) return null;
  return {race:{ lanes,step,phase },time,mark};
}

// Generate the observed first-hit groups deliberately, so each set has solo and unresolved finishes.
export function challenge(seed:number, round:number):Finish {
  let state = (seed + round*2654435761) >>> 0;
  const draw = (n:number) => {
    state = (Math.imul(state,1664525)+1013904223)>>>0;
    return Math.floor(n*state/2**32);
  };
  const step = [5,10,2,5,10][round], phase = draw(step);
  const first = step*(1+draw(2))+phase;
  const count = [1,2,1,1,2][round];
  const lanes:Car[] = [0,1,2].map(i=>[
    first-draw(step)+(i<count?0:step*(1+draw(3))),180+draw(145)
  ]);
  for(let i=2;i>0;i--) {
    const j=draw(i+1);
    [lanes[i],lanes[j]]=[lanes[j],lanes[i]];
  }
  return {lanes,step,phase};
}
export function callFor(race: Finish) {
  const winners = standings(race).filter(r=>r.sampledRank===1);
  return winners.length===1 ? winners[0].car : "group";
}
export function finishCsv({race,time,mark}:FinishFrame) {
  const rows = standings(race).map((r,i)=>[r.car,r.speed,r.arrival,r.tail,r.rank,r.gap,race.step,race.phase,r.previous,r.hit,r.sampledRank,r.sampledGap,time,distanceAt(race.lanes[i],time),mark,distanceAt(race.lanes[i],mark)].join(","));
  return ["car,km_h,nose_ms,tail_ms,rank,gap_ms,interval_ms,offset_ms,previous_ms,hit_ms,sampled_rank,sampled_gap_ms,cursor_ms,remaining_m,mark_ms,mark_remaining_m",...rows].join("\r\n")+"\r\n";
}
