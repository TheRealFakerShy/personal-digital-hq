import Link from "next/link";
import Image from "next/image";
import {artCopy,artPath,artworks} from "@/lib/art-notebook";
import type {Locale} from "@/lib/site";
import {ReadingSurface} from "@/components/reading-surface";
import {ArtViewer} from "./art-viewer";

export function ArtNotebook({locale}:{locale:Locale}){
  const zh=locale==="zh",prefix=zh?"/zh":"",copy=artCopy[locale];
  return <article className="art-notebook"><header className="art-notebook-hero" data-motion-scene="hero"><div><Link href={`${prefix}/gaming`}>← {zh?"游戏":"Gaming"}</Link><p className="eyebrow">{zh?"角色 / 场景 / 修改":"ART / CHARACTER / REVISION"}</p><h1>{copy.title}</h1><p>{copy.deck}</p><span>{copy.label}</span><a className="journal-cta" href="#art-collection">{zh?"查看三张作品":"Explore the three images"} ↘</a></div><div className="art-cover"><Image src={artPath(artworks[0].id)} alt={artworks[0][locale].alt} width={1122} height={1402} unoptimized priority/><span aria-hidden="true">LJL / CREATIVE NOTEBOOK</span></div></header>
    <section id="art-collection" aria-label={zh?"作品展览":"Selected images"}><header className="art-collection-heading"><div><p className="eyebrow">{zh?"三幅画 / 三种氛围":"THREE IMAGES / THREE MOODS"}</p><h2>{zh?"从设定，到细节。":"Read the scene, then the detail."}</h2></div><p>{zh?"先看整幅画，也可以展开每张作品旁的细读。放大后选择“画面细读”，点选标记，就能对照原图查看局部。":"Start with the complete image or unfold its reading notes. In the enlarged viewer, choose Close reading and select a marker to inspect a detail beside the original."}</p></header><ArtViewer locale={locale}/></section>
    <ReadingSurface locale={locale} minutes={6}><section className="art-process article-prose" id="article-text" aria-labelledby="art-process-title" data-motion-scene="section"><p className="eyebrow">{zh?"创作过程":"THE CREATIVE DIRECTION"}</p><h2 id="art-process-title">{zh?"创作时，我反复推敲这些细节。":"The details I kept revisiting."}</h2><ol>{copy.steps.map((step,i)=><li key={step.title}><span>0{i+1}</span><div><h3>{step.title}</h3><p>{step.body}</p></div></li>)}</ol><p className="art-credit">{zh?"最终幻想 XIV 题材的个人同人创作。游戏及相关角色设定属于 Square Enix；图像为 AI 辅助生成，个人负责创意要求与修改方向。":"Personal fan art inspired by Final Fantasy XIV. The game and its character settings belong to Square Enix. Images were generated with AI assistance; my role was the creative brief and revision direction."}</p><a href={zh?"https://ff.web.sdo.com/":"https://na.finalfantasyxiv.com/jobguide/blackmage/"} target="_blank" rel="noreferrer">{zh?"最终幻想 XIV 国服官网":"Black mage · Official job guide"} ↗</a></section></ReadingSurface>
    <nav className="art-onward" aria-label={zh?"继续探索":"Continue exploring"}><Link href={`${prefix}/gaming/windows-and-chance`}><span>{zh?"从画面回到游戏":"Back to the game"}</span><strong>{zh?"准备之后，还要等一口。":"Prepared, still uncertain."}</strong> ↗</Link><Link href={`${prefix}/life/notes/giving-an-idea-a-shape`}><span>{zh?"再聊聊网站设计":"Another kind of design"}</span><strong>{zh?"让一个想法，变得足够具体。":"Give an idea enough shape to work with."}</strong> ↗</Link></nav>
  </article>;
}
