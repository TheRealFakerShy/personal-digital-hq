export const nightPath = "/life/night-lines";
export const nightTitle = { en: "Night Lines", zh: "夜行列车" };
export const nightDescription = {
  zh: "坐上想象中的夜班车，从北京到新加坡。选一扇窗，听一段旋律，带走一张明信片。",
  en: "An imaginary night train through four cities. Choose a window, listen to its score and take home a postcard.",
};
export type Scene = { city: number; light: number; weather: number; frame: number; seed: number };
export const initialScene: Scene = {city: 3, light: 0, weather: 0, frame: 46, seed: 27};
export function ticket(s: Scene) {
  return [s.city,s.light,s.weather,s.frame,s.seed].join("-");
}
export function parseTicket(text: string | null): Scene | null {
  if (!text || !/^[0-3]-[0-2]-[0-2]-(?:[1-9]?\d|100)-[1-9]\d{0,3}$/.test(text)) return null;
  const [city,light,weather,frame,seed] = text.split("-").map(Number);
  return {city,light,weather,frame,seed};
}

export const lights = {zh:["暮色","深夜","破晓"], en:["Dusk","Midnight","Dawn"]};
export const skies = {zh:["晴空","细雨","流星"], en:["Clear","Rain","Meteors"]};
export const windows = [
  {id:"beijing", code:"BJ", name:{zh:"北京",en:"Beijing"}, song:{zh:"一圈又一圈",en:"Ring Roads"}, tempo:80, root:50, melody:[7,12,14,19,14,9,7,2,4,7,9,14,12,9,4,2],
    stops:[
      ["城楼剪影","Rooflines","暮色把檐角连成一条线。等车头穿过桥孔，找一找最先亮起的窗。","The eaves join into a single line. Watch the first windows light up as the train clears the arch.","/life/notes/a-grey-sky-and-a-longer-question"],
      ["环路","On the ring","把进城的这一段当作一圈比赛。两辆车并排经过桥墩时，哪一辆先从背后露出来？","Treat the road into town as a lap. Two cars slip behind a pier together. Which nose appears first?","/formula-1/finish-camera"],
      ["北窗","North window","天还没亮，先把昨天的地图折起来。沿着旧折痕走，能不能拼出一条没走过的路？","Fold yesterday’s map before sunrise. Could you follow its old creases to a place you have never been?","/life/route-weaver"]
    ]},
  {id:"bloomington",code:"BT",name:{zh:"布卢明顿",en:"Bloomington"},song:{zh:"砖墙后的拍子",en:"After the Bell"},tempo:96,root:53,melody:[0,7,12,16,14,12,7,4,2,9,14,19,16,9,7,4],
    stops:[
      ["林间站台","Under the canopy","从树叶的缝隙看出去，校园像一叠剪纸。近处的树先退到画外，后面才露出钟楼。","Between the leaves, campus looks cut from layers of paper. The nearest trees slide away to reveal a tower.","/life/notes/where-the-frame-ends"],
      ["空拍","A beat left open","把轮子压过接缝的声音当作底鼓。下一次铃声落下之前，试着把最后一拍空出来。","Use the rail joints as a kick drum. Before the next chime lands, leave the last beat empty.","/life/rhythm-loom"],
      ["借来的光","Borrowed light","清晨的窗子还亮着。想象桌上有一张没画完的草图，只用三个词，你会怎样描述它？","One window is still lit. Imagine a half-finished sketch on the desk. Which three words would you put beside it?","/gaming/art-notebook"]
    ]},
  {id:"ithaca",code:"IT",name:{zh:"伊萨卡",en:"Ithaca"},song:{zh:"两岸之间",en:"Across the Gorge"},tempo:72,root:48,melody:[12,15,19,22,19,15,10,7,3,7,12,14,10,7,5,2],
    stops:[
      ["坡顶","Hillcrest","让山坡挡住半座城。坡顶的塔尖先出现，沿着它往下看，再把学校和街道连起来。","Hide half the city behind a ridge. Find the tower first, then trace the streets down from campus.","/work/urban-systems"],
      ["桥下","Under the span","桥面只画了一笔，底下却有许多支点。把其中一个抹掉，试着找出还能走通的路。","A single stroke draws the bridge, but many supports carry it. Remove one and look for a route that still works.","/work/sustainable-education"],
      ["返程票","Return ticket","下坡时，车站看上去很近。把图纸倒转过来，想想回程要多留几分钟。","Downhill, the station looks close. Turn the plan round. How many extra minutes would you leave for the way back?","/life/notes/old-projects-new-questions"]
    ]},
  {id:"singapore",code:"SG",name:{zh:"新加坡",en:"Singapore"},song:{zh:"海湾的余温",en:"Warm Water"},tempo:88,root:55,melody:[4,7,11,14,16,14,7,2,0,4,7,9,14,11,7,4],
    stops:[
      ["湾边晚霞","Last light on the bay","屋顶托着一线晚霞。等车厢正好经过三座塔楼，把水面也留进画里。","A thin strip of sunset rests on the rooftop. When the train reaches the three towers, keep the water in the frame.","/life/singapore"],
      ["换乘之前","Before changing lines","下一班还有几分钟。把从站台走到出口的那段路算进去，今晚还想多坐一站吗？","A few minutes until the next train. Count the walk from the platform to the exit. Would you ride one stop further tonight?","/life/transit-lab"],
      ["第一班车","First service","天色从海面一点点往上亮。把这一刻寄给另一座城市，那边的人刚刚起床，还是准备关灯？","Light creeps up from the water. Send this moment to another city. Is someone there getting up or switching off the lights?","/life/time-bridge"]
    ]}
] as const;
export function sceneFor(city:number, light:number):Scene {
  return {city, light, weather:[0,1,2][(city+light)%3], seed:27+city*10+light, frame:[34,53,65][light]};
}
