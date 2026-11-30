// Estilos de formularios, respuestas y extras (parte final del CSS).
const controlesDocs=function(){
return `
.campos{margin-top:14px;display:flex;flex-direction:column;gap:11px}
.fila{display:grid;grid-template-columns:1fr 1fr;gap:11px}
.fl{font-family:var(--mo);font-size:10px;letter-spacing:1px;text-transform:uppercase;color:var(--ap);display:block;margin-bottom:5px}
.in{width:100%;padding:10px 13px;border-radius:10px;border:1px solid var(--ln);background:var(--pn2);color:var(--tx);font-size:13px;outline:none;transition:.2s;font-family:var(--sa)}
.in::placeholder{color:#565D68}
.in:focus{border-color:rgba(0,255,163,.45);box-shadow:0 0 0 3px rgba(0,255,163,.09)}
select.in{appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236B7280' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center;background-size:11px;padding-right:34px;cursor:pointer}
.run{width:100%;margin-top:14px;padding:12px;border-radius:10px;border:none;font-family:var(--mo);font-weight:700;font-size:13px;color:#04110B;background:linear-gradient(90deg,var(--vd),var(--vd2));cursor:pointer;transition:.2s;display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px}
.run:hover{filter:brightness(1.08);box-shadow:0 6px 24px rgba(0,255,163,.22)}
.run:disabled{opacity:.65;cursor:progress;box-shadow:none}
.spin{width:14px;height:14px;border:2px solid rgba(4,17,11,.3);border-top-color:#04110B;border-radius:50%;animation:giro .7s linear infinite;display:none}
.run:disabled .spin{display:inline-block}
@keyframes giro{to{transform:rotate(360deg)}}
.st{margin-top:10px;font-family:var(--mo);font-size:12px;min-height:20px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ok{color:var(--vd)}.err{color:var(--rj)}.pensa{color:var(--ap)}
.code-st{font-size:10.5px;border:1px solid var(--ln);border-radius:6px;padding:2px 8px;font-weight:600}
.code-st.ok{color:var(--vd);border-color:rgba(0,255,163,.35);background:rgba(0,255,163,.06)}
.code-st.err{color:var(--rj);border-color:rgba(248,113,113,.35);background:rgba(248,113,113,.06)}
.ms{color:var(--ap)}
.salida{margin-top:10px;display:none;border:1px solid var(--ln);border-radius:10px;overflow:hidden;background:#05070A}
.salida.visible{display:block}
.salida-bar{display:flex;align-items:center;gap:8px;padding:7px 10px;border-bottom:1px solid var(--ln);background:rgba(17,20,26,.55);font-family:var(--mo);font-size:10.5px;color:var(--ap)}
.salida-bar .tt{letter-spacing:.6px;text-transform:uppercase}.salida-bar .esp{flex:1}
.salida-bar button{font-family:var(--mo);font-size:10.5px;color:var(--tn);background:transparent;border:1px solid var(--ln);border-radius:6px;padding:4px 9px;cursor:pointer}
.salida-bar button:hover{color:var(--vd);border-color:rgba(0,255,163,.35)}
pre{margin:0;padding:14px;font-family:var(--mo);font-size:12px;line-height:1.55;color:#B9C4D0;max-height:420px;overflow:auto;white-space:pre-wrap;word-break:break-word}
.term-win{background:#05070A;border:1px solid var(--ln);border-radius:14px;overflow:hidden}
.term-bar{display:flex;align-items:center;gap:8px;padding:10px 13px;border-bottom:1px solid var(--ln);background:rgba(17,20,26,.6);flex-wrap:wrap}
.term-bar .d{width:11px;height:11px;border-radius:50%;flex:none}
.term-bar .r{background:#FF5F57}.term-bar .y{background:#FEBC2E}.term-bar .g{background:#28C840}
.tabs{display:flex;gap:4px;margin-left:6px}
.tab{font-family:var(--mo);font-size:11.5px;color:var(--ap);background:transparent;border:1px solid transparent;border-radius:8px;padding:6px 13px;cursor:pointer;transition:.2s}
.tab:hover{color:var(--tx)}
.tab[aria-selected="true"]{color:var(--vd);background:rgba(0,255,163,.07);border-color:rgba(0,255,163,.3)}
.copy-code{margin-left:auto;font-family:var(--mo);font-size:11px;color:var(--tn);background:transparent;border:1px solid var(--ln);border-radius:8px;padding:6px 11px;cursor:pointer;flex:none}
.copy-code:hover{color:var(--vd);border-color:rgba(0,255,163,.35)}
.term-win pre{max-height:380px;padding:16px;color:#C3CEDB}
footer{margin-top:52px;padding-top:20px;border-top:1px solid var(--ln);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:var(--ap);font-family:var(--mo);font-size:11.5px}
footer a{color:var(--tn);text-decoration:none}footer a:hover{color:var(--vd)}
#toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%) translateY(90px);z-index:99;background:rgba(17,20,26,.96);border:1px solid rgba(0,255,163,.4);color:var(--tx);font-family:var(--mo);font-size:12.5px;border-radius:10px;padding:11px 18px;backdrop-filter:blur(12px);box-shadow:0 10px 40px rgba(0,0,0,.55);opacity:0;transition:.25s;pointer-events:none;max-width:calc(100vw - 32px);text-align:center}
#toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
#toast b{color:var(--vd)}
#player{position:fixed;top:14px;right:14px;z-index:60;display:none;align-items:center;gap:10px;background:rgba(17,20,26,.94);border:1px solid var(--ln);border-radius:999px;padding:6px 14px 6px 6px;backdrop-filter:blur(12px);box-shadow:0 8px 28px rgba(0,0,0,.55)}
#player button{width:34px;height:34px;border-radius:50%;border:none;cursor:pointer;color:#04110B;background:linear-gradient(90deg,var(--vd),var(--vd2));font-size:13px;display:flex;align-items:center;justify-content:center;padding:0;flex:none}
#player .peq{width:104px;height:4px;border-radius:2px;background:#20262F;cursor:pointer;position:relative;flex:none;border:none;padding:0}
#player .peq i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:2px;background:linear-gradient(90deg,var(--vd),var(--ci))}
#player .tt{font-size:11px;color:var(--tn);max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--mo)}
@media(max-width:900px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:768px){.hero{padding:28px 4px 16px}.nav{padding:10px 12px}.brand .ver{display:none}.sys{padding:5px 10px;font-size:10.5px}.btn{padding:7px 10px;font-size:11px}.copy-ruta{margin-left:0}}
@media(max-width:640px){.nav-r{width:100%;justify-content:space-between}.kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.kpi{padding:12px}.kpi .v{font-size:13px}.fila{grid-template-columns:1fr}#player{top:auto;bottom:14px;right:12px}}
@media(max-width:420px){.kpis{grid-template-columns:minmax(0,1fr)}.sys #lat{display:none}}
@media(prefers-reduced-motion:reduce){*{animation-duration:.001ms!important;transition-duration:.001ms!important}}
`;
};
module.exports={controlesDocs};
