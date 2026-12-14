import { SectionFilter } from "@/components/section-filter";
import { ReelEntry } from "@/components/reel/page";
import { NightEntry } from "@/components/night-lines/page";
import { RecentStudios } from "@/components/recent-studios";
import { WeaveEntry } from "@/components/network-weave/weave-page";
import { ShiftGridEntry } from "@/components/shift-grid/shift-grid-page";
import { FrameStudioFeature } from "@/components/frame-studio/frame-studio-feature";
import { LastSignalFeature } from "@/components/last-signal/last-signal-feature";
import { windTunnelPath, windTunnelTitle } from "@/lib/decision-wind-tunnel";
import { ExperimentFeature } from "@/components/experiment-desk/experiment-desk-feature";
import { DistrictFeature } from "@/components/district/district-feature";
import { ResilienceFeature } from "@/components/resilience/resilience-feature";
import { FlowRelayEntry } from "@/components/flow-relay/flow-relay-entry";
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
      <nav className="edition-jumps" aria-label={locale==="zh"?"首页速览":"Home highlights"}>
        {[
          ["#reel-feature","New releases","最近新增"],
          ["#signals","Four interests","四种热爱"],
          [(locale==="zh"?"/zh":"")+"/life#reading-pairs","Reading desk","对读桌"],
          ["#journey-title","Journey","求学足迹"],
        ].map(([href,en,zh],i)=><a key={href} href={href}><span>0{i+1}</span>{locale==="zh"?zh:en}<b aria-hidden="true">{i===2?"↗":"↓"}</b></a>)}
      </nav>
      <SectionFilter locale={locale} topic="home"/>
      <template data-slice="1"/><ReelEntry locale={locale}/>
      <NightEntry locale={locale} />
      <RecentStudios locale={locale} />
      <template data-slice="2"/><div className="edition-panes">
      <WeaveEntry locale={locale} />
      <ShiftGridEntry locale={locale} />
      <FrameStudioFeature locale={locale} />
      <LastSignalFeature locale={locale} />
      </div>
      <ExperimentFeature locale={locale} />
      <template data-slice="3"/><HomeThesis thesis={content.thesis} />
      <template data-slice="2"/><DistrictFeature locale={locale} />
      <StudioShelf locale={locale} />
      <ResilienceFeature locale={locale} />
      <FlowRelayEntry locale={locale} />
      <div className="tour-invitation"><p>{locale === "zh" ? "六个情境，三个优先级，哪一个选择能赢？" : "Which of four options wins when you set the priorities?"}</p><Link href={(locale === "zh" ? "/zh" : "") + windTunnelPath}>{windTunnelTitle[locale]}</Link></div>
      <template data-slice="3"/><SignalStoryEngine content={content.signalEngine} locale={locale} />
      <CinematicChapters locale={locale}/>
      <SelectedThreads content={content.selectedThreads} locale={locale} />
      <CourseArchive locale={locale}/>
      <DecisionTheatreEntry locale={locale}/>
      <PortraitInvitation locale={locale} />
      <div className="tour-invitation"><p>{locale === "zh" ? "想从你的兴趣出发？" : "Prefer a route shaped around your interests?"}</p><Link href={`${locale === "zh" ? "/zh" : ""}/about#personal-tours`}>{locale === "zh" ? "选择一条人物导览" : "Choose a personal tour"} ↗</Link></div>
      <template data-slice="4"/><SignalDispatch locale={locale} />
      <FieldNotes content={content.fieldNotes} locale={locale} />
      <NowSnapshot content={content.now} />
      <template data-slice="3"/><JourneyTimeline content={content.journey} />
      <ContactClosing content={content.contact} locale={locale} />
    </div>
  );
}
