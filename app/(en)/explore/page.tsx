import { ConceptCompassEntry } from "@/components/concept-compass-entry";
import { ExperimentDeckEntry } from "@/components/experiment-deck-case";
import { RouteBuilderEntry } from "@/components/route-builder-case";
import { LearningAtlasEntry } from "@/components/learning-atlas-case";
import { ExplorationStudio } from "@/components/exploration-studio";
import { TimeRoute } from "@/components/time-route";
import { ThresholdMap } from "@/components/threshold-map";
import { DecisionReplay } from "@/components/decision-replay";
import { CrossLens } from "@/components/cross-lens";
import { ExhibitionEntry } from "@/components/exhibition/exhibition-page";
import { FieldArchiveEntry } from "@/components/field-archive-case";
import { DataStudioEntry } from "@/components/data-studio-case";
import { ContentDirectory } from "@/components/content-directory";
import type { Metadata } from "next";
import { ArticleAtlas } from "@/components/article-atlas";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "Explore · The Signal Atlas", description: "Explore Ronaldo Li’s cases through connected concepts, an original-work exhibition, guided cross-pillar routes, exportable workbooks and a local reading list.", alternates: { canonical: "/explore", languages: { en: "/explore", "zh-CN": "/zh/explore" } } };
export default function Page() { return <SiteShell locale="en" alternateHref="/zh/explore"><ArticleAtlas locale="en" /><div className="exhibition-directory-entry"><ConceptCompassEntry locale="en" /></div><ExplorationStudio locale="en">{{"time-route": <TimeRoute locale="en" />, "decision-replay": <DecisionReplay locale="en" />, "threshold-map": <ThresholdMap locale="en" />, "cross-lens": <CrossLens locale="en" />}}</ExplorationStudio><div className="exhibition-directory-entry"><ExhibitionEntry locale="en"/></div><div className="exhibition-directory-entry"><DataStudioEntry locale="en" /></div><div className="exhibition-directory-entry"><FieldArchiveEntry locale="en" /></div><div className="exhibition-directory-entry"><LearningAtlasEntry locale="en" /></div><div className="exhibition-directory-entry"><RouteBuilderEntry locale="en" /></div><div className="exhibition-directory-entry"><ExperimentDeckEntry locale="en" /></div><ContentDirectory locale="en" /></SiteShell>; }
