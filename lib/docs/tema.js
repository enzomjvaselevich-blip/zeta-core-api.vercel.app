// Capa de tema aesthetic: tipografia con serif elegante, simbolos y detalles
// parejos. Se concatena al final del CSS para ajustar los otros modulos.
const temaDocs=function(){
return `
:root{--sa:'Manrope',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;--dp:'Fraunces',Georgia,'Times New Roman',serif;--sy:'Segoe UI Symbol','Apple Symbols','Noto Sans Symbols 2','Segoe UI Emoji',sans-serif;--r1:9px;--r2:12px;--r3:16px;--ln2:rgba(255,255,255,.1)}
.sy{font-family:var(--sy);font-style:normal;font-weight:400;letter-spacing:0}
body{letter-spacing:.004em}
.brand .wm{font-family:var(--dp);font-size:16.5px;font-weight:600;letter-spacing:.3px;line-height:1}
.brand .wm i{color:var(--vd);font-style:normal;opacity:.85;padding:0 1px}
.brand .ver{font-size:9.5px;letter-spacing:.9px;text-transform:uppercase;color:var(--tn);border-color:var(--ln2);padding:3px 8px}
.hero{padding-top:clamp(34px,6vw,64px)}
.pill{font-size:10.5px;letter-spacing:2.6px;text-transform:uppercase;color:#B8FFE4;padding:8px 17px;background:linear-gradient(180deg,rgba(0,255,163,.13),rgba(0,255,163,.03));border-color:rgba(0,255,163,.32);box-shadow:inset 0 1px 0 rgba(255,255,255,.07)}
.pill .sy{color:var(--vd);font-size:11px}
.hero h1{font-family:var(--dp);font-weight:600;font-size:clamp(33px,6.6vw,55px);line-height:1.03;letter-spacing:-.015em;color:#F7F3ED;text-wrap:balance}
.hero h1 .grad{font-style:italic;font-weight:600;padding-right:.05em;background:linear-gradient(94deg,#7CFFD0,var(--ci) 48%,#C4B5FD);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero .sub{color:#B3BAC5;font-size:clamp(14px,2.4vw,15.5px);line-height:1.72}
.orn{display:flex;align-items:center;justify-content:center;gap:12px;margin:24px auto 26px;max-width:420px;color:var(--vd);font-family:var(--sy);font-size:10px;opacity:.85}
.orn span{flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(0,255,163,.45))}
.orn span:last-child{background:linear-gradient(90deg,rgba(0,255,163,.45),transparent)}
.urlbox{border-radius:var(--r3);border-color:var(--ln2)}
.urlbox .sym{font-family:var(--sy);color:var(--vd);font-size:11px}
.urlbox button{letter-spacing:1.2px;font-size:10px;padding:0 13px}
.authbox .chip2{border-style:solid;border-radius:999px;border-color:var(--ln2);background:rgba(255,255,255,.03);font-size:11px;padding:6px 13px;letter-spacing:.2px}
.chip2 .sy{color:var(--vd);opacity:.75;margin-right:3px}
.kpis{gap:14px;margin-top:clamp(10px,2vw,16px)}
.kpi{position:relative;border-radius:var(--r3);background:linear-gradient(180deg,rgba(24,28,36,.8),rgba(13,16,21,.8))}
.kpi::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(130px 64px at 100% 0,rgba(0,255,163,.09),transparent 72%)}
.kpi .k{font-size:9.5px;letter-spacing:1.6px;color:#8A93A1}
.kpi .v{font-size:14px}
section{margin:clamp(32px,5vw,48px) 0}
h2{font-family:var(--dp);font-weight:600;font-size:clamp(18px,3.2vw,22px);letter-spacing:-.01em;text-transform:none;color:#F2EDE6;gap:11px;margin-bottom:20px}
h2::before{content:'✦';font-family:var(--sy);font-size:.6em;line-height:1;color:var(--vd);opacity:.85}
h2 .n{font-family:var(--mo);font-size:10px;letter-spacing:1.4px;line-height:1;font-weight:600;color:var(--vd);background:rgba(0,255,163,.07);border:1px solid rgba(0,255,163,.26);border-radius:999px;padding:4px 10px}
h2::after{background:linear-gradient(90deg,rgba(0,255,163,.2),var(--ln),transparent)}
.grupo-t{font-size:10.5px;letter-spacing:1.8px;color:#8A93A1;margin:18px 0 0}
.ep{border-radius:var(--r3);background:linear-gradient(180deg,rgba(22,26,33,.78),rgba(12,15,20,.82));border-color:var(--ln)}
.ep:hover{box-shadow:0 14px 40px rgba(0,0,0,.4)}
.met{border-radius:999px;font-size:9.5px;letter-spacing:1.1px}
.ruta{font-size:13px;color:#DED4FF}
.copy-ruta{border-radius:var(--r1);font-size:9.5px;letter-spacing:1px;text-transform:uppercase;color:#8A93A1}
.ep p{font-size:13px;line-height:1.62;color:#A9B1BE}
.tabla-wrap{border-radius:var(--r2)}
.ptable th{font-size:9.5px;letter-spacing:1.2px}
.ptable td{padding:9px 11px}
.fl{font-size:9.5px;letter-spacing:1.3px;color:#8A93A1}
.in{border-radius:var(--r2);background:#0C0F14;font-size:13px}
.in:focus{box-shadow:0 0 0 3px rgba(0,255,163,.1)}
.run{border-radius:var(--r2);font-size:12px;letter-spacing:.6px;text-transform:uppercase;color:#04110B;background:linear-gradient(95deg,#00E794,var(--vd2) 55%,#2AD9EE)}
.salida{border-radius:var(--r2)}
.term-win{border-radius:var(--r3)}
.tab{border-radius:999px;letter-spacing:.4px}
.copy-code{border-radius:999px;font-size:10px;letter-spacing:.8px;text-transform:uppercase}
.salida-bar button{border-radius:999px;font-size:9.5px;letter-spacing:.8px;text-transform:uppercase}
footer{flex-direction:column;align-items:center;text-align:center;gap:7px;margin-top:56px;padding-top:22px}
footer .orn{margin:0 auto 10px;max-width:260px}
footer .ft{font-size:11px;color:#8A93A1;letter-spacing:.5px}
footer .ft .sy{color:var(--vd);opacity:.65;padding:0 7px;font-size:10px}
footer .fl2{display:flex;align-items:center;justify-content:center;gap:9px}
footer .fl2 .sy{color:#4A525E;font-size:14px;line-height:1}
#toast{border-radius:999px;padding:11px 20px}
#toast b{font-family:var(--sy);color:var(--vd)}
@media(max-width:640px){.pill{letter-spacing:2px;font-size:9.5px;padding:7px 13px}.orn{margin:20px auto 22px}.hero h1{letter-spacing:-.02em}}
`;
};
module.exports={temaDocs};
