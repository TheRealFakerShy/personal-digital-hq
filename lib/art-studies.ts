import { artworks } from "@/lib/art-notebook";
import type { Locale } from "@/lib/site";

export type ArtworkId = typeof artworks[number]["id"];
type StudyPoint = { x: number; y: number; en: { title: string; body: string }; zh: { title: string; body: string } };
export const artStudies: Record<ArtworkId, { en: string; zh: string; points: readonly StudyPoint[] }> = {
  "astral-lecturer": {
    en: "A lecturer needs more than a costume. Follow the character, the held light and the room that gives the role a setting.",
    zh: "讲师的身份，靠服装、动作与讲堂一起成立。顺着人物、手中的光和身后的图式，看看这个设定怎样落进画面。",
    points: [
      { x: 45, y: 17, en: { title: "A face beneath the hat", body: "The pale fur stands out against the dark hat and robe. It gives the eye somewhere to settle inside a room crowded with ornament." }, zh: { title: "帽檐下的人物", body: "浅色毛发与深色帽子、长袍拉开了明暗。在装饰繁复的讲堂里，人物的面部给视线留了一个落点。" } },
      { x: 87, y: 17, en: { title: "Light held in the hand", body: "The violet sphere makes the raised hand part of the scene's action. The staff on the other side balances it, so the character reads as someone demonstrating something." }, zh: { title: "手中托起的光", body: "紫色光球让抬手的动作有了具体对象，另一侧的法杖与它呼应。角色像是在讲解或演示，讲师的身份也就更清楚了。" } },
      { x: 78, y: 57, en: { title: "A room built around the role", body: "Luminous diagrams echo the magic in the foreground. They turn an ornate interior into a place where this lecturer might teach, linking the setting to the character brief." }, zh: { title: "围绕身份展开的空间", body: "发光的图式与前景的魔法相呼应。讲堂因此有了用途：它是这个角色可能授课的地方，也让环境接上了最初的人物设定。" } },
    ],
  },
  "moonlit-catfish": {
    en: "The scholarly setting stays; the mood changes. A broad silhouette, blue-and-gold details and small companions make the scene lighter.",
    zh: "同样是带有学者气息的设定，这张把氛围放轻了。宽大的帽子、蓝金配色和发光的小伙伴，共同托起这个轻快的角色。",
    points: [
      { x: 55, y: 40, en: { title: "Let the expression lead", body: "The open mouth, round eyes and whiskers sit within the broad curve of the brim. The expression carries the scene before the smaller costume details come into focus." }, zh: { title: "先让表情说话", body: "张开的嘴、圆眼睛和须须，被宽大的帽檐围在一起。先看见角色的神情，再慢慢留意服装细节，阅读顺序就很自然。" } },
      { x: 46, y: 23, en: { title: "A shared material language", body: "Gold fittings and blue stones repeat across the hat, clothes and staff. Those recurring details help several elaborate objects feel like one character's belongings." }, zh: { title: "让道具属于同一个角色", body: "帽子、服装与法杖反复出现蓝色晶石和金色饰件。复杂的道具因此有了共同的配色与材质，看起来像是一整套随身物件。" } },
      { x: 85, y: 69, en: { title: "Companions that carry the eye", body: "The small luminous fish and curved trail lead around the floating figure. They bring movement to the library while leaving the central expression easy to find." }, zh: { title: "沿着小伙伴绕一圈", body: "发光小鱼与弧形光带围着漂浮的角色展开。它们给图书馆添了动势，也把视线带回中央的表情。" } },
    ],
  },
  "manaward-scene": {
    en: "The brief asked for the attack marker and Manaward to read clearly. Look at how those signals sit inside an intentionally dramatic fan-art composition.",
    zh: "这张的修改要求包括范围死刑标记和魔罩。把它们放回整幅同人概念图，看看机制信息与战斗氛围怎样共处。",
    points: [
      { x: 35, y: 59, en: { title: "A visible shield", body: "The violet boundary encloses the black mage and separates the figure from the bright arena. Making Manaward visible was part of the original revision request; here it also gives the composition a clear foreground." }, zh: { title: "把魔罩表现出来", body: "紫色边界包住黑魔法师，把人物从明亮的场地中分出来。表现魔罩是当时明确提出的修改要求；在构图上，它也划出了清楚的前景。" } },
      { x: 35, y: 31, en: { title: "The incoming threat", body: "The red overhead marker and the circular ground effect draw attention to the targeted character. In this concept image they establish an imminent impact; encounter execution still belongs in the raid preparation material." }, zh: { title: "交代即将到来的威胁", body: "头顶的红色标记与地面的圆形效果，把注意力引向被点名的人物。这张概念图借此表现冲击将至的瞬间；具体机制处理可以接着看高难准备页。" } },
      { x: 69, y: 25, en: { title: "Two scales in one frame", body: "The winged figure fills the upper part of the image while the black mage braces below. Their difference in scale, with the broken architecture between them, supplies much of the encounter's tension." }, zh: { title: "用尺度拉开压迫感", body: "双翼身影占据画面上方，黑魔法师在下方迎击。人物之间的大小差异，再加上破碎的建筑，把战斗的压迫感撑了起来。" } },
    ],
  },
};

/** The crop stays inside the original image, even for a point near an edge. */
export function artCrop(id: ArtworkId, pointIndex: number): string {
  const art = artworks.find(item => item.id === id)!;
  const point = artStudies[id].points[pointIndex] ?? artStudies[id].points[0];
  const fraction = .36;
  const x = Math.max(0, Math.min(1 - fraction, point.x / 100 - fraction / 2)) * art.width;
  const y = Math.max(0, Math.min(1 - fraction, point.y / 100 - fraction / 2)) * art.height;
  return [x, y, art.width * fraction, art.height * fraction].map(value => Number(value.toFixed(2))).join(" ");
}

export function studyLabel(id: ArtworkId, locale: Locale, index: number) {
  return `${String(index + 1).padStart(2, "0")} · ${artStudies[id].points[index][locale].title}`;
}
