import { TideEntry } from "@/components/tideglass/page";
import { SectionFilter } from "@/components/section-filter";
import Image from "next/image";
import { NightEntry } from "@/components/night-lines/page";
import { FinishEntry } from "@/components/finish-camera/finish-page";
import { CellEntry } from "@/components/cell-studio/cell-page";
import { TourEntry } from "@/components/route-weaver/tour-page";
import { LinkageEntry } from "@/components/linkage-atelier/linkage-page";
import { RhythmEntry } from "@/components/rhythm-loom/rhythm-page";
import { FractalEntry } from "@/components/fractal-voyage/fractal-page";
import { PhotonEntry } from "@/components/photon-relay/photon-page";
import { WaveEntry } from "@/components/wave-observatory/wave-page";
import { FoundryEntry } from "@/components/form-foundry/foundry-page";
import { EchoEntry } from "@/components/echo-atlas/echo-page";
import { GardenEntry } from "@/components/signal-garden/garden-page";
import { WeaveEntry } from "@/components/network-weave/weave-page";
import { ShiftGridEntry } from "@/components/shift-grid/shift-grid-page";
import { FilmEntry } from "@/components/race-film/race-film-page";
import { FrameStudioFeature } from "@/components/frame-studio/frame-studio-feature";
import { RaceWeekendEntry } from "@/components/formula-1/race-weekend-case";
import { DistrictEntry } from "@/components/district/district-feature";
import { ResilienceChapterLink } from "@/components/resilience/resilience-feature";
import { FlowRelayEntry } from "@/components/flow-relay/flow-relay-entry";
import {TimeBridgeInvitation} from "@/components/life/time-bridge-invitation";
import { WorkDecisionCasesEntry } from "@/components/work/work-decision-cases";
import {OcbcEntry} from "@/components/work/ocbc-entry";
import {UpCloseEntry} from "@/components/work/upclose-entry";
import { ExhibitionEntry } from "@/components/exhibition/exhibition-page";
import {GearLabEntry} from "@/components/gaming/gear-lab";
import { OfferEntry } from "@/components/offer-studio/offer-case";
import { BrandPlayEntry } from "@/components/brand-play/brand-play-case";
import { PillarReadingIndex } from "@/components/pillar-reading-index";
import { ReadingCompanion } from "@/components/reading-companion";
import { MediaShelf } from "@/components/media-shelf";
import { QualifyingEntry } from "@/components/formula-1/qualifying-case";
import { PitWallEntry } from "@/components/formula-1/pit-wall-entry";
import { CircuitWorkshopEntry } from "@/components/formula-1/circuit-workshop-case";
import {RaceVaultEntry} from "@/components/formula-1/race-vault-case";
import {ApexCircuitEntry} from "@/components/formula-1/apex-circuit-case";
import {StintStudioEntry} from "@/components/formula-1/stint-studio-case";
import { SeasonRunInEntry } from "@/components/formula-1/season-run-in-case";
import {DecisionTheatreEntry} from "@/components/decision-theatre-entry";
import { ServicePlanningEntry } from "@/components/work/service-planning-case";
import { UrbanSystemsEntry } from "@/components/work/urban-systems-case";
import { CaseComparison } from "@/components/work/case-comparison";
import {ChapterEntry} from "@/components/chapter-entry";
import {CaseConnections} from "@/components/work/case-connections";
import {SustainableEducationEntry} from "@/components/work/sustainable-education-case";
import { MicrogridEntry } from "@/components/work/microgrid-entry";
import {ProjectFieldbook} from "@/components/work/project-fieldbook";
import { ArtInvitation } from "@/components/gaming/art-invitation";
import { EditionAtelierEntry } from "@/components/exhibition/edition-atelier-case";
import {OrbitStudioEntry} from "@/components/life/orbit-studio-case";
import {LightStudioEntry} from "@/components/life/light-studio-case";
import {MixRoomEntry} from "@/components/life/mix-room-case";
import {PulseLoomEntry} from "@/components/life/pulse-loom-case";
import { SoundRoomEntry } from "@/components/life/sound-room-case";
import {BayesLensEntry} from "@/components/work/bayes-lens-case";
import {QueueStudioEntry} from "@/components/work/queue-studio-case";
import { ProjectLoomEntry } from "@/components/work/project-loom-case";
import { LifeJournal } from "@/components/life/life-journal";
import { GameCabinet } from "@/components/gaming/game-cabinet";
import { DecisionNotebook } from "@/components/work/decision-notebook";
import { RequirementsCaseEntry } from "@/components/work/requirements-case";
import {GravitySlingEntry} from "@/components/gaming/gravity-sling-case";
import {ClockworkTrailsEntry} from "@/components/gaming/clockwork-trails-case";
import { RaidJournal } from "@/components/gaming/raid-journal";
import { FishingWindowDesk } from "@/components/gaming/fishing-window-desk";
import Link from "next/link";
import { StartInvitation } from "@/components/life/start-invitation";
import { RaceDataStudio } from "@/components/formula-1/race-data-studio";
import { RaceWeekend } from "@/components/race-weekend";
import { WorkflowNotebook } from "@/components/workflow-notebook";
import { LearningNetwork } from "@/components/learning-network";
import { CoverArtwork } from "@/components/cover-artwork";
import { coverStories } from "@/lib/cover-stories";
import type { PillarContent } from "@/lib/pillar-content";
import { hrefFor, navigation } from "@/lib/site";

export function PillarPage({ content }: { content: PillarContent }) {
  const locale = content.locale;
  const zh = locale === "zh";
  const story = coverStories.find(item => item.id === content.id)!;
  return <article className={`pillar pillar--${content.variant}`} lang={locale === "zh" ? "zh-CN" : "en"} data-pillar-variant={content.variant}>
    <header className="pillar-hero" data-motion-scene="hero">
      <div className="pillar-hero__copy"><p className="eyebrow">{content.overline}</p><h1>{content.title}</h1><p className="pillar-thesis">{content.thesis}</p></div>
      <div className="pillar-cover-art">{content.id==="work"?<Link className="cover-photo reel-cover" data-artwork="reel" href={(zh?"/zh":"")+"/work/reel"}>
        <Image src="/images/reel/0.webp" alt="" width={1200} height={673} unoptimized loading="eager" fetchPriority="high"/>
        <span>{zh?"一步之差 · 互动作品集":"One Move · Playable portfolio"} ↗</span>
      </Link>:<CoverArtwork story={story} eager />}</div>
      <div className="pillar-introduction">{content.introduction.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      <nav className="pillar-cover-links" aria-label={zh ? "频道精选" : "Featured in this chapter"}>
        {story.links.map((path, index) => <Link key={path} href={(zh ? "/zh" : "") + path} data-surface-motion="true">
          <span>{story.labels[locale][index]}</span><span aria-hidden="true">↗</span>
        </Link>)}
      </nav>
    </header>
    <SectionFilter topic={content.id} locale={locale}/>
    <PillarReadingIndex topic={content.id} locale={locale}/>
    <template data-slice={content.id==="life"?"2":content.id==="formula-1"?"1":content.id==="gaming"?"3":"2"}/>
    {content.id === "formula-1" ? <><FinishEntry locale={locale}/><FilmEntry locale={locale} /><ShiftGridEntry locale={locale} puzzle="pit" /></> : null}
    <div className="edition-bridges">
    <ResilienceChapterLink locale={locale} topic={content.id}/>
    {content.id === "life" || content.id === "work" ? <DistrictEntry locale={locale} id={content.id === "life" ? "station" : "campus"}/> : null}
    </div>
    {content.id === "gaming" ? <><TideEntry locale={locale} solo/><ShiftGridEntry locale={locale} /><GearLabEntry locale={locale}/></> : null}
    {content.id === "life" ? <><NightEntry locale={locale} />
      <FrameStudioFeature locale={locale} /><template data-slice="1"/><LifeJournal locale={locale} /><template data-slice="2"/><TimeBridgeInvitation locale={locale}/><template data-slice="3"/><EditionAtelierEntry locale={locale}/><div className="edition-panes edition-audio"><SoundRoomEntry locale={locale}/><PulseLoomEntry locale={locale}/><LightStudioEntry locale={locale}/><MixRoomEntry locale={locale}/><OrbitStudioEntry locale={locale}/></div></> : <><template data-slice="1"/><section className="pillar-lenses" data-motion-scene="section" aria-labelledby={`${content.id}-lenses`}>
      <div className="pillar-section-heading"><p className="eyebrow">{content.ui.lensesOverline}</p><h2 id={`${content.id}-lenses`}>{content.lensesHeading}</h2></div>
      <ol>{content.lenses.map((lens, index) => <li key={lens.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{lens.title}</h3><p>{lens.body}</p></li>)}</ol>
    </section>
    <section className="pillar-thread" data-motion-scene="section" aria-labelledby={`${content.id}-thread`}>
      <p className="eyebrow">{content.thread.marker}</p><div><h2 id={`${content.id}-thread`}>{content.thread.title}</h2><p>{content.thread.body}</p>{content.thread.href && content.thread.cta ? <Link className="pillar-thread__link" href={content.thread.href}>{content.thread.cta}<span aria-hidden="true">↗</span></Link> : null}</div><aside aria-label={content.ui.evidenceNote}>{content.thread.note}</aside>
    </section>
    </>}
    {content.id === "work" ? <><template data-slice="2"/><WeaveEntry locale={locale} /><template data-slice="1"/><WorkDecisionCasesEntry locale={locale}/><div className="edition-panes"><OcbcEntry locale={locale}/><UpCloseEntry locale={locale}/></div><DecisionTheatreEntry locale={locale}/><ChapterEntry locale={locale} section="work"/><CaseConnections locale={locale}/><ExhibitionEntry locale={locale}/><CaseComparison locale={locale}/><div className="edition-panes"><RequirementsCaseEntry locale={locale} /><SustainableEducationEntry locale={locale} /></div><template data-slice="2"/><MicrogridEntry locale={locale} /><template data-slice="1"/><div className="edition-panes"><UrbanSystemsEntry locale={locale}/><BrandPlayEntry locale={locale}/></div><div className="edition-panes"><OfferEntry locale={locale}/><ServicePlanningEntry locale={locale}/></div><template data-slice="2"/><ProjectLoomEntry locale={locale}/><QueueStudioEntry locale={locale}/><BayesLensEntry locale={locale}/><template data-slice="3"/><ProjectFieldbook locale={locale} /><WorkflowNotebook locale={locale} /><DecisionNotebook locale={locale} /><LearningNetwork locale={locale} /></> : content.id === "formula-1" ? <><template data-slice="2"/><div className="edition-panes edition-racing"><ApexCircuitEntry locale={locale}/><CircuitWorkshopEntry locale={locale}/><RaceVaultEntry locale={locale}/><SeasonRunInEntry locale={locale}/><StintStudioEntry locale={locale}/><RaceWeekendEntry locale={locale}/><QualifyingEntry locale={locale}/><PitWallEntry locale={locale}/></div><template data-slice="3"/><RaceWeekend locale={locale} /><RaceDataStudio locale={locale} /><StartInvitation locale={locale} context="race"/><BrandPlayEntry locale={locale}/></> : content.id === "gaming" ? <><RaidJournal locale={locale} /><template data-slice="2"/><GameCabinet locale={locale} /><template data-slice="3"/><div className="edition-panes"><GravitySlingEntry locale={locale}/><ClockworkTrailsEntry locale={locale}/></div><ArtInvitation locale={locale} /><EditionAtelierEntry locale={locale}/><template data-slice="1"/><FishingWindowDesk locale={locale} /></> : null}
    <template data-slice="3"/>{content.id==="life"||content.id==="gaming"?<section className="edition-studios" aria-labelledby="edition-studios-title">
      <header><p className="eyebrow">{zh?"实验与创作":"PLAY & MAKE"}</p>
        <h2 id="edition-studios-title">{zh?"十间工作室":"Ten studios"}</h2></header>
      <div><CellEntry locale={locale}/>
        <TourEntry locale={locale}/>
        <LinkageEntry locale={locale}/>
        <RhythmEntry locale={locale}/>
        <FractalEntry locale={locale}/>
        <PhotonEntry locale={locale}/>
        <WaveEntry locale={locale}/>
        <FoundryEntry locale={locale}/>
        <EchoEntry locale={locale}/>
        <GardenEntry locale={locale}/></div>
    </section>:null}
    <template data-slice={content.id==="gaming"||content.id==="life"?"3":"2"}/>
    <FlowRelayEntry locale={locale} topic={content.id}/>
    <template data-slice="4"/><ReadingCompanion topic={content.id} locale={locale}/><MediaShelf topic={content.id} locale={locale}/>
    <nav data-motion-scene="context" className="pillar-related" aria-labelledby={`${content.id}-related`}>
      <p className="eyebrow">{content.ui.relatedOverline}</p><h2 id={`${content.id}-related`}>{content.relatedHeading}</h2>
      <ul>{content.related.map((item) => <li key={item.route}><Link href={hrefFor(locale, item.route)}><span>{navigation[locale][item.route]}</span><small>{item.description}</small><b aria-hidden="true">↗</b></Link></li>)}</ul>
    </nav>
  </article>;
}
