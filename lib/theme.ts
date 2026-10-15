export type ThemePreference = "light" | "dark" | "auto";
export const themeStorageKey = "ronaldo-theme";
// Resolve the initial paint locally, before the document body is parsed.
export const themeInit = `(function(){var p='auto';try{var s=localStorage.getItem('${themeStorageKey}');if(s==='light'||s==='dark')p=s}catch(e){}var d=document.documentElement;d.dataset.themePreference=p;d.dataset.theme=p==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p})();`;
