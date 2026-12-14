import { SectionFilter } from "@/components/section-filter";
import { ReelEntry } from "@/components/reel/page";
import { NightEntry } from "@/components/night-lines/page";
import { RecentStudios } from "@/components/recent-studios";
import { WeaveEntry } from "@/components/network-weave/weave-page";
import { ShiftGridEntry } from "@/components/shift-grid/shift-grid-page";
import { LastSignalFeature } from "@/components/last-signal/last-signal-feature";
import { ArticleAtlas } from "@/components/article-atlas";
import { ExploreMasthead } from "@/components/explore-masthead";
import { FlowRelayEntry } from "@/components/flow-relay/flow-relay-entry";
import { ConceptCompassEntry } from "@/components/concept-compass-entry";
import { ContentDirectory } from "@/components/content-directory";
import { CrossLens } from "@/components/cross-lens";
import { DataStudioEntry } from "@/components/data-studio-case";
import { DecisionReplay } from "@/components/decision-replay";
import { DecisionTheatreEntry } from "@/components/decision-theatre-entry";
import { ExhibitionEntry } from "@/components/exhibition/exhibition-page";
import { ExperimentDeckEntry } from "@/components/experiment-deck-case";
import { ExplorationStudio } from "@/components/exploration-studio";
import { FieldArchiveEntry } from "@/components/field-archive-case";
import { LearningAtlasEntry } from "@/components/learning-atlas-case";
import { RouteBuilderEntry } from "@/components/route-builder-case";
import { ThresholdMap } from "@/components/threshold-map";
import { TimeRoute } from "@/components/time-route";
import type { Locale } from "@/lib/site";

export function ExplorePage({ locale }: { locale: Locale }) {
  return <>
    <ExploreMasthead locale={locale} />
    <SectionFilter locale={locale} topic="explore"/>
    <template data-slice="1"/><ContentDirectory locale={locale} />
    <template data-slice="2"/><ReelEntry locale={locale}/>
    <NightEntry locale={locale} />
      <RecentStudios locale={locale} />
    <WeaveEntry locale={locale} />
    <ShiftGridEntry locale={locale} />
    <LastSignalFeature locale={locale} />
    <FlowRelayEntry locale={locale} />
    <template data-slice="3"/><ArticleAtlas locale={locale} />
    <template data-slice="4"/><ExplorationStudio locale={locale}>{{
      "time-route": <TimeRoute locale={locale} />,
      "decision-replay": <DecisionReplay locale={locale} />,
      "threshold-map": <ThresholdMap locale={locale} />,
      "cross-lens": <CrossLens locale={locale} />,
    }}</ExplorationStudio>
    <div className="edition-exhibits">
    <div className="exhibition-directory-entry"><DecisionTheatreEntry locale={locale} /></div>
    <div className="exhibition-directory-entry"><ConceptCompassEntry locale={locale} /></div>
    <div className="exhibition-directory-entry"><ExhibitionEntry locale={locale} /></div>
    <div className="exhibition-directory-entry"><DataStudioEntry locale={locale} /></div>
    <div className="exhibition-directory-entry"><FieldArchiveEntry locale={locale} /></div>
    <div className="exhibition-directory-entry"><LearningAtlasEntry locale={locale} /></div>
    <div className="exhibition-directory-entry"><RouteBuilderEntry locale={locale} /></div>
    <div className="exhibition-directory-entry"><ExperimentDeckEntry locale={locale} /></div>
    </div>
  </>;
}
