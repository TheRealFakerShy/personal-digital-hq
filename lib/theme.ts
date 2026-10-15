export type ThemePreference = "light" | "dark" | "auto";
export type AutoSource = "system" | "clock" | "sun";
export const themeStorageKey = "ronaldo-theme";
export const autoSourceStorageKey = "ronaldo-auto-source";
// Unknown location uses the explicit 07:00–19:00 browser-local schedule until hydration.
export const themeInit = `(function(){var p='auto',a='clock';try{var s=localStorage.getItem('${themeStorageKey}'),v=localStorage.getItem('${autoSourceStorageKey}');if(s==='light'||s==='dark')p=s;if(v==='system'||v==='clock'||v==='sun')a=v}catch(e){}var h=new Date().getHours(),t=a==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):(h>=7&&h<19?'light':'dark');var d=document.documentElement;d.dataset.themePreference=p;d.dataset.autoSource=a;d.dataset.theme=p==='auto'?t:p})();`;
