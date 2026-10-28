import {directoryItems, type DirectoryItem, type DirectoryCategory} from "@/lib/content-directory";
import {navigation, pages, routes} from "@/lib/site";

const sections: DirectoryItem[] = routes.map(route => ({
  id: `page-${route}`,
  category: route === "formula-1" ? "race" : route === "gaming" ? "gaming" : route === "life" ? "life" : route === "work" ? "work" : "tools",
  href: `/${route}`,
  kind: {en: "Chapter overview", zh: "栏目首页"},
  en: [navigation.en[route], pages.en[route][1]],
  zh: [navigation.zh[route], pages.zh[route][1]],
  keywords: route,
}));
const entrances: DirectoryItem[] = [
  {id:"page-home",category:"tools",href:"/",kind:{en:"Home",zh:"首页"},en:["Ronaldo Li","Work, Formula 1, gaming and life."],zh:["李京霖 · Ronaldo Li","工作与学习、一级方程式、游戏，还有生活。"],keywords:"home 首页"},
  ...sections,
  {id:"page-explore",category:"tools",href:"/explore",kind:{en:"Search & reading paths",zh:"搜索与阅读路径"},en:["Explore","Search the collection and follow a guided reading path."],zh:["探索","搜索全站内容，或跟随一条阅读路径。"],keywords:"explore search 探索 搜索"},
];
export const siteCatalogue = [...entrances.filter(item => !directoryItems.some(entry => entry.href === item.href)), ...directoryItems];

export function filterSiteCatalogue(category: DirectoryCategory, query: string) {
  const terms = query.normalize("NFKC").toLocaleLowerCase().trim().slice(0,160).split(/\s+/).filter(Boolean);
  return siteCatalogue.filter(item => (category === "all" || item.category === category) && terms.every(term =>
    `${item.en.join(" ")} ${item.zh.join(" ")} ${item.keywords}`.normalize("NFKC").toLocaleLowerCase().includes(term)));
}
