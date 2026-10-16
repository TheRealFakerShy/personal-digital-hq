import { publicLinks, type Locale } from "@/lib/site";

export const publicProfiles: Record<Locale, readonly { id: "linkedin" | "github"; label: string; name: string; description: string; href: string }[]> = {
  en: [
    { id: "linkedin", label: "Professional conversations", name: "LinkedIn / Jinglin (Ronaldo) Li", description: "Education, experience, and the professional thread connecting systems, business, and execution.", href: publicLinks.linkedin },
    { id: "github", label: "Projects & code", name: "GitHub / TheRealFakerShy", description: "My public development identity and a place to follow the things I build.", href: publicLinks.github },
  ],
  zh: [
    { id: "linkedin", label: "职业与专业交流", name: "LinkedIn / 李京霖", description: "了解我的教育背景、工作经历和职业方向。", href: publicLinks.linkedin },
    { id: "github", label: "项目与代码", name: "GitHub / TheRealFakerShy", description: "看看我最近在做什么，也可以关注后续开发动态。", href: publicLinks.github },
  ],
};
