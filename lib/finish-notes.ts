import type { LifeNote } from "@/lib/life-notes";
import { finishPath } from "@/lib/finish-camera";

export const finishNotes: LifeNote[] = [
  {
    slug:"after-the-line", href:"/life/notes/after-the-line", date:"2026-12-12", motif:"race",
    nextPath:finishPath, keywords:"finish photo racing replay speed 冲线 赛车 回放 车速 终点",
    zh:{
      category:"赛车 / 回放", title:"过线以后的那一帧", deck:"如果把回放多放二十五毫秒，我就会选错车。",
      facts:["模拟冲线","场景 03","2026 年 12 月 12 日"],
      paragraphs:[
        "我喜欢把第三组回放停在第 45 毫秒。橙车在前，青车紧跟着，画面很干脆。要是有人问谁先过的线，光凭这一帧，我大概会指向橙车。",
        "把进度往回拖一点。第 29 毫秒，橙车刚到，青车已经开出去 45 厘米。再往回九毫秒，青车的车鼻碰到黄线，橙车离线还有 81 厘米。",
        "两车各走自己的直道。青车每秒跑 50 米，橙车每秒跑 90 米。只要赛道再延伸一小段，排在后面的那辆就会追上来。第 45 毫秒的画面里，橙车已经领先 19 厘米。",
        "我给回放加了两条游标。白线留在第 20 毫秒，黄线往前走。每次交换位置，两张看上去都很有说服力的画面就会轮流出现。",
        "这也是我想把终点图放在回放下面的原因。上面那两辆车还在往前开，下面两个车鼻的先后却已经定了。"
      ],
      takeaway:"留住第一辆车触线的那一帧，再把回放往前放一点。",nextLabel:"去找第三组冲线"
    },
    en:{
      category:"Racing / Replay",title:"The frame after the line",deck:"Let the replay run another 25 milliseconds and I’d pick the wrong car.",
      facts:["Simulated finish","Scene 03","12 December 2026"],
      paragraphs:[
        "I like to stop the third replay at 45 ms. Orange leads, with teal just behind. Ask me who crossed first and, with only this frame to go on, I’d probably point to orange.",
        "Wind back a little. At 29 ms orange has just arrived and teal is already 45 centimetres beyond the line. Another nine milliseconds back, teal touches yellow with orange still 81 centimetres short.",
        "Each car has its own straight. Teal travels at 50 metres per second and orange at 90. Give them a little more road and the trailing car catches up. By 45 ms orange leads by 19 centimetres.",
        "I put two cursors on the replay. Leave the white one at 20 ms and move the yellow one forward. Swapping them brings up two equally convincing pictures in turn.",
        "That’s why I wanted the strip beneath the replay. The cars above keep moving. The order of the noses below has already settled."
      ],takeaway:"Hold the first arrival, then let the replay run a little longer.",nextLabel:"Find the third finish"
    }
  },
  {
    slug:"moving-the-clock",href:"/life/notes/moving-the-clock",date:"2026-12-12",motif:"race",
    nextPath:finishPath,keywords:"sampling timing interval offset photo racing 计时 采样 时间窗 起点 冲线",
    zh:{
      category:"赛车 / 读数",title:"把采样起点挪后三毫秒",deck:"两辆车的速度和过线时刻都没变，计时表上却多出了0.01 秒。",
      facts:["模拟冲线","场景 01","2026 年 12 月 12 日"],
      paragraphs:[
        "先把目光从赛车上移开，只看两行数字。19 号，第 20 毫秒。27 号，也是第 20 毫秒。两行一模一样，我的第一反应是去找回放。",
        "这一次，我想先看看这只钟。它每隔十毫秒问一次，车鼻到了吗？上一次两辆都没到，这一次两辆都到了。中间发生了什么，表上没写。",
        "试试把第一次检查挪到第 3 毫秒。下一次是第 13 毫秒，刚好插在两个车鼻之间。再下一次到第 23 毫秒，第二辆车也过了线。",
        "现在两行读数差了十毫秒。若把它们直接相减，拿到的是两个检查时刻的距离。打开终点图，两个车鼻之间其实只隔了三毫秒。",
        "我把每次检查之间的那段空白也画了出来。看到黄块之前那一小段横线，我会记得问一句，上一眼是什么时候看的？"
      ],takeaway:"把采样起点调到 3 毫秒，看看哪一眼恰好落在两辆车之间。",nextLabel:"试一试采样时钟"
    },
    en:{
      category:"Racing / Timing",title:"Moving the clock three milliseconds",deck:"Same speeds, same arrivals. A hundredth of a second appears on the board.",
      facts:["Simulated finish","Scene 01","12 December 2026"],
      paragraphs:[
        "Look away from the cars for a moment. No. 19, 20 ms. No. 27, also 20 ms. Two identical readings make me want to reach for the replay.",
        "This time I want to look at the clock first. Every ten milliseconds it asks if a nose has arrived. Neither car was there on the previous check. Both are there now. The board leaves the intervening stretch blank.",
        "Move the first check to 3 ms. The next falls at 13 ms, right between the two noses. At 23 ms the second car has crossed too.",
        "The readings are now ten milliseconds apart. Subtracting one from the other gives the distance between two checks. On the continuous strip the noses are only three milliseconds apart.",
        "I drew that bit of unobserved time too. The short bar before each yellow block reminds me to ask when we last looked."
      ],takeaway:"Set the offset to 3 ms and find the check between the two arrivals.",nextLabel:"Try the sampling clock"
    }
  }
];
