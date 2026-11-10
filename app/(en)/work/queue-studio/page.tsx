import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {QueueStudioCase} from "@/components/work/queue-studio-case";
export const metadata:Metadata={title:"Queue Studio — Same arrivals. A different wait.",description:"Compare two service configurations with the same jobs. Replay queues, inspect mean and P95 waits, scan one to eight servers and export reproducible experiments.",alternates:{canonical:"/work/queue-studio",languages:{en:"/work/queue-studio","zh-CN":"/zh/work/queue-studio"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/queue-studio"><QueueStudioCase locale="en"/></SiteShell>;}
