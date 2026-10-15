import type { Locale } from "@/lib/site";
import { publicProfiles } from "@/lib/public-profiles";

export function PublicProfiles({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  return <ul className={`public-profiles${compact ? " public-profiles--compact" : ""}`} aria-label={locale === "en" ? "Public profiles" : "公开个人主页"}>
    {publicProfiles[locale].map(profile => <li key={profile.id}><a className={`public-profile public-profile--${profile.id}`} href={profile.href} target="_blank" rel="noreferrer"><span className="public-profile__label">{profile.label}</span><strong>{profile.name}</strong>{!compact && <p>{profile.description}</p>}<span className="public-profile__arrow" aria-hidden="true">↗</span></a></li>)}
  </ul>;
}
