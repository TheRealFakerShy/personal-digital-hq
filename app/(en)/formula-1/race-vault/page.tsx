import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {RaceVaultCase} from "@/components/formula-1/race-vault-case";
export const metadata:Metadata={title:"Race Vault · Replay, Compare and Challenge",description:"Replay six-car races, compare lap speed and elapsed-time profiles, inspect driving time, export recordings and share a result for friends to chase.",alternates:{canonical:"/formula-1/race-vault",languages:{en:"/formula-1/race-vault","zh-CN":"/zh/formula-1/race-vault"}}};
export default function Page(){return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/race-vault"><RaceVaultCase locale="en"/></SiteShell>;}
