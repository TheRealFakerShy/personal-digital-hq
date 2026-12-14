export const reelPath = "/work/reel";
export const reelTitle = { en: "One Move", zh: "一步之差" };
export const reelDescription = {
  zh: "从咖啡店的早高峰到赛道的终点线，动手改一个条件，把两次结果放在一起看。",
  en: "Six interactive scenes from a café rush to a finish line. Change one condition and compare two outcomes."
};

export type Dial = { zh: string; en: string; min: number; max: number; start: number };
const dial = (zh:string, en:string, min:number, max:number, start:number):Dial => ({zh,en,min,max,start});
export type Shot = { id:number; a:number; b:number };
export const films = [
  {
    slug:"coffee", path:"/work/queue-studio", ink:"#ffc18b",
    a:dial("每分钟到店人数","Arrivals per minute",1,8,5), b:dial("同时出杯的咖啡师","Baristas on duty",1,4,2),
    zh:["早高峰","九点十分，还有多少人等咖啡？","九点开门时没人排队。每分钟来一批人，每人点一杯，每位咖啡师一分钟出两杯。","让十分钟后等咖啡的人不超过五个。","每分钟少做一杯","每分钟只差一杯，十分钟后就差了十杯。看完这一阵，再想想高峰过去后要花多久才能清空队伍。","排队实验室"],
    en:["Morning rush","Who’s still waiting at 9:10?","The shop opens empty at nine. A batch arrives each minute. Each barista makes two drinks per minute, one per guest.","Leave at most five guests waiting after ten minutes.","One drink behind","Fall behind by just one drink a minute and ten guests are waiting after ten minutes. Once the rush ends, how long will it take to catch up?","Queue Studio"]
  },
  {
    slug:"power", path:"/work/microgrid", ink:"#a0ead6",
    a:dial("每小时用电量 · kWh","Hourly demand · kWh",2,10,7), b:dial("电池可用电量 · kWh","Usable battery · kWh",0,24,12),
    zh:["日落以后","天黑了，电池能撑到几点？","傍晚六点开始，连续四小时没有光伏发电。用电量保持不变，先用电池，缺口由电网补足。","让今晚向电网买的电不超过 4 kWh。","把时间也算进去","把每小时的需求降一度，四小时下来就能省四度电。给电池多充一度，却只能抵掉一度外购电。","微电网调度台"],
    en:["After sunset","How far into the evening will the battery last?","From 6 to 10 pm there is no solar generation. Demand stays flat. The battery goes first, then the grid covers the difference.","Buy at most 4 kWh from the grid.","Count the hours","Saving one kilowatt-hour every hour cuts demand by four over the evening. Adding one kilowatt-hour to the battery only offsets one purchase.","Microgrid Dispatch"]
  },
  {
    slug:"pit", path:"/formula-1/race-weekend", ink:"#ff9885",
    a:dial("剩余圈数","Laps remaining",1,20,12), b:dial("新胎每圈快多少 · 0.1 秒","Gain per lap · tenths",5,30,15),
    zh:["进站窗口","多停一次，还追得回来吗？","进站损失 20 秒。假设换上新胎，每圈都能稳定追回同样的时间，赛道上也没有慢车挡路。","进站后比留在场上至少快一秒。","早一圈的价值","刚好赚回进站时间时，名次还没变。要完成超越，还要给追车和并排留出空间。试试少跑两圈会怎样。","比赛周末"],
    en:["Pit window","Can fresh tyres pay back one more stop?","A stop costs 20 seconds. Assume the same gain on every remaining lap and clear air all the way.","Finish at least one second ahead of the stay-out strategy.","The value of one more lap","Breaking even gets you back to the same point on the clock. An overtake still takes room and time. Try losing two laps of that advantage.","Race Weekend"]
  },
  {
    slug:"train", path:"/life/transit-lab", ink:"#a5dafa",
    a:dial("步行换乘 · 分钟","Walk · minutes",1,12,7), b:dial("列车间隔 · 分钟","Headway · minutes",3,12,8),
    zh:["换乘时刻","走快一分钟，能早到多久？","19:00 下车，另一条线 19:06 发车，之后按固定间隔运行。需要提前一分钟到站台。","让到站台后等车的时间不超过三分钟。","赶到站台的那一分钟","走五分钟能上第一班，走六分钟就得等下一班。比较两次换乘，别只看站台上等了多久，也看从下车到再次出发花了多久。","轨道换乘实验室"],
    en:["The connection","What can a minute of walking save?","You arrive at 19:00. The first connection leaves at 19:06, then trains run at regular intervals. Be on the platform one minute early.","Spend at most three minutes waiting on the platform.","One minute on the stairs","Walk for five minutes and you catch the first train. Six puts you on the next one. Compare total transfer time as well as the wait on the platform.","Transit Transfer Lab"]
  },
  {
    slug:"beat", path:"/life/rhythm-loom", ink:"#efb1ec",
    a:dial("低音循环 · 拍","Bass loop · beats",2,12,5), b:dial("高音循环 · 拍","Treble loop · beats",2,12,8),
    zh:["双声部","两段节奏下一次在哪一拍相遇？","两条声部同时起拍，各自在循环开始时响一次。两次重合之间的拍数是两个周期的最小公倍数。","让两条声部恰好每 24 拍重合一次。","从五拍换成六拍","八拍遇上五拍要等四十拍。把五改成六，反而只要二十四拍。两个周期有了共同的因数，整段就短了。","节奏织机"],
    en:["Duet","When do the two voices meet again?","Both voices start together and sound once at the start of each loop. The time until they meet is the least common multiple of their lengths.","Bring the accents together exactly every 24 beats.","Changing five to six","A five-beat loop takes forty beats to line up with eight. Stretch it to six and the phrase shortens to twenty-four. Now the lengths share a factor.","Rhythm Loom"]
  },
  {
    slug:"photo", path:"/formula-1/finish-camera", ink:"#f1da87",
    a:dial("两车冲线间隔 · 毫秒","Finish gap · ms",1,30,8), b:dial("相机帧率 · fps","Camera · fps",24,240,60),
    zh:["终点一帧","这一帧够分出先后吗？","假设相机等间隔采样，两车先后冲线。比较冲线间隔与帧间隔，看看两个瞬间有没有可能挤进同一帧。","让两车的冲线间隔至少覆盖一整帧。","换一台更快的相机","帧间隔大于冲线间隔时，能否分开取决于相机从哪一刻开始拍。把起拍时间挪一点，同一场比赛就可能留下不同的画面。","终点判读室"],
    en:["Photo finish","Can one frame separate the cars?","A camera samples at equal intervals. Compare the time between crossings with the time between frames to see whether both could fall in one interval.","Fit at least one complete frame interval into the gap.","A faster camera","When the frame interval exceeds the gap, the instant recording begins can change what you see. A small shift in the sampling clock can give the same race a different picture.","Finish Camera"]
  }
];

export function opening(id:number):Shot {
  const {a,b}=films[id];
  return {id,a:a.start,b:b.start};
}
export function evaluate({id,a,b}:Shot, locale:"zh"|"en"){
  const zh=locale==="zh";
  const result=(label:string,value:string,math:string,met:boolean,level:number) =>
    ({label,value,math,met,level:Math.max(0,Math.min(1,level))});
  switch(id){
    case 0:{
      const n=Math.max(0,(a-b*2)*10);
      return result(zh?"还在等咖啡":"Still waiting",n+(zh?" 人":" guests"),"max(0, "+a+" − "+b+" × 2) × 10",n<=5,n/60);
    }
    case 1:{
      const grid=Math.max(0,4*a-b);
      return result(zh?"向电网购电":"Grid purchase",grid+" kWh","max(0, 4 × "+a+" − "+b+")",grid<=4,1-grid/(4*a));
    }
    case 2:{
      const lead=a*b-200;
      return result(zh?"进站策略领先":"Pit strategy lead",(lead>0?"+":"")+(lead/10).toFixed(1)+" s",a+" × "+(b/10).toFixed(1)+" − 20",lead>=10,0.5+lead/400);
    }
    case 3:{
      const dep=6+Math.max(0,Math.ceil((a+1-6)/b))*b;
      return result(zh?"站台等候":"Platform wait",(dep-a)+(zh?" 分钟":" min"),(zh?"发车 ":"Departure ")+"19:"+String(dep).padStart(2,"0")+" · "+dep+" − "+a,dep-a<=3,a/dep);
    }
    case 4:{
      let period=a;while(period%b!==0)period+=a;
      return result(zh?"再次重合":"Next unison",period+(zh?" 拍":" beats"),a+" × "+period/a+" = "+b+" × "+period/b,period===24,period/132);
    }
    default:{
      const ms=1000/b;
      return result(zh?"每帧间隔":"Frame interval",ms.toFixed(2)+" ms","1,000 ÷ "+b+" "+(ms>a?">":ms===a?"=":"<")+" "+a+" ms",a*b>=1000,a/ms);
    }
  }
}

export function encode(shot:Shot, cuts:Shot[]){
  return [shot,...cuts].map(({id,a,b})=>[id,a,b].join("-")).join(".");
}
export function decode(code:string){
  if(code.length>96||!/^([0-5]-\d{1,2}-\d{1,3})(\.[0-5]-\d{1,2}-\d{1,3}){0,6}$/.test(code))return null;
  const [shot,...cuts]=code.split(".").map(v=>{
    const [id,a,b]=v.split("-").map(Number);
    return {id,a,b};
  });
  if([shot,...cuts].some(({id,a,b})=>{
    const f=films[id];
    return a<f.a.min||a>f.a.max||b<f.b.min||b>f.b.max;
  }))return null;
  return {shot,cuts};
}

// Find a nearby solution in integer dial steps. Prefer keeping one dial fixed,
// then minimise the fraction of travel across the two sliders.
export function suggestion(current:Shot):Shot|null{
  if(evaluate(current,"en").met)return null;
  const {id}=current,f=films[id];
  let best:Shot|null=null,score=Infinity;
  for(let a=f.a.min;a<=f.a.max;a++)for(let b=f.b.min;b<=f.b.max;b++){
    const distance=Math.abs(a-current.a)/(f.a.max-f.a.min)+Math.abs(b-current.b)/(f.b.max-f.b.min);
    const cost=distance+(current.a!==a&&current.b!==b?3:0);
    if(cost<score&&evaluate({id,a,b},"en").met){
      best={id,a,b};
      score=cost;
    }
  }
  return best;
}

export const doubleBills = [
  {
    ids:[0,1], cuts:[opening(0),{id:0,a:4,b:2},opening(1),{id:1,a:6,b:12}],
    zh:[
      "一杯咖啡和一度电",
      "我喜欢把这两个问题画在同一张纸上。左边每分钟来五个人，吧台只能做四杯。右边每小时要用七度电，电池里还剩十二度。先别算总量，沿着时间轴走一格，看看什么在增加，什么在消耗。",
      "把每分钟来的客人从五位改成四位，十分钟后队伍消失了。再把每小时的用电量从七度改成六度，四小时后还要买十二度电。同样减一，结果相差这么大，关键在于第一家店刚好跨过了供需平衡点。"
    ],
    en:[
      "Coffee by the kilowatt-hour",
      "I like to sketch these problems on the same sheet. On the left, five guests arrive each minute and the counter serves four. On the right, the building uses seven kilowatt-hours every hour and the battery holds twelve. Move one step along each timeline. What builds up? What runs down?",
      "Change arrivals from five to four and the queue disappears. Change hourly demand from seven to six and the building still buys twelve kilowatt-hours over the evening. A change of one looks so different because the café has reached the point where service keeps up."
    ]
  },
  {
    ids:[3,2],cuts:[{id:3,a:6,b:8},{id:3,a:5,b:8},{id:2,a:13,b:15},{id:2,a:14,b:15}],
    zh:[
      "跑下楼梯，还是多跑一圈？",
      "走六分钟，19:06 到站台，眼看着车开走。要是只走五分钟，按这个例子里的上车规则，19:06 就能出发。脚下省了一分钟，行程却提前了八分钟。下一班车决定了这一步值多少。",
      "把视线移到维修区。新胎每圈快 1.5 秒，剩十三圈时还差半秒回本，剩十四圈时就能多赚一秒。两次都跨过了一条线。地铁的发车时间跳了一格，赛车的时间差却一直在逐圈累加。"
    ],
    en:[
      "One flight of stairs, one more lap",
      "Walk for six minutes and you reach the platform just as the 19:06 pulls away. Make it in five and the boarding rule lets you leave at 19:06. A minute on the stairs saves eight on the journey. The next departure determines what that minute is worth.",
      "Now look at the pit lane. At 1.5 seconds a lap, thirteen laps leave you half a second short. Fourteen put you one second ahead. Both examples cross a threshold. The departure jumps to a different slot, while the racing margin keeps adding up one lap at a time."
    ]
  },
  {
    ids:[4,5],cuts:[opening(4),{id:4,a:6,b:8},opening(5),{id:5,a:8,b:125}],
    zh:[
      "耳朵听见的，镜头看见的",
      "先听五拍和八拍。第一声清楚地叠在一起，下一次要等二十秒。把低音拉长一拍，再听一遍，两声只隔十二秒就相遇了。耳朵等的是两只时钟同时敲响的瞬间。",
      "终点摄影正好反过来。两辆车只差八毫秒，镜头每隔约 16.67 毫秒才看一次。把帧率调到每秒 125 帧，间隔就缩短到八毫秒。节奏里刻意等来的重合，到了终点线前，成了想要分开的两个瞬间。"
    ],
    en:[
      "An ear for time, an eye for the line",
      "Listen to five against eight. The first notes land together. Twenty seconds pass before it happens again. Lengthen the bass loop by a beat and the voices meet after just twelve seconds. Your ear is waiting for two clocks to strike together.",
      "At the finish, two cars cross eight milliseconds apart. The camera looks once every 16.67 milliseconds or so. Raise the rate to 125 frames a second and that interval falls to eight. The coincidence I wait for in a rhythm is exactly what I want to separate at the line."
    ]
  }
];
