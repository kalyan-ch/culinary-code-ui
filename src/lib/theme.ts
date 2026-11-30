/** localStorage key for the theme choice (design handoff spec §1). */
export const THEME_KEY = "cc-theme";

/** Runs in <head> before first paint (layout.tsx) so a saved theme never flashes. */
export const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
