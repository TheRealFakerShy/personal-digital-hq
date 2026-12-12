import type { Locale } from "./site";
import type { LifeNote } from "./life-notes";

export const pairings = [
  ["singapore-on-foot","the-walk-a-map-leaves-out","走到地图之外","Beyond the map",
    "把圣淘沙那天的步数留在一边，找找另一篇里哪些细节能帮你决定明天还走不走这条路。","Set aside the step count from Sentosa. Which detail in the other piece would make you take that walk again tomorrow?"],
  ["after-the-line","moving-the-clock","两次错过终点","Two ways to miss a finish",
    "先停在反超后的画面，再看两个相同的读数。一个错在看得太晚，一个错在两次观察隔得太远。","Freeze the replay after the pass, then look at the matching readings. One glance came too late. The other two fell too far apart."],
  ["leave-a-little-silence","leave-room-between-pieces","把空白留下来","Making room",
    "在鼓点之间拿走一个声音，在拼片之间留出一道缝。听觉和视觉各自靠什么把剩下的部分连起来？","Remove a beat, then leave a seam between tiles. What holds the remaining pieces together for your ear and for your eye?"],
  ["what-a-handoff-needs","what-the-next-shift-can-read","交接的那一分钟","A minute between shifts",
    "沿着一条需求走到下一班的开始。哪些信息写在了纸上，哪些条件必须在动手前到位？","Follow a requirement into the next shift. Which facts belong in the record, and what needs to be in place before work begins?"],
  ["where-the-frame-ends","colour-after-the-crop","先裁，再调色","Crop before colour",
    "先说说骑车人怎样把目光带出画面，再看雨后站台。只调色、不挪画框，视线会先落在哪里？","Follow the cyclist out of the frame, then visit the wet platform. With the crop fixed, how does colour change where your eye lands?"],
  ["the-way-back-counts","one-exchange-at-a-time","多算一段回程","Counting the return",
    "第一篇把最后一段路加回来，第二篇把每一次换边留下来。挑出一个你愿意重走的转折点。","Put the return leg back into the first route. Follow the exchanges in the second and choose a turn you would retrace."],
  ["the-next-pull","ask-what-the-data-can-answer","再试一次之前","Before another attempt",
    "一次副本练习和一次门店复盘，各挑一个下一轮能检验的问题。你会看哪一条记录？","Pick one question for the next raid attempt and one for the next store review. Which record would you check in each case?"],
  ["when-loops-meet","two-clocks-at-the-timing-line","一圈和很多圈","One lap, many loops",
    "听完一小段循环，再去看单圈用时。试着找出两篇里都得把时间拉长才看得见的变化。","Listen to a short loop, then read a lap time. What only becomes visible when you extend the observation in each piece?"],
  ["where-the-edge-belongs","one-turn-further","只动一个地方","Move one thing","挪一枚种子，转一面镜子。沿着原来的边界和光路看过去，哪一处变化离你的手最远？","Move a seed and turn a mirror. Trace the old border and the old beam. Which change happens furthest from your hand?"],
  ["keep-the-lengths","where-the-seam-meets","怎么接上最后一点","Closing the loop","连杆转了一圈，曲面也绕了一圈。要让首尾相接，两篇里各有什么量必须对得上？","A linkage turns and a surface wraps around. What has to match at the two ends in each case?"],
  ["the-gap-in-the-path","not-yet-escaped","空白的两种来历","Two kinds of blank","一处位置够不到，一处还没算完。如果图上都留白，你会给这两处写怎样的图例？","One position is out of reach. Another calculation ran out of time. If both were left blank, how would you label them on a key?"],
  ["change-the-starting-point","when-a-wave-returns","选一点，等一会儿","Pick a point and wait","在分形图里选一个点，再把探针放进波场。各写下一行数字，看看下一行会从哪里来。","Pick a point in a fractal and put a probe in a wave field. Write down a reading from each. Where does the next one come from?"],
  ["as-the-chart-lights-up","a-branch-that-remembers","回到当时那一步","What you knew then","先遮住完整海图和故事结尾。站在第一次分岔前，你手里有哪些线索，做的选择又会留下什么？","Hide the complete chart and the ending. At the first fork, which clues have you seen? What trace will your choice leave?"],
  ["an-empty-slot-is-a-choice","where-the-wait-goes","空着的工位，排着的队","An empty station and a queue","把眼前这段空档填满，再顺着任务往后走两步。谁能早一点离开，谁反而要等？","Fill the idle slot and follow the job two steps downstream. Who gets away earlier, and who has to wait?"],
  ["the-price-of-the-last-ferry","does-the-backup-have-its-own-route","如果赶不上末班船","If the last ferry leaves","把备用路线画给候船厅里的旅客看。两条线在哪儿还共用一段？这一段走不通时，谁来解释下一步？","Draw the fallback route for a passenger in the terminal. Where do the two routes still overlap? If that stretch closes, who explains what happens next?"],
  ["keep-the-setting-together-with-the-result","the-pit-call-and-the-weight","同一张表，换一个决定","Changing the call","午市多一个人，进站评分多一点权重。看两次排名之前，先圈出哪一次改了现场，哪一次改了评判标准。","Add one person to lunch service and give one pit criterion more weight. Which change affects the operation, and which changes how you judge it?"],
  ["the-rain-route-to-the-market","who-gets-to-take-the-shortcut","近路对谁开放","A shortcut for whom","把校园里的通行条件搬到下雨的市集。带行李的人和空手的人，会在同一个路口拐弯吗？","Take the campus access rules to the rainy market. Would a traveller with luggage turn at the same corner as someone walking empty-handed?"],
  ["beyond-the-job-title","choose-the-problem-before-the-answer","再多问一句","One more question","假如只能再问从业者一句，你会问他昨天做了什么，还是问他最难做的一个决定？想想答案会怎样改变选题。","You get one more question. Do you ask about yesterday’s tasks or the hardest decision of the day? How might each answer change your project?"],
  ["old-projects-new-questions","what-to-build-with-stronger-tools","把旧作业再打开","Reopening an old project","如果把伊萨卡的单车模型搬到今天的网站上，你最想让读者自己调哪个数？试着说出改完之后想观察的现象。","Imagine putting the Ithaca bicycle model on this site. Which number would you let a reader adjust, and what would you want them to notice?"],
  ["leave-room-for-the-reply","bugis-beyond-the-price","开口之前停一下","A pause before speaking","从课堂换到 Bugis 的柜台。先别看成交价，听一听对方说了什么，让下一句话有了不同的说法。","Move from the classroom to the counter in Bugis. Cover the final price. Which part of the reply gives the next speaker a different way in?"],
  ["giving-an-idea-a-shape","one-centimetre-short","纸塔和意面塔","Paper and pasta","一座塔用纸搭，另一座要托住鸡蛋。只拿到材料和一句要求时，你会先试哪个连接点？","One tower uses paper. The other has to support an egg. With the materials and one line of instructions, which joint would you test first?"],
  ["one-moment-different-cities","a-grey-sky-and-a-longer-question","同一片灰色","Two grey skies","把北京和新加坡的天空并排放在今天的窗口里。要回答这些年变了多少，还得找哪些日子的记录？","Put today’s skies over Beijing and Singapore side by side. Which other days would you need to see to tell how much has changed over the years?"],
  ["after-the-chequered-flag","small-tools-from-familiar-interests","错过直播以后","After missing the race","假设你只有回家路上的五分钟。把想知道的比赛经过写成三个问题，哪一个值得单独做成工具？","Imagine having five minutes on the way home. Write down three questions about how the race unfolded. Which one deserves its own tool?"],
  ["interfaces-worth-using","a-small-kitchen-plan","今晚吃什么","Planning dinner","一只手拿着番茄，另一只手翻购物清单。想想哪几个字要放大，哪个数字应该一眼就能找到。","You have a tomato in one hand and a shopping list in the other. Which words need larger type? Which number should be visible at a glance?"]
] as const;
export type Side={slug:string;lang:Locale;line:number};
export type Pair=[Side,Side];
export function preset(i:number,lang:Locale):Pair{
  const [a,b]=pairings[i]??pairings[0];
  return [{slug:a,lang,line:0},{slug:b,lang,line:0}];
}
export function encodePair(pair:Pair){
  return pair.map(p=>[p.slug,p.lang,p.line].join(".")).join("~");
}
export function decodePair(raw:unknown,notes:readonly LifeNote[]):Pair|null{
  if(typeof raw!=="string"||raw.length>250)return null;
  const halves=raw.split("~");
  if(halves.length!==2)return null;
  const pair:Side[]=[];
  for(const half of halves){
    const [slug,lang,line,...extra]=half.split(".");
    if(extra.length||!line||!/^\d{1,3}$/.test(line)||(lang!=="en"&&lang!=="zh"))return null;
    const note=notes.find(n=>n.slug===slug);
    if(!note||Number(line)>=note[lang].paragraphs.length)return null;
    pair.push({slug,lang,line:Number(line)});
  }
  return [pair[0],pair[1]];
}
export function pairText(pair:Pair,notes:readonly LifeNote[],origin:string){
  return pair.map(({slug,lang,line})=>{
    const note=notes.find(n=>n.slug===slug)!;
    return "## "+note[lang].title+" · ¶"+(line+1)+"\n\n"+note[lang].paragraphs[line]+"\n\n"+origin+(lang==="zh"?"/zh":"")+note.href+"#note-paragraph-"+(line+1);
  }).join("\n\n---\n\n")+"\n";
}
