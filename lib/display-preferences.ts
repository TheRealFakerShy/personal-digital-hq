export const displayKey = "ljl-display-v1";
export const displayEvent = "ljl-display-change";
export const displayOptions = {
  style: ["signature", "glass", "editorial"],
  layout: ["comfortable", "wide"],
  motion: ["system", "reduced"],
  transparency: ["normal", "reduced"],
  text: ["standard", "large"],
  navigation: ["hover", "click"],
} as const;
export type DisplayPreferences = { [K in keyof typeof displayOptions]: typeof displayOptions[K][number] };
export const displayDefaults: DisplayPreferences = {style:"signature",layout:"comfortable",motion:"system",transparency:"normal",text:"standard",navigation:"hover"};
export function decodeDisplay(raw: string | null): DisplayPreferences {
  const result = {...displayDefaults};
  if (!raw || raw.length > 2048) return result;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return result;
    for (const key of Object.keys(displayOptions) as (keyof DisplayPreferences)[]) {
      const item = (value as Record<string, unknown>)[key];
      if (typeof item === "string" && (displayOptions[key] as readonly string[]).includes(item)) Object.assign(result,{[key]:item});
    }
  } catch {}
  return result;
}
export function applyDisplay(preferences: DisplayPreferences) {
  const root=document.documentElement;
  root.dataset.visualStyle=preferences.style;root.dataset.layout=preferences.layout;
  root.dataset.motionChoice=preferences.motion;root.dataset.transparency=preferences.transparency;
  root.dataset.textSize=preferences.text;root.dataset.navigation=preferences.navigation;
  root.dataset.displayPreferences=JSON.stringify(preferences);
}
// Runs before paint. Only the bounded, explicitly allowed values reach document attributes.
export const displayInit=`(function(){var o=${JSON.stringify(displayOptions)},d=${JSON.stringify(displayDefaults)},v=null;try{var s=localStorage.getItem('${displayKey}');if(s&&s.length<2049)v=JSON.parse(s)}catch(e){}if(v&&typeof v==='object'&&!Array.isArray(v))Object.keys(o).forEach(function(k){if(o[k].indexOf(v[k])>=0)d[k]=v[k]});var r=document.documentElement;r.dataset.visualStyle=d.style;r.dataset.layout=d.layout;r.dataset.motionChoice=d.motion;r.dataset.transparency=d.transparency;r.dataset.textSize=d.text;r.dataset.navigation=d.navigation;r.dataset.displayPreferences=JSON.stringify(d)})();`;
