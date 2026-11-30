// Estilos de las secciones de la pagina (se suman a lib/docs/estilos.js).
const componentesDocs=function(){
return `
.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:clamp(26px,5vw,40px) 0 6px}
.kpi{background:var(--pn);border:1px solid var(--ln);border-radius:14px;padding:15px 16px;backdrop-filter:blur(12px);transition:.2s;min-width:0}
.kpi:hover{border-color:rgba(0,255,163,.28);transform:translateY(-2px)}
.kpi .k{font-family:var(--mo);font-size:10px;letter-spacing:1.2px;text-transform:uppercase;color:var(--ap);margin-bottom:8px;display:block;overflow-wrap:anywhere}
.kpi .v{font-family:var(--mo);font-size:14.5px;font-weight:700;display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#EDF1F5;overflow-wrap:anywhere;min-width:0}
.mini-dot{width:7px;height:7px;border-radius:50%;background:var(--am);flex:none;transition:background .3s}
section{margin:clamp(30px,5vw,46px) 0;scroll-margin-top:72px}
h2{font-family:var(--mo);font-size:12.5px;text-transform:uppercase;letter-spacing:2px;color:var(--tn);margin:0 0 18px;display:flex;align-items:center;gap:10px;font-weight:600}
h2 .n{color:var(--vd)}
h2::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,var(--ln),transparent)}
.eps{display:flex;flex-direction:column;gap:14px}
.grupo-t{font-family:var(--mo);font-size:11px;color:var(--ap);letter-spacing:1.4px;text-transform:uppercase;margin:14px 0 0;display:flex;align-items:center;gap:8px}
.grupo-t::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,var(--ln),transparent)}
.ep{background:var(--pn);border:1px solid var(--ln);border-radius:14px;padding:clamp(14px,2.4vw,18px);backdrop-filter:blur(12px);transition:border-color .2s,box-shadow .25s;position:relative;overflow:hidden}
.ep::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--acc,var(--vd));opacity:.55}
.ep:hover{border-color:rgba(0,255,163,.22);box-shadow:0 10px 34px rgba(0,0,0,.35)}
.ep-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.met{font-family:var(--mo);font-size:10px;font-weight:700;letter-spacing:1px;color:var(--vd);background:rgba(0,255,163,.08);border:1px solid rgba(0,255,163,.3);border-radius:6px;padding:3px 9px;flex:none}
.ruta{font-family:var(--mo);font-size:13.5px;font-weight:600;color:#D8CCFF;word-break:break-all}
.copy-ruta{margin-left:auto;font-family:var(--mo);font-size:10.5px;color:var(--ap);background:transparent;border:1px solid var(--ln);border-radius:7px;padding:6px 10px;cursor:pointer;transition:.2s;flex:none}
.copy-ruta:hover,.copy-ruta.hecho{color:var(--vd);border-color:rgba(0,255,163,.4)}
.ep p{margin:10px 0 0;color:var(--tn);font-size:13px;line-height:1.55}
.tabla-wrap{margin-top:12px;overflow-x:auto;border-radius:10px;border:1px solid var(--ln)}
.ptable{width:100%;border-collapse:collapse;font-size:12px}
.ptable th{font-family:var(--mo);font-size:10px;letter-spacing:1px;text-transform:uppercase;color:var(--ap);text-align:left;padding:8px 11px;background:rgba(255,255,255,.02);border-bottom:1px solid var(--ln);font-weight:600;white-space:nowrap}
.ptable td{padding:8px 11px;border-bottom:1px solid rgba(255,255,255,.04);color:var(--tn);vertical-align:top}
.ptable tr:last-child td{border-bottom:none}
.ptable td:first-child{font-family:var(--mo);color:var(--ci);white-space:nowrap;font-weight:500}
.ptable td:last-child{overflow-wrap:anywhere}
.ob{color:var(--vd);font-family:var(--mo);font-size:11px}
.op{color:var(--ap);font-family:var(--mo);font-size:11px}
`;
};
module.exports={componentesDocs};
