// Estilos de la pagina de documentacion (tema Cyber-Terminal).
// Los inyecta lib/paginas.js dentro de <style>.
const estilosDocs=function(){
return `:root{--bg:#07080A;--pn:rgba(17,20,26,.72);--pn2:#0E1116;--ln:rgba(255,255,255,.08);--tx:#F3F4F6;--tn:#A3ABB8;--ap:#6B7280;--vd:#00FFA3;--vd2:#00D488;--vi:#A78BFA;--ci:#67E8F9;--rj:#F87171;--am:#FACC15;--mo:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;--sa:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color-scheme:dark;font-variant-numeric:tabular-nums}
*{box-sizing:border-box}html,body{margin:0}html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--tx);font-family:var(--sa);line-height:1.5;min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased}
body::before{content:'';position:fixed;inset:0;z-index:-2;background-image:linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px);background-size:26px 26px;-webkit-mask-image:radial-gradient(ellipse 90% 70% at 50% 22%,#000 20%,transparent);mask-image:radial-gradient(ellipse 90% 70% at 50% 22%,#000 20%,transparent)}
body::after{content:'';position:fixed;inset:0;z-index:-3;background:radial-gradient(58% 40% at 50% -8%,rgba(0,255,163,.1),transparent 70%),radial-gradient(46% 34% at 92% -4%,rgba(124,58,237,.12),transparent 72%)}
#bg{position:fixed;inset:0;z-index:-1;background-size:cover;background-position:center;display:none}
#bg::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,8,10,.86),rgba(7,8,10,.95))}
::selection{background:rgba(0,255,163,.25);color:#fff}
::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track{background:#11141A}::-webkit-scrollbar-thumb{background:#262B36;border-radius:8px;border:2px solid #11141A}
:focus-visible{outline:2px solid var(--vd);outline-offset:2px}
a{color:inherit}
.nav{position:sticky;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:10px 14px;padding:12px clamp(12px,3vw,22px);background:rgba(7,8,10,.8);backdrop-filter:blur(14px);border-bottom:1px solid var(--ln);flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:10px;font-family:var(--mo);font-weight:700;font-size:15px;white-space:nowrap}
.brand .term{color:var(--vd);background:rgba(0,255,163,.08);border:1px solid rgba(0,255,163,.3);border-radius:8px;padding:3px 8px;font-size:13px}
.brand .ver{font-size:10px;color:var(--ap);border:1px solid var(--ln);border-radius:999px;padding:2px 8px;font-weight:500}
.nav-r{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.sys{display:flex;align-items:center;gap:7px;font-family:var(--mo);font-size:11px;color:var(--tn);border:1px solid var(--ln);border-radius:999px;padding:6px 12px;white-space:nowrap}
.punto{width:8px;height:8px;border-radius:50%;background:var(--am);flex:none;transition:background .3s}
.punto.ok{background:var(--vd);box-shadow:0 0 10px rgba(0,255,163,.7);animation:pulsar 1.8s ease-in-out infinite}
.punto.err{background:var(--rj)}
@keyframes pulsar{0%,100%{opacity:1}50%{opacity:.35}}
#lat{color:var(--ap)}
.btn{font-family:var(--mo);font-size:12px;font-weight:600;color:var(--tx);background:rgba(17,20,26,.75);border:1px solid var(--ln);border-radius:9px;padding:8px 13px;cursor:pointer;transition:.2s;display:inline-flex;align-items:center;gap:7px;text-decoration:none;line-height:1.2}
.btn:hover{border-color:rgba(0,255,163,.4);box-shadow:0 0 0 3px rgba(0,255,163,.07);color:#fff}
.btn:active{transform:scale(.97)}
.wrap{max-width:1080px;margin:0 auto;padding:clamp(18px,3vw,28px) clamp(12px,3vw,20px) 70px}
.hero{text-align:center;padding:clamp(30px,6vw,58px) 8px 20px}
.pill{display:inline-flex;align-items:center;gap:8px;font-family:var(--mo);font-size:11px;letter-spacing:1.4px;color:var(--vd);background:rgba(0,255,163,.07);border:1px solid rgba(0,255,163,.28);border-radius:999px;padding:7px 15px;margin-bottom:22px;max-width:100%}
.hero h1{margin:0 0 16px;font-size:clamp(30px,6.4vw,50px);line-height:1.06;letter-spacing:-1.4px;font-weight:800}
.hero h1 .grad{background:linear-gradient(92deg,var(--vd),var(--ci) 52%,var(--vi));-webkit-background-clip:text;background-clip:text;color:transparent;display:inline-block}
.hero .sub{margin:0 auto 26px;color:var(--tn);font-size:clamp(13.5px,2.4vw,15px);max-width:640px;line-height:1.66}
.urlbox{max-width:660px;margin:0 auto 14px;display:flex;align-items:stretch;background:var(--pn);border:1px solid var(--ln);border-radius:12px;overflow:hidden;backdrop-filter:blur(12px);transition:border-color .2s}
.urlbox:hover{border-color:rgba(0,255,163,.25)}
.urlbox .sym{font-family:var(--mo);color:var(--vd);padding-left:14px;display:flex;align-items:center;font-size:14px;user-select:none}
.urlbox code{flex:1;min-width:0;font-family:var(--mo);font-size:13px;color:#E5E7EB;text-align:left;padding:13px 10px;overflow-x:auto;white-space:nowrap;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}
.urlbox code::-webkit-scrollbar{display:none}
.urlbox button{border:none;border-left:1px solid var(--ln);background:rgba(0,255,163,.06);color:var(--vd);font-family:var(--mo);font-size:11.5px;font-weight:700;letter-spacing:.5px;padding:0 16px;cursor:pointer;transition:background .2s;flex:none;min-height:46px}
.urlbox button:hover{background:rgba(0,255,163,.15)}
.authbox{max-width:660px;margin:0 auto;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.chip2{font-family:var(--mo);font-size:11.5px;color:var(--ap);border:1px dashed rgba(255,255,255,.14);border-radius:9px;padding:7px 11px;background:rgba(14,17,22,.5)}
.chip2 b{color:var(--ci);font-weight:600}.chip2 i{color:var(--vi);font-style:normal;font-weight:600}
`;
};
module.exports={estilosDocs};
