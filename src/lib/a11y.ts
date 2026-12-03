export const A11Y_STORAGE_KEY = "a11y";

/**
 * Inline script for <head>: applies saved accessibility preferences before
 * the first paint, so large-text / grayscale users never see a flash.
 */
export const a11yBootScript = `try{var p=JSON.parse(localStorage.getItem("${A11Y_STORAGE_KEY}")||"{}"),d=document.documentElement;if(p.fs)d.dataset.fs=p.fs;if(p.gray)d.dataset.gray="1"}catch(e){}`;
