import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {BayesLensCase} from "@/components/work/bayes-lens-case";
export const metadata:Metadata={title:"Bayes Lens · How Much Should One Signal Change Your Mind?",description:"Explore base rates, hits and false alarms through a population diagram, conditional probabilities, response costs, sensitivity comparisons and editable experiments.",alternates:{canonical:"/work/bayes-lens",languages:{en:"/work/bayes-lens","zh-CN":"/zh/work/bayes-lens"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/bayes-lens"><BayesLensCase locale="en"/></SiteShell>;}
