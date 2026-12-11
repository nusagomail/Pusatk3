/**
 * Inline, render-blocking theme bootstrap. Runs as the first element in <head>
 * so the correct palette is applied before first paint (no flash).
 * Keep it tiny and dependency-free: it is serialized into the HTML verbatim
 * (and later allowed by CSP via its hash).
 */
export const themeInitScript = `(function(){var d=document.documentElement,t=null;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark'){t='light';try{if(window.matchMedia('(prefers-color-scheme: dark)').matches)t='dark'}catch(e){}}d.dataset.theme=t})();`;
