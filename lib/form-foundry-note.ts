import type { LifeNote } from "@/lib/life-notes";
import { foundryPath } from "@/lib/form-foundry";

export const foundryNote: LifeNote = {
  slug: "where-the-seam-meets", date: "2026-12-04", motif: "tools",
  href: "/life/notes/where-the-seam-meets", nextPath: foundryPath,
  keywords: "Form Foundry 3D mesh seam geometry surface normals OBJ STL 形态 铸造室 三维 网格 接缝 曲面 法线 模型",
  en: {
    category: "Making / Form",
    title: "Where the seam meets",
    deck: "A continuous surface asks for care at the place where its coordinates come back around.",
    facts: ["Six parametric forms", "An original browser studio", "4 December 2026"],
    paragraphs: [
      "A ring gives the eye a route to follow. Around the outside, through the opening and back to the beginning. Its first and last rows of coordinates occupy the same place. The mesh has to decide whether those rows share the same vertices or simply sit close enough to look joined.",
      "Form Foundry uses shared vertices at that seam. Each surface edge belongs to two triangles travelling in opposite directions. The shape can then leave the browser with its connections intact, rather than relying on a particular light or viewing angle to hide a small gap.",
      "A sphere asks a different question at the poles. Many longitudes converge on one point. Giving each longitude a separate copy of the pole would leave the representation more complicated than the surface needs. One shared vertex lets the surrounding triangles meet directly.",
      "Increasing detail adds samples between existing directions. The object becomes smoother in view, and the calculated area and volume change with the approximation. Keeping a coarse and a fine version side by side makes that change visible. It also separates an edit to the design from an edit to its resolution.",
      "Lighting supplies another kind of evidence. A surface can look flatter under one light and reveal a bend under another. The wireframe helps explain why; a section view lets a passage inside a loop come into view. The complete mesh remains available for export while those viewing aids change.",
      "The useful thing to keep is a small set of relationships: the coordinates, their connections and the settings that generated them. A rendered image records one view. The model and its recipe make it possible to turn the object over, find the seam again and keep working.",
    ],
    takeaway: "Follow the surface to the place where it joins, then keep the connections with the form.",
    nextLabel: "Turn a form around in Form Foundry",
  },
  zh: {
    category: "动手创作 / 形态",
    title: "接缝合上的地方",
    deck: "坐标绕了一圈回到原处，连续的表面也在这里提出一个具体问题。",
    facts: ["六种参数形体", "原创浏览器工作室", "2026 年 12 月 4 日"],
    paragraphs: [
      "圆环给视线留了一条可以追踪的路。绕过外侧，穿过中间，再回到起点。第一排与最后一排坐标，在空间里来到同一个地方。网格得决定：让它们共享同一排顶点，还是只把两排点放得足够接近，看起来像连在一起。",
      "形态铸造室在这条接缝上使用共享顶点。每条表面边都属于两个三角面，两个面的绕行方向相反。形体离开浏览器时，这些连接也跟着留下来，不需要借某一束光或某一个角度，让小缝隙暂时不被看见。",
      "球的两极又提出另一个问题。许多条经线来到同一个点，每条经线都保留一份极点，会让表示方式比表面本身需要的更复杂。让周围三角面共享一个顶点，连接关系便直接收拢到了一处。",
      "提高精度，会在既有方向之间加入更多采样。画面中的轮廓逐渐平顺，算出的表面积与体积也随着近似方式变化。把草稿版和精细版并排留下来，可以直接看见这些变化，也能分清这一次改动针对的是设计，还是对设计的表达精度。",
      "布光带来另一种观察。一张表面在某束光下显得平缓，换一个方向，转折就出现了。线框能解释其中一部分原因；剖切则让环内部的一段路径进入视野。这些观察方式改变时，完整的网格仍然留着，可以单独导出。",
      "值得带走的是一小组关系：坐标、连接，以及生成它们的参数。图片记录一次观看。模型和配方则允许人把物体翻过来，重新找到接缝，再接着做下去。",
    ],
    takeaway: "沿着表面找到合拢的地方，再把连接关系和形体一起留下来。",
    nextLabel: "去形态铸造室，把形体转过来看",
  },
};
