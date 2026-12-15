export const tidePath="/gaming/tideglass";
export const tideTitle={zh:"潮汐手记",en:"Tidal Hours"};
export const tideDescription={
  zh:"到四处水岸抛竿，等浮标沉下去，再和鱼较一较劲。十六种想象中的鱼，等你填满图鉴。",
  en:"Cast from four shores, watch the float and play the line. Collect sixteen imaginary fish in a pocket field guide."
};

export const shores=[
  {zh:"灯塔湾",en:"Lantern Bay",color:"#ffc593",
    note:{zh:"这片海湾有两盏灯。一盏每隔几秒扫过礁石，另一盏系在鱼线上。盯着远处那盏看，很容易错过脚下这一口。",en:"Two lights mark this bay. One sweeps the rocks every few seconds. The other hangs on your line. Watch the distant one and you might miss a bite."}},
  {zh:"雾松湖",en:"Pinewater",color:"#99e5cf",
    note:{zh:"松林的倒影被风揉碎，又一片片拼回来。线忽然往回走的时候，鱼也许正朝你游。",en:"Wind scatters the reflected pines, then pieces them back together. A slackening line can mean the fish is coming towards you."}},
  {zh:"雨港",en:"Rain Harbour",color:"#f9add4",
    note:{zh:"雨点在水上画满了圆圈。桥那头的窗户一格格亮起来，浮标在倒影之间闪了一下，沉了。",en:"Rain scatters circles across the water. Windows light up beyond the bridge. Between two reflections the float blinks once, then sinks."}},
  {zh:"星落峡",en:"Starfall Sound",color:"#bdb8ff",
    note:{zh:"夜里看不清峡谷的边缘。只有鱼转身时，细碎的光才沿着水面跑出去，勾出整条岸线。",en:"The cliffs disappear at night. When a fish turns, a trail of tiny lights runs across the surface and traces out the shore."}}
];
export const tides=[{en:"Flood",zh:"涨潮"},{en:"Ebb",zh:"退潮"}];
export const lures=[{en:"Leaf",zh:"叶片"},{en:"Glow",zh:"萤光"}];
function species(zh:string,en:string,cm:number,color:string,note:string,story:string){
  return {zh,en,cm,color,note:{zh:note,en:story}};
}
export const school=[
  species("杏帆鲷","Apricot Sail",26,"#ffae68","背鳍像一面小帆。它咬住叶片后总爱停一停，给第一回抛竿的人留足时间。","Its sail folds as it takes the leaf. Then it waits, as if giving a first-time angler a moment to think."),
  species("灯芯鳗","Wick Eel",54,"#ffdb8a","尾尖亮得像刚剪过的灯芯。入水的一道金线，常常比它的身体长得多。","The tip of its tail glows like a freshly trimmed wick. The golden streak it leaves behind can be longer than the eel."),
  species("风邮鲭","Gale Courier",42,"#8ce0dc","鳃边有三道浅纹。风一变，它就掉头，仿佛还有一封信没送到。","Three pale strokes mark the gills. It turns with the wind as if it still has a letter to deliver."),
  species("落日冠","Crown of Dusk",91,"#ff886c","灯塔转过身的那一刻，它的鳍会把最后一线橙光留在水面。","As the beacon turns away, the crest holds the last sliver of orange on the surface."),
  species("薄雾鳟","Mist Trout",32,"#91dbc0","它藏在水草最浅的一层，只有尾巴摆动时才露出一圈银边。","It hides at the tips of the reeds. A flick of the tail reveals a narrow silver rim."),
  species("青铃鱼","Glass Chime",21,"#86e5f4","透明的鳞片里映着天光。它游过两片浮叶之间，水面像被轻轻敲了一下。","A little skylight catches in every scale. It slips between two leaves and taps the surface like glass."),
  species("松针梭","Pine Needle",67,"#d6e797","隔着水看，它像一截顺流而下的松枝。逆着水看，才发现松枝正在游。","Downstream it looks like a floating twig. Look upstream and the twig is swimming."),
  species("镜山鲤","Mirrorpeak",103,"#f8ce8f","背部的墨斑连起来像湖对面的山脊。风停时，山、水和鱼正好排成三层。","Dark marks along its spine repeat the ridgeline. In still air, mountain, lake and fish line up in three layers."),
  species("蓝瓦鲈","Blue Tile Bass",37,"#93c9ff","从桥上往下看，它的鳞片和码头的蓝瓦几乎一个颜色。","Seen from the bridge, its scales are almost the colour of the tiles on the pier."),
  species("粉霓鳍","Rose Neon",30,"#ff96c7","夜市还没开张，第一道粉色招牌已经在水底亮起来了。","The market has yet to open, but the first pink sign is already glowing under the water."),
  species("雨点鲱","Raindrop Herring",18,"#b9d6f3","它总在大雨里逆流而上，找一处雨声比浪声还响的地方。","It swims upstream in a downpour until the rain sounds louder than the waves."),
  species("渡夜鳐","Night Ferry",128,"#b7a1ff","胸鳍一展开，桥下像多了一班无声的渡船。它拐弯慢，回头时却很有力。","Spread fins make a silent ferry under the bridge. It turns slowly, then pulls hard on the way back."),
  species("月屑鲫","Moon Flake",24,"#fff0be","月亮倒映在峡口时，水里仿佛掉进了十几枚碎银。","When the moon reaches the mouth of the sound, a handful of silver seems to fall into the water."),
  species("星轨鳗","Orbit Eel",80,"#93f3dd","一条细长的光带绕过礁石又折回来，刚好画完一个不太圆的圈。","A ribbon of light circles the reef and doubles back to finish a slightly crooked orbit."),
  species("紫绒鳍","Velvet Fin",44,"#cdabff","它顺着崖壁的影子移动。离开阴影的几秒里，鳍上的紫色格外鲜亮。","It follows the cliff’s shadow. For the few seconds it crosses open water, its violet fins blaze."),
  species("银河鲸鲟","River of Stars",167,"#91cbff","转身前，背上的亮点会一颗接一颗熄灭。等它再浮上来，星星就换了一个方向。","Just before it turns, the lights on its back go out one by one. When it rises, the stars point the other way.")
];

export function conditions(id:number){
  return {shore:Math.floor(id/4),tide:Math.floor(id/2)%2,lure:id%2};
}
export function parseSpot(hash:string){
  return /^#cast=([0-9]|1[0-5])$/.test(hash)?Number(hash.slice(6)):null;
}
export const dayKey=(now:number)=>new Date(now+8*3600000).toISOString().slice(0,10);
export function dailyTargets(key:string){
  const day=Math.floor(Date.parse(key)/86400000);
  return [0,1,2].map(i=>((day+i)%4)*4+((Math.floor(day/4)+3*i)%4));
}
export type Entry={count:number;best:number};
export type Book=(Entry|null)[];
export const blank=():Book=>school.map(()=>null);
export function readBook(raw:string):Book|null{
  if(raw.length>4096)return null;
  try{
    const obj=JSON.parse(raw);
    if(obj?.version!==1||!Array.isArray(obj.fish)||obj.fish.length!==school.length)return null;
    const list=blank();
    for(let i=0;i<school.length;i++){
      const v=obj.fish[i];
      if(v===null)continue;
      if(!Number.isSafeInteger(v?.count)||v.count<1||v.count>999999||!Number.isInteger(v.best)||v.best<Math.floor(school[i].cm*.7)||v.best>Math.ceil(school[i].cm*1.3))return null;
      list[i]={count:v.count,best:v.best};
    }
    return list;
  }catch{return null;}
}
export const packBook=(fish:Book)=>JSON.stringify({version:1,fish});
export function combine(book:Book,other:Book):Book{
  return book.map((v,i)=>{
    const next=other[i];
    return v&&next?{best:Math.max(v.best,next.best),count:Math.max(v.count,next.count)}:v||next;
  });
}
export function record(book:Book,id:number,cm:number):Book{
  return book.map((v,i)=>i!==id?v:{count:Math.min(999999,(v?.count??0)+1),best:Math.max(v?.best??0,cm)});
}

export type Stage="ready"|"drift"|"bite"|"fight"|"early"|"late"|"lost"|"caught";
export type Run={stage:Stage;elapsed:number;wait:number;length:number;line:number;landed:number;danger:number};
export const fresh=():Run=>({stage:"ready",elapsed:0,wait:0,length:0,line:48,landed:0,danger:0});
export function cast(id:number,seed:number):Run{
  return {...fresh(),stage:"drift",wait:1.4+seed*2.1,length:Math.round(school[id].cm*(.75+seed*.5))};
}
export function strike(run:Run):Run{
  if(run.stage==="drift")return {...run,stage:"early"};
  if(run.stage==="bite")return {...run,stage:"fight",elapsed:0};
  return run;
}
export const active=(stage:Stage)=>stage==="drift"||stage==="bite"||stage==="fight";
export const low=22,high=78;
export function tick(run:Run,id:number,held:boolean,delta:number):Run{
  const elapsed=run.elapsed+delta;
  const tier=id%4;
  if(run.stage==="drift")return elapsed>=run.wait?{...run,stage:"bite",elapsed:0}:{...run,elapsed};
  if(run.stage==="bite")return elapsed>2.1-tier*.24?{...run,stage:"late"}:{...run,elapsed};
  if(run.stage!=="fight")return run;
  const pull=(7+tier*3)*Math.sin(elapsed*(2+tier*.6)+id);
  const line=Math.min(100,Math.max(0,run.line+delta*((held?32+tier*5:-23-tier*4)+pull)));
  const good=line>=low&&line<=high;
  const danger=good?Math.max(0,run.danger-delta*2):run.danger+delta;
  const landed=Math.min(100,run.landed+(good&&held?delta*(50-tier*5):0));
  const stage=landed>=100?"caught":danger>=1.45?"lost":"fight";
  return {...run,elapsed,line,danger,landed,stage};
}
