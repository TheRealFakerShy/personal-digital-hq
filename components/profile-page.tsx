import { LearningAtlasEntry } from "@/components/learning-atlas-case";
import { ExhibitionEntry } from "@/components/exhibition/exhibition-page";
import { FieldArchiveEntry } from "@/components/field-archive-case";
import { CourseArchive } from "@/components/course-archive";
import { ProfileTrails } from "@/components/profile-trails";
import Link from "next/link";
import { InquiryDesk } from "@/components/inquiry-desk";
import { PortraitStudio } from "@/components/portrait-studio";
import { CvEntry } from "@/components/cv-entry";
import type { AboutContent, ContactContent, NowContent, ProfileContent } from "@/lib/profile-content";
import { hrefFor, navigation } from "@/lib/site";
import { PublicResources } from "@/components/public-resources";
import { PublicProfiles } from "@/components/public-profiles";
import { ProfileMotion } from "@/components/profile-motion";
import { aboutBackground } from "@/lib/about-background";

function Background({ locale }: { locale: "en" | "zh" }) {
  const background = aboutBackground[locale];
  return <section className="about-background" aria-labelledby="about-background-heading"><header><p className="eyebrow">{background.educationLabel} / {background.experienceLabel}</p><h2 id="about-background-heading">{background.heading}</h2><p>{background.introduction}</p></header><div className="about-background__columns">{[{ heading: background.educationLabel, items: background.education }, { heading: background.experienceLabel, items: background.experience }].map((group) => <div key={group.heading}><h3>{group.heading}</h3><ol>{group.items.map((item) => <li key={item.title}><span>{item.period}</span><h4>{item.title}</h4><strong>{item.detail}</strong><p>{item.body}</p></li>)}</ol></div>)}</div></section>;
}

function Related({ content }: { content: ProfileContent }) {
  return <nav className="profile-related" aria-labelledby={`${content.id}-related`}><p className="eyebrow">{content.relatedHeading}</p><h2 id={`${content.id}-related`}>{content.relatedHeading}</h2><ul>{content.related.map((item) => <li key={item.route}><Link href={hrefFor(content.locale, item.route)}><strong>{navigation[content.locale][item.route]}</strong><span>{item.description}</span><b aria-hidden="true">↗</b></Link></li>)}</ul></nav>;
}

function ProfileLinks({content}:{content:ProfileContent}){
  const zh=content.locale==="zh";
  const list=content.id==="about"?[
    ["personal-tours","人物导览","Personal tours"],["cv-entry-title","简历","CV"],
    ["resources-title","公开资料","Resources"],["about-journey","城市足迹","Journey"]
  ]:content.id==="contact"?[
    ["inquiry-desk","写信","Write"],["contact-cues","话题","Topics"],["contact-channel","公开账号","Profiles"]
  ]:[];
  return list.length?<nav className="folio-links" aria-label={zh?"快速前往":"Jump to"}>
    {list.map(([id,cn,en])=><a key={id} href={"#"+id}>{zh?cn:en} <span aria-hidden="true">↓</span></a>)}
  </nav>:null;
}

function About({ content }: { content: AboutContent }) {
  return <><PortraitStudio locale={content.locale} /><ProfileTrails locale={content.locale} /><ExhibitionEntry locale={content.locale}/><section className="about-identities" aria-labelledby="about-identities"><h2 id="about-identities">{content.identityHeading}</h2><ol>{content.identities.map((item) => <li key={item.mark}><span aria-hidden="true">{item.mark}</span><strong>{item.name}</strong><small>{item.role}</small></li>)}</ol></section><Background locale={content.locale} /><LearningAtlasEntry locale={content.locale} /><CourseArchive locale={content.locale}/><FieldArchiveEntry locale={content.locale}/><CvEntry locale={content.locale} /><PublicProfiles locale={content.locale} /><PublicResources locale={content.locale} /><section className="about-pillars" aria-labelledby="about-pillars"><h2 id="about-pillars">{content.pillarsHeading}</h2><div>{content.pillars.map((item, index) => <Link key={item.route} href={hrefFor(content.locale, item.route)}><small>0{index + 1}</small><strong>{item.label}</strong><span>{item.description}</span></Link>)}</div></section><section className="about-method" aria-labelledby="about-method"><h2 id="about-method">{content.methodHeading}</h2><ol>{content.methods.map((item) => <li key={item.name}><h3>{item.name}</h3><p>{item.body}</p></li>)}</ol></section><section className="about-journey" aria-labelledby="about-journey"><div><p className="eyebrow">{content.journeyOverline}</p><h2 id="about-journey">{content.journeyHeading}</h2><p>{content.journeyBody}</p></div><ol>{content.journey.map((place) => <li key={place}>{place}</li>)}</ol></section></>;
}

function Now({ content }: { content: NowContent }) {
  return <><section className="now-date" aria-label={content.dateLabel}><span>{content.dateLabel}</span><time dateTime={content.snapshot.updatedAt}>{content.snapshot.displayDate}</time></section><section className="now-ledger" data-motion-scene="section" aria-labelledby="now-ledger"><h2 id="now-ledger">{content.ledgerHeading}</h2><ol>{content.snapshot.items.map((item, index) => <li key={item.id}><span>0{index + 1}</span><div><p className="eyebrow">{item.label}</p><h3>{item.value}</h3><p>{item.detail}</p></div><Link href={hrefFor(content.locale, item.route)} aria-label={`${navigation[content.locale][item.route]} — ${item.value}`}>{navigation[content.locale][item.route]} <b aria-hidden="true">↗</b></Link></li>)}</ol></section><aside className="now-disclosure">{content.maintenanceNote}</aside></>;
}

function Contact({ content }: { content: ContactContent }) {
  return <><InquiryDesk locale={content.locale} /><section className="contact-cues" data-motion-scene="section" aria-labelledby="contact-cues"><h2 id="contact-cues">{content.cuesHeading}</h2><ul>{content.cues.map((cue) => <li key={cue.route}><Link href={hrefFor(content.locale, cue.route)}><strong>{cue.label}</strong><span>{cue.prompt}</span></Link></li>)}</ul></section><section className="contact-channel" aria-labelledby="contact-channel"><div aria-hidden="true" className="contact-aperture"><i /></div><div><p className="eyebrow">{content.channelOverline}</p><h2 id="contact-channel">{content.channelHeading}</h2><p>{content.channelDescription}</p><PublicProfiles locale={content.locale} /></div></section><aside className="contact-privacy" aria-labelledby="contact-privacy"><h2 id="contact-privacy">{content.privacyHeading}</h2><p>{content.privacyBody}</p></aside></>;
}

export function ProfilePage({ content }: { content: ProfileContent }) {
  return <article className={`profile profile--${content.id}`} lang={content.locale === "zh" ? "zh-CN" : "en"} data-profile-variant={content.variant}>{content.id === "about" ? <ProfileMotion /> : null}<header className="profile-hero" data-motion-scene="hero"><div><p className="eyebrow">{content.overline}</p><h1>{content.title}</h1></div><div><p className="profile-thesis">{content.thesis}</p><p>{content.introduction}</p></div><span aria-hidden="true">{content.heroMark}</span></header><ProfileLinks content={content}/>{content.id === "about" ? <About content={content} /> : content.id === "now" ? <Now content={content} /> : <Contact content={content} />}<Related content={content} /></article>;
}

