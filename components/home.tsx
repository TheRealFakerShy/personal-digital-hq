import { parallelPath, parallelTitle } from "@/lib/parallel-stories";
import { windTunnelPath, windTunnelTitle } from "@/lib/decision-wind-tunnel";
import {DecisionTheatreEntry} from "@/components/decision-theatre-entry";
import {CinematicChapters} from "@/components/home/cinematic-chapters";
import { CourseArchive } from "@/components/course-archive";
import Link from "next/link";
import { SignalDispatch } from "@/components/signal-dispatch";
import { PortraitInvitation } from "@/components/portrait-invitation";
import { ContactClosing } from "@/components/home/contact-closing";
import { FieldNotes } from "@/components/home/field-notes";
import { Hero } from "@/components/home/hero";
import { HomeThesis } from "@/components/home/identity-thesis";
import { JourneyTimeline } from "@/components/home/journey-timeline";
import { MotionController } from "@/components/home/motion-controller";
import { NowSnapshot } from "@/components/home/now-snapshot";
import { SelectedThreads } from "@/components/home/selected-threads";
import { StudioShelf } from "@/components/home/studio-shelf";
import { SignalStoryEngine } from "@/components/home/signal-story-engine";
import { homeContent } from "@/lib/home-content";
import type { Locale } from "@/lib/site";

export function Home({ locale }: { locale: Locale }) {
  const content = homeContent[locale];

  return (
    <div className="home" lang={content.lang}>
      <MotionController />
      <Hero content={content.hero} locale={locale} />
      <HomeThesis thesis={content.thesis} />
      <StudioShelf locale={locale} />
      <nav className="tour-invitation" aria-label={locale === "zh" ? "精选互动" : "Featured interactive stories"}><Link href={(locale === "zh" ? "/zh" : "") + parallelPath}>{parallelTitle[locale]}</Link><Link href={(locale === "zh" ? "/zh" : "") + windTunnelPath}>{windTunnelTitle[locale]}</Link></nav>
      <SignalStoryEngine content={content.signalEngine} locale={locale} />
      <CinematicChapters locale={locale}/>
      <SelectedThreads content={content.selectedThreads} locale={locale} />
      <CourseArchive locale={locale}/>
      <DecisionTheatreEntry locale={locale}/>
      <PortraitInvitation locale={locale} />
      <div className="tour-invitation"><p>{locale === "zh" ? "想从你的兴趣出发？" : "Prefer a route shaped around your interests?"}</p><Link href={`${locale === "zh" ? "/zh" : ""}/about#personal-tours`}>{locale === "zh" ? "选择一条人物导览" : "Choose a personal tour"} ↗</Link></div>
      <SignalDispatch locale={locale} />
      <FieldNotes content={content.fieldNotes} locale={locale} />
      <NowSnapshot content={content.now} />
      <JourneyTimeline content={content.journey} />
      <ContactClosing content={content.contact} locale={locale} />
    </div>
  );
}
