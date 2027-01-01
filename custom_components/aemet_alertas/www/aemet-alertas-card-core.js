/* AEMET Alertas V3 — severity-led animated Lovelace card. */
const CARD_VERSION = "1.0.7";
const STYLES = `.card{--accent:#21835b;--sky:#c3e8ec;--sky2:#e8f4e3;--cloud:#f8feff;--low:#75b5c2;--deep:#246b90;--shade:#1f625b;--badgebg:#e4faeb;--badgeink:#176641;--white:#112d3b;isolation:isolate;border-radius:26px;box-shadow:var(--shadow);overflow:hidden;background:var(--panel);min-width:0;position:relative;display:flex;flex-direction:column;border:1px solid var(--hair)}
.yellow{--accent:#b17a00;--sky:#a5c2d0;--sky2:#f8e4ae;--low:#788e9d;--deep:#576d86;--shade:#524b35;--white:#182a36;--badgebg:#fff0bc;--badgeink:#805300}
.orange{--accent:#de6b2b;--sky:#334f73;--sky2:#947d6b;--cloud:#d7e5ed;--low:#b9d1e4;--deep:#91a9bc;--shade:#273a53;--white:#fff;--badgebg:#ffdaa9;--badgeink:#8e3d0c}
.red{--accent:#e14254;--sky:#212c4c;--sky2:#714158;--cloud:#b9c9df;--low:#8298c2;--deep:#506487;--shade:#202b4c;--white:#fff;--badgebg:#ffd8df;--badgeink:#992638}

.dark .green{--sky:#0e3542;--sky2:#285f51;--white:#f6faf8;--low:#a7dfe1;--deep:#7da9ba;--cloud:#e5f8ff}.dark .yellow{--sky:#243850;--sky2:#756338;--white:#fff;--low:#b0c9d6;--deep:#a0bedb}
.hero{height:220px;position:relative;overflow:hidden;background:linear-gradient(145deg,var(--sky),var(--sky2));color:var(--white)}.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,color-mix(in srgb,var(--sky) 22%,transparent),transparent 80%);pointer-events:none}.weather{position:absolute;right:-12px;top:31px;height:176px;width:62%;opacity:.94;z-index:0}.weather svg{height:100%;width:100%;overflow:visible}.cloud{animation:drift 8s ease-in-out infinite alternate}.cloud2{animation:drift2 6.5s ease-in-out infinite alternate}.sun{transform-origin:75% 35%;animation:sun 6s ease-in-out infinite alternate}.rays{animation:rays 8s ease-in-out infinite alternate;transform-origin:75% 35%}.windline{stroke-dasharray:100 32;animation:wind 3.2s linear infinite}.windline.slow{animation-duration:5.5s}.rain{animation:rain 1.65s linear infinite}.rain.b{animation-delay:-.8s}.rain.c{animation-delay:-1.3s}.bolt{opacity:.84;animation:lightning 7s ease-in-out infinite;transform-origin:center}.flash{opacity:0;animation:flash 7s ease-in-out infinite}
@keyframes drift{to{transform:translateX(-11px) translateY(3px)}}@keyframes drift2{to{transform:translateX(10px) translateY(-4px)}}@keyframes sun{to{transform:scale(1.05);opacity:.82}}@keyframes rays{to{transform:rotate(8deg);opacity:.62}}@keyframes wind{to{stroke-dashoffset:-132}}@keyframes rain{0%{transform:translateY(-13px);opacity:0}20%{opacity:.85}85%{opacity:.8}100%{transform:translateY(22px);opacity:0}}@keyframes lightning{0%,30%,100%{opacity:.50}42%{opacity:.65}48%{opacity:1}55%{opacity:.56}75%{opacity:.9}}@keyframes flash{0%,43%,57%,100%{opacity:0}48%{opacity:.24}}
.top{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:flex-start;padding:16px 17px 0;gap:8px}.brand{font-size:10px;font-weight:650;letter-spacing:.08em;text-transform:uppercase;opacity:.76}.place{font-size:13px;font-weight:650;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.top-left{min-width:0}.badge{display:flex;align-items:center;gap:5px;border-radius:100px;background:var(--badgebg);color:var(--badgeink);font-size:11px;font-weight:760;padding:6px 10px;white-space:nowrap;box-shadow:0 3px 8px #15253810}.badge i{width:7px;height:7px;background:currentColor;border-radius:50%}.hero-content{position:absolute;left:17px;top:72px;right:13px;z-index:3}.phase{font-size:11px;font-weight:700;letter-spacing:.005em;opacity:.92;display:flex;align-items:center;gap:5px;max-width:95%}.phase b{font-weight:650}.dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}.title{font-size:23px;font-weight:650;letter-spacing:-.045em;margin:9px 0 2px;max-width:64%;line-height:1.04}.primary{font-weight:450;font-size:clamp(39px,4.4vw,60px);letter-spacing:-.065em;line-height:1;margin:4px 0 3px;white-space:nowrap;text-shadow:0 1px 5px #0000000a}.primary small{font-size:22px;font-weight:500;letter-spacing:-.04em;margin-left:4px}.green .primary{font-size:45px}.parameter{font-size:11px;font-weight:570;opacity:.80;margin-top:6px}.new .tag{border-radius:100px;background:#def1ff;color:#075b96;padding:5px 8px;font-size:10px;font-weight:800;letter-spacing:.035em;margin-left:5px;display:inline-flex;align-items:center;gap:4px}.new .tag:before{content:"";width:6px;height:6px;border-radius:50%;background:#167ac1;animation:pulse 2.8s ease-out infinite}@keyframes pulse{50%{box-shadow:0 0 0 4px #167ac130}}.new .phase{white-space:normal}.new .primary{margin-top:5px}
.info{padding:14px 17px 16px;flex:1;display:flex;flex-direction:column}.facts{display:grid;grid-template-columns:1fr 1fr;gap:2px}.fact+.fact{border-left:1px solid var(--hair);padding-left:12px}.fact small,.timeline small{font-size:11px;color:var(--muted);display:block}.fact strong{font-size:15px;font-weight:680;display:block;margin-top:3px;white-space:normal;overflow-wrap:anywhere}.timeline{margin-top:13px}.t-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:11px;color:var(--muted)}.t-head strong{font-weight:650;color:var(--ink)}.t-track{height:5px;border-radius:10px;background:var(--tint);position:relative;margin:8px 0 5px;box-shadow:inset 0 0 0 1px var(--hair)}.t-fill{position:absolute;left:var(--start);width:var(--length);height:5px;border-radius:10px;background:var(--accent)}.t-labels{display:flex;justify-content:space-between;color:var(--muted);font-size:10px}.foot{display:flex;justify-content:space-between;align-items:center;gap:6px;padding-top:12px;margin-top:auto}.updated{color:var(--muted);font-size:10px;font-weight:500}.updated i{display:inline-block;height:6px;width:6px;border-radius:50%;background:#25a66f;margin-right:5px}.detail-btn{border:0;color:var(--ink);background:var(--tint);font:inherit;font-weight:650;font-size:12px;border-radius:100px;padding:7px 10px;cursor:pointer;white-space:nowrap}.detail{font-size:13px;color:var(--muted);line-height:1.45;margin-top:13px;border-top:1px solid var(--hair);padding-top:10px}.detail strong{color:var(--ink);font-weight:690}.detail p{margin:0 0 5px}.detail p:last-child{margin:0}.new .updated i{background:#167ac1}.note{border-radius:26px;display:flex;flex-direction:column;justify-content:center;padding:25px;background:var(--panel);align-self:stretch;border:1px solid var(--hair);box-shadow:var(--shadow)}.note .mini{font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.07em;text-transform:uppercase}.note h2{font-size:28px;font-weight:650;letter-spacing:-.045em;line-height:1.05;margin:12px 0}.note p{font-size:14px;line-height:1.5;color:var(--muted);margin:0 0 13px}.note p:last-child{margin:0}.no-motion .weather *, .no-motion .tag:before{animation:none!important}.compact .timeline,.compact .facts,.compact .detail{display:none!important}.compact .hero{height:188px}.compact .hero-content{top:66px}.compact .hero .weather{height:155px}.compact .info{padding-top:1px}
/* V3. Single severity-led palette; animated scene never overrides alert colour. */
.card{--bodyTint:#edf8f1;--sky:#b8e4c6;--sky2:#e8f7cf;--cloud:#f2ffea;--low:#79bfa0;--deep:#287a54;--shade:#1f625b;--white:#133624;--badgebg:#f4ffef;--badgeink:#176641;border-color:color-mix(in srgb,var(--accent) 23%,var(--hair))}
.yellow{--bodyTint:#fffae8;--accent:#b07a08;--sky:#ffdc68;--sky2:#fff1b1;--cloud:#fff9dd;--low:#d6aa47;--deep:#aa7a1d;--white:#473307;--badgebg:#fff7d1;--badgeink:#805300}
.orange{--bodyTint:#fff2e5;--accent:#e67522;--sky:#ad4e12;--sky2:#ed974b;--cloud:#fff0d5;--low:#f5c99e;--deep:#9d4c16;--white:#fff9f2;--badgebg:#ffe7c0;--badgeink:#8e3d0c}
.red{--bodyTint:#fff0f1;--accent:#d22c44;--sky:#9f1c34;--sky2:#dc586a;--cloud:#ffe3e8;--low:#e8a4b0;--deep:#87223a;--white:#fff9fa;--badgebg:#ffd8df;--badgeink:#992638}
.dark .green{--bodyTint:#152b22;--sky:#174c34;--sky2:#327654;--white:#f5fff6;--low:#b5dec0;--deep:#5b9c75;--cloud:#e8ffef}
.dark .yellow{--bodyTint:#302b20;--sky:#6a4805;--sky2:#a97614;--white:#fffcef;--low:#f6dfa3;--deep:#ddb258;--cloud:#fff7d8}
.dark .orange{--bodyTint:#39261e;--sky:#78320f;--sky2:#b7571c;--white:#fff9f1;--low:#f2c5a5;--deep:#e7ad6e;--cloud:#ffe6cc}
.dark .red{--bodyTint:#362029;--sky:#6e1226;--sky2:#a22d45;--white:#fff8fa;--low:#e8a9ba;--deep:#bf788d;--cloud:#ffe3e9}
.card .info{background:var(--bodyTint)}.hero:after{background:linear-gradient(90deg,color-mix(in srgb,var(--sky) 19%,transparent),transparent 90%)}
.card .fact+.fact,.card .detail{border-color:color-mix(in srgb,var(--accent) 24%,var(--hair))}.card .t-track{background:color-mix(in srgb,var(--accent) 12%,var(--bodyTint));box-shadow:none}.card .detail-btn{background:color-mix(in srgb,var(--accent) 12%,var(--bodyTint))}
.card .badge{box-shadow:0 3px 8px #15253810;border:1px solid #ffffff50}
.card .weather{opacity:.86}.card .phase{opacity:1}.card .parameter{opacity:.90}
.card .updated{color:var(--muted)}.new .tag{background:#e8f5ff;color:#075b96}

:host{display:block;color:var(--primary-text-color,#1d2634);font:inherit;--bg:var(--primary-background-color,#f4f4f6);--panel:var(--card-background-color,#fff);--ink:var(--primary-text-color,#1d2634);--muted:var(--secondary-text-color,#606d7a);--hair:var(--divider-color,#dbe0e6);--tint:var(--secondary-background-color,#f5f6f8);--shadow:0 6px 20px #00000012;container-type:inline-size}
*{box-sizing:border-box}.card{width:100%;margin:0 0 10px;overflow:hidden}.card:last-child{margin-bottom:0}.hero{height:220px}.hero-content{right:12px}.primary{font-size:clamp(34px,12cqi,60px);max-width:95%;white-space:normal;overflow-wrap:anywhere;line-height:1.04}.primary.small-value{font-size:clamp(22px,6.6cqi,38px)}.primary small{font-size:clamp(14px,4.6cqi,22px);white-space:nowrap}.green .primary{font-size:clamp(33px,10cqi,45px)}.title{font-size:clamp(19px,5.5cqi,23px);max-width:75%}.parameter{max-width:78%;overflow-wrap:anywhere}.phase{font-size:11px;max-width:100%;flex-wrap:wrap}.place{white-space:normal;overflow-wrap:anywhere;max-width:100%}.top-left{flex:1}.hero .weather{right:-15px;opacity:.72}.badge{flex-shrink:0}.info{padding:14px 17px 13px}.fact strong{font-size:14px}.fact small,.timeline small{font-size:11px}.updated{white-space:normal;line-height:1.35}.details-panel{margin-top:11px;padding-top:10px;border-top:1px solid var(--hair);font-size:13px;color:var(--muted);overflow-wrap:anywhere}.details-panel p{margin:0 0 10px;white-space:pre-line}.details-panel strong{color:var(--ink)}.details-panel .facts{gap:10px;margin-bottom:12px}.details-panel .fact+.fact{border:0;padding:0}.details-panel .source{color:var(--accent);text-decoration:underline;font-weight:650}.detail-btn:focus-visible,.source:focus-visible{outline:2px solid #2489cf;outline-offset:3px}.details-panel[hidden]{display:none}.additional{margin:10px 0 0;padding-top:7px;border-top:1px solid var(--hair)}.additional summary{font-size:12px;font-weight:650;cursor:pointer;list-style-position:outside;margin-left:12px}.row{display:flex;align-items:flex-start;gap:8px;margin-top:8px;padding:8px 0;border-top:1px solid var(--hair)}.row .pill{border-radius:100px;padding:4px 8px;white-space:nowrap;font-size:10px;font-weight:700;color:var(--badgeink);background:var(--badgebg)}.row .pill.yellow{--badgeink:#805300;--badgebg:#fff0bc}.row .pill.orange{--badgeink:#8e3d0c;--badgebg:#ffdaa9}.row .pill.red{--badgeink:#992638;--badgebg:#ffd8df}.row .pill.green{--badgeink:#176641;--badgebg:#e4faeb}.row .row-text{font-size:12px;min-width:0;flex:1}.row strong{display:block;color:var(--ink);font-weight:650}.row span{color:var(--muted)}.row small{display:block;color:var(--muted);overflow-wrap:anywhere}.row-detail{margin:5px 0;color:var(--muted)}.row-detail summary{font-weight:650;cursor:pointer}.row-detail p{white-space:pre-line;overflow-wrap:anywhere}.row-detail a{color:var(--ink)}.overflow-note{font-size:11px;color:var(--muted);margin:7px 0}.unavailable{--accent:#64748b;--sky:#c3ccd4;--sky2:#e1e6eb;--bodyTint:#f1f3f5;--white:#233345;--badgebg:#e8eef5;--badgeink:#455166;--low:#abc1d5;--cloud:#f2f5f8;--deep:#64748b}.dark .unavailable{--sky:#283341;--sky2:#455467;--bodyTint:#222b37;--white:#f4f7fb;--low:#a7bacd}.unavailable .updated i,.stale .updated i{background:#8392a5}.warning-banner{font-size:12px;font-weight:650;padding:9px 12px;border-radius:12px;color:var(--ink);background:var(--tint);margin:0 0 8px;border:1px solid var(--hair)}.warning-banner strong{display:block;margin-bottom:2px}.clear-level{font-size:12px;margin:12px 0 0;color:var(--muted)}.compact .timeline,.compact .facts,.compact .details-panel{display:block!important}.compact .facts{display:grid!important}.compact .hero{height:200px}.compact .details-panel[hidden]{display:none!important}.compact .additional{display:block}.compact .info{padding-top:12px}.paused .weather *,.paused .tag:before{animation-play-state:paused!important}.no-motion .weather *, .no-motion .tag:before{animation:none!important}
@media(prefers-reduced-motion:reduce){.weather *, .tag:before{animation:none!important}}
@container(max-width:350px){.hero{height:218px}.hero-content{left:13px;top:78px}.hero .weather{width:57%;opacity:.50}.top{padding:13px 13px 0}.title{max-width:87%}.parameter{max-width:94%}.green .primary{font-size:clamp(28px,10cqi,40px)}.primary{font-size:clamp(31px,11cqi,48px)}.info{padding:12px 13px}.fact strong{font-size:13px}.phase{font-size:10px}}
`;
function scene(type,i){let id='g'+i;const d='<svg viewBox="0 0 245 190" role="presentation" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="'+id+'sun"><stop offset="0%" stop-color="#fffad6"/><stop offset="72%" stop-color="#ffdf8a"/><stop offset="100%" stop-color="#ffb951" stop-opacity=".85"/></radialGradient><linearGradient id="'+id+'cloud" x1="0" x2="0.1" y1="0" y2="1"><stop stop-color="var(--cloud)"/><stop offset="100%" stop-color="var(--low)" stop-opacity=".72"/></linearGradient><filter id="'+id+'blur"><feGaussianBlur stdDeviation="9"/></filter><filter id="'+id+'soft"><feGaussianBlur stdDeviation="2.7"/></filter><linearGradient id="'+id+'wind"><stop stop-color="var(--deep)" stop-opacity="0"/><stop offset="45%" stop-color="var(--cloud)" stop-opacity=".83"/><stop offset="100%" stop-color="var(--deep)" stop-opacity="0"/></linearGradient></defs>';
const end='</svg>';
const c=(x,y,s,cls,opacity)=>'<g opacity="'+opacity+'" transform="translate('+x+' '+y+') scale('+s+')"><g class="'+cls+'"><path d="M12 61C-4 60-7 42 5 31c7-6 15-6 23-5 3-13 15-21 29-20 12 0 23 9 25 21 9-5 19-1 24 6 13 0 23 9 23 18 0 8-8 12-18 12H12Z" fill="url(#'+id+'cloud)"/><path d="M15 31c14 7 28-2 38-7 10-5 24-4 37 4" stroke="#fff" opacity=".21" stroke-width="9" stroke-linecap="round" fill="none" filter="url(#'+id+'soft)"/></g></g>';
if(type==='sun'||type==='weather')return d+'<g class="sun"><circle cx="174" cy="68" r="52" fill="#ffdf8b" opacity=".33" filter="url(#'+id+'blur)"/><circle cx="174" cy="68" r="35" fill="url(#'+id+'sun)"/><circle cx="174" cy="68" r="34" fill="none" stroke="#fff7ca" stroke-opacity=".6"/></g>'+c(72,88,1.3,'cloud',.85)+c(43,119,.85,'cloud2',.5)+end;
if(type==='wind')return d+c(80,22,1.12,'cloud',.62)+c(130,87,.8,'cloud2',.38)+'<g fill="none" stroke="url(#'+id+'wind)" stroke-linecap="round"><path class="windline slow" stroke-width="5.5" d="M-25 64C35 36 83 105 170 58s72-16 90-18"/><path class="windline" stroke-width="7" d="M-12 98C49 56 94 125 177 87s54-16 86-17"/><path class="windline slow" stroke-width="4" d="M-22 136c57-33 104 26 174-15s75-10 110-12"/><path stroke-opacity=".48" stroke-width="2" d="M12 151c65-33 95 23 170-18"/></g>'+end;
if(type==='waves')return d+c(86,24,1.05,'cloud',.48)+'<g class="cloud2" fill="none" stroke="var(--cloud)" stroke-width="8" stroke-linecap="round"><path d="M4 98q27-29 54 0t54 0t54 0t54 0"/><path opacity=".6" d="M4 123q27-29 54 0t54 0t54 0t54 0"/><path opacity=".35" d="M4 148q27-29 54 0t54 0t54 0t54 0"/></g>'+end;
if(type==='snow')return d+c(76,20,1.2,'cloud',.82)+'<g fill="var(--cloud)" opacity=".93"><circle class="rain" cx="105" cy="93" r="4"/><circle class="rain b" cx="143" cy="108" r="5"/><circle class="rain c" cx="188" cy="92" r="4"/><circle class="rain" cx="167" cy="139" r="5"/><circle class="rain b" cx="124" cy="146" r="4"/></g>'+end;
if(type==='fog'||type==='dust')return d+'<g class="cloud" stroke="var(--cloud)" stroke-linecap="round" fill="none"><path opacity=".7" stroke-width="12" d="M36 58h150M22 84h190M49 110h150M16 136h192"/></g>'+end;
if(type==='heat')return d+'<g class="sun"><circle cx="173" cy="65" r="39" fill="url(#'+id+'sun)"/><circle cx="173" cy="65" r="57" fill="#ffdc80" opacity=".17" filter="url(#'+id+'blur)"/></g><g class="cloud2" stroke="var(--cloud)" fill="none" stroke-width="3"><path d="M111 119q18-20 36 0t36 0t36 0M99 142q18-20 36 0t36 0t36 0"/></g>'+end;
if(type==='rain')return d+c(58,22,1.37,'cloud',.68)+c(95,43,1.08,'cloud2',.95)+'<g stroke="var(--low)" stroke-width="2.8" stroke-linecap="round" opacity=".8"><path class="rain" d="m93 94-13 24m39-28-13 24m39-25-13 24m39-28-13 24m40-29-13 24"/><path class="rain b" d="m105 131-12 24m36-30-13 24m39-21-13 24m39-27-13 24m37-33-13 24"/><path class="rain c" d="m115 143-13 24m43-29-13 24m39-30-13 24m42-28-13 24"/></g>'+end;
return d+'<ellipse class="flash" cx="168" cy="95" rx="66" ry="76" fill="#f3dfe4" filter="url(#'+id+'blur)"/>'+c(55,20,1.38,'cloud',.65)+c(84,42,1.15,'cloud2',.98)+'<path class="bolt" d="M159 69l-25 49h22l-15 44 45-59h-23l17-34z" fill="#ffe5cd" stroke="#fff9ed" stroke-opacity=".72" stroke-width="1.5"/><g stroke="var(--low)" stroke-width="2.3" stroke-linecap="round" opacity=".8"><path class="rain" d="m99 101-10 20m34-15-10 20m86-26-10 20m31-23-10 20"/><path class="rain b" d="m113 136-10 20m24-15-10 20m80-23-10 20m31-23-10 20"/></g>'+end;
}

const LEVELS = {green:{rank:1,label:"Verde"},yellow:{rank:2,label:"Amarillo"},orange:{rank:3,label:"Naranja"},red:{rank:4,label:"Rojo"},none:{rank:0,label:"Sin nivel"}};
const LEVEL_ALIAS = {verde:"green",amarillo:"yellow",naranja:"orange",rojo:"red",amber:"orange"};
const TYPES = {VI:"wind",CO:"waves",GA:"waves",RI:"waves",TO:"storm",PR:"rain",NE:"snow",AL:"snow",NI:"fog",VS:"dust",AT:"heat",BT:"snow",DH:"snow"};
const NAMES = {VI:"Viento",CO:"Fenómenos costeros",GA:"Galerna",RI:"Rissagues",TO:"Tormenta",PR:"Lluvia",NE:"Nevada",AL:"Aludes",NI:"Niebla",VS:"Polvo en suspensión",AT:"Temperaturas máximas",BT:"Temperaturas mínimas",DH:"Deshielo"};
const esc = v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
const stamp = v=>typeof v==="string" && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(v) && Number.isFinite(Date.parse(v)) ? Date.parse(v) : null;
const levelOf=(a,state)=>{let l=String(a?.level||state?.attributes?.nivel||"").toLowerCase();l=LEVEL_ALIAS[l]||l;return Object.hasOwn(LEVELS,l)?l:"none";};
const phaseOf=(a,now)=>{const end=stamp(a.expires),start=stamp(a.onset)??stamp(a.effective);return end!==null&&end<=now?"ended":start===null||end===null||start>=end?"unknown":start>now?"upcoming":"active";};
const keyOf=a=>[a.identifier,a.area_code,a.event_code,a.onset,a.expires].map(v=>String(v??"")).join("|");
function orderAlerts(list,state,now) {return list.filter(a=>a&&typeof a==="object"&&phaseOf(a,now)!=="ended").sort((a,b)=>LEVELS[levelOf(b,state)].rank-LEVELS[levelOf(a,state)].rank||Number(phaseOf(b,now)==="active")-Number(phaseOf(a,now)==="active")||((stamp(a.onset)??stamp(a.effective)??Infinity)-(stamp(b.onset)??stamp(b.effective)??Infinity)));}
function parameterOf(a) {
  const raw=String(a?.parameter||"").trim(), parts=raw.split(";").map(x=>x.trim()).filter(Boolean);
  if(parts.length>=3&&/^[A-Z]{1,6}$/.test(parts[0])) return {label:parts[1],value:parts.slice(2).join("; ")};
  return {label:"Parámetro",value:raw||"—"};
}
function phenomenon(a) {
  if(NAMES[a?.event_code]) return NAMES[a.event_code];
  let s=String(a?.event||a?.headline||"Aviso meteorológico").replace(/^Aviso de\s+/i,"").replace(/\s+de nivel\s+(amarillo|naranja|rojo|verde)\.?$/i,"").trim();
  return s.charAt(0).toUpperCase()+s.slice(1);
}
function phenomenonType(a) {
  if(TYPES[a?.event_code]) return TYPES[a.event_code];
  const text=String(a?.event||a?.headline||a?.description||"").toLowerCase();
  if(/coster|oleaje|galerna|rissag|olas/.test(text)) return "waves";
  if(/torment|rayos|relámpago/.test(text)) return "storm";
  if(/lluvia|precipit|chubasco/.test(text)) return "rain";
  if(/viento|racha/.test(text)) return "wind";
  if(/nieve|nevada|hielo|alud|deshielo/.test(text)) return "snow";
  if(/niebla|visibilidad/.test(text)) return "fog";
  if(/polvo|calima/.test(text)) return "dust";
  if(/temperatura|calor/.test(text)) return "heat";
  return "weather";
}
const age=(now,ts)=>ts===null?"sin hora":Math.max(0,Math.floor((now-ts)/60000))<1?"ahora":duration(Math.max(0,Math.floor((now-ts)/60000)))+" atrás";
function duration(minutes){minutes=Math.max(0,Math.ceil(minutes));const h=Math.floor(minutes/60),m=minutes%60;return h?(h+" h"+(m?" "+m+" min":"")):(m+" min");}
function sourceLink(raw) {try{const u=new URL(String(raw));return u.protocol==="https:"&&/^(?:[^.]+\.)*aemet\.es$/i.test(u.hostname)?u.href:"";}catch{return "";}}
function noticeTag(a,now){const sent=stamp(a.sent);if(sent===null||now<sent||now-sent>3600000)return "";return String(a.msg_type).toLowerCase()==="update"?"Actualizado":"Nuevo";}
class AemetAlertasCard extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this._expanded=new Set();this._signature="";this._inView=true;}
  static getConfigElement(){return document.createElement("aemet-alertas-card-editor");}
  static getStubConfig(hass){
    const entities=Object.values(hass?.states||{});const e=entities.find(s=>Array.isArray(s.attributes?.avisos)&&Array.isArray(s.attributes?.niveles));
    return {type:"custom:aemet-alertas-card",entity:e?.entity_id||"",mode:"compact",show_when_clear:true,max_alerts:5,animations:true};
  }
  setConfig(config){
    if(!config?.entity)throw new Error("AEMET Alertas Card: 'entity' is required");
    const mode=config.mode||"compact";if(!["compact","detailed","auto"].includes(mode))throw new Error("AEMET Alertas Card: mode must be compact, detailed or auto");
    this.config={entity:String(config.entity),mode,show_when_clear:config.show_when_clear!==false,max_alerts:Math.max(1,Math.min(20,Math.floor(Number(config.max_alerts)||5))),animations:config.animations!==false};
    this._signature="";this._render();
  }
  set hass(hass){this._hass=hass;this._render();}
  connectedCallback(){
    if(!this._timer)this._timer=setInterval(()=>this._render(),30000);
    if(typeof IntersectionObserver!=="undefined"&&!this._observer){this._observer=new IntersectionObserver(entries=>{this._inView=entries[0]?.isIntersecting??true;this._syncMotion();});this._observer.observe(this);}
    this._visibility=()=>this._syncMotion();document.addEventListener("visibilitychange",this._visibility);this._render();
  }
  disconnectedCallback(){clearInterval(this._timer);this._timer=null;this._observer?.disconnect();this._observer=null;if(this._visibility)document.removeEventListener("visibilitychange",this._visibility);this._visibility=null;}
  _syncMotion(){this.shadowRoot.querySelector(".wrapper")?.classList.toggle("paused",!this._inView||document.hidden);}
  getGridOptions(){return {columns:12,rows:8,min_columns:6,min_rows:3};}
  getCardSize(){const n=(this._hass?.states?.[this.config?.entity]?.attributes?.avisos||[]).length;return this.config?.mode==="detailed"?Math.max(5,Math.min(20,Math.min(n,this.config.max_alerts)*6)):5;}
  _formatDate(v){const t=stamp(v);if(t===null)return "—";const options={day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"};const zone=this._hass?.config?.time_zone;if(zone)options.timeZone=zone;try{return new Intl.DateTimeFormat("es-ES",options).format(t);}catch{delete options.timeZone;return new Intl.DateTimeFormat("es-ES",options).format(t);}}
  _phaseLabel(a,now){let ph=phaseOf(a,now),start=stamp(a.onset)??stamp(a.effective),end=stamp(a.expires);return ph==="upcoming"?"Previsto · falta "+duration((start-now)/60000):ph==="active"?"En curso · quedan "+duration((end-now)/60000):ph==="ended"?"Finalizado":"Vigencia sin confirmar";}
  _updateClock(alerts,now,last){let map=new Map(alerts.map(a=>[keyOf(a),a]));for(const e of this.shadowRoot.querySelectorAll("[data-phase-key]")){let a=map.get(e.dataset.phaseKey);if(a)e.textContent=this._phaseLabel(a,now);}for(const e of this.shadowRoot.querySelectorAll("[data-age]"))e.textContent=last===null?"Hora sin confirmar":"Consulta correcta · "+age(now,last);for(const e of this.shadowRoot.querySelectorAll("[data-progress-key]")){const a=map.get(e.dataset.progressKey);if(!a)continue;const s=stamp(a.onset)??stamp(a.effective),end=stamp(a.expires);if(s!==null&&end!==null&&end>s&&phaseOf(a,now)==="active"){const pct=Math.min(100,Math.max(0,(now-s)*100/(end-s)));e.style.setProperty("--length",pct+"%");}}for(const e of this.shadowRoot.querySelectorAll("[data-remaining-key]")){const a=map.get(e.dataset.remainingKey);if(a&&phaseOf(a,now)==="active")e.textContent=duration((stamp(a.expires)-now)/60000)+" restantes";}}
  _render(){
    if(!this.config||!this._hass)return;
    const state=this._hass.states?.[this.config.entity], now=Date.now();
    const raw=Array.isArray(state?.attributes?.avisos)?state.attributes.avisos:null;
    const last=stamp(state?.attributes?.ultima_consulta_correcta);
    const unavailable=!state||!raw||["unavailable","unknown"].includes(state.state)|| (last!==null&&now-last>20*60000);
    const alerts=orderAlerts(raw||[],state,now);
    const mode=this.config.mode==="auto"?(alerts.length?"detailed":"compact"):this.config.mode;
    const dark=this._hass.themes?.darkMode===true;
    const signature=JSON.stringify([this.config,dark,state?.state,state?.attributes?.area,state?.attributes?.nivel,unavailable,alerts.map(a=>[a,phaseOf(a,now),noticeTag(a,now)])]);
    if(signature===this._signature){this._updateClock(alerts,now,last);return;}
    this._signature=signature;
    if(!unavailable&&!alerts.length&&!this.config.show_when_clear){this.shadowRoot.innerHTML="";return;}
    const area=state?.attributes?.area||state?.attributes?.friendly_name||"AEMET", visible=alerts.slice(0,this.config.max_alerts);
    const content=unavailable?this._unavailable(area,alerts,state,now,last):!alerts.length?this._clear(area,state,last):mode==="compact"?this._alert(area,visible[0],state,now,last,visible.slice(1),alerts.length):visible.map(a=>this._alert(area,a,state,now,last,[],null)).join("")+(alerts.length>visible.length?'<p class="overflow-note">'+esc(alerts.length-visible.length)+" avisos adicionales · aumenta el límite para verlos</p>":"");
    this.shadowRoot.innerHTML='<style>'+STYLES+'</style><div class="wrapper '+(dark?"dark ":"")+(!this.config.animations?"no-motion":"")+'">'+content+'</div>';
    this.shadowRoot.querySelectorAll(".detail-btn").forEach(button=>button.addEventListener("click",()=>{const panel=button.parentElement.nextElementSibling;if(!panel)return;panel.hidden=!panel.hidden;button.setAttribute("aria-expanded",String(!panel.hidden));button.textContent=panel.hidden?"Detalles ⓘ":"Cerrar detalle";const key=button.dataset.alertKey;if(panel.hidden)this._expanded.delete(key);else this._expanded.add(key);}));
    this._updateClock(alerts,now,last);this._syncMotion();
  }
  _fact(label,value){return '<div class="fact"><small>'+esc(label)+'</small><strong>'+esc(value||"—")+'</strong></div>';}
  _head(area,level){return '<div class="top"><div class="top-left"><div class="brand">AEMET · AVISOS</div><div class="place">'+esc(area)+'</div></div><div class="badge"><i></i>'+esc(level)+'</div></div>';}
  _foot(key,last,details,stale=false){const open=this._expanded.has(key);return '<div class="foot"><span class="updated"><i></i><span '+(stale?'':'data-age')+'>'+esc((stale?'Última consulta válida · ':'Consulta correcta · ')+age(Date.now(),last))+'</span></span><button type="button" class="detail-btn" data-alert-key="'+esc(key)+'" aria-expanded="'+open+'">'+(open?"Cerrar detalle":"Detalles ⓘ")+'</button></div><div class="details-panel" '+(open?"":"hidden")+'>'+details+'</div>';}
  _clear(area,state,last){const filter=state?.attributes?.nivel, level=filter?levelOf(null,state):"green", label=filter?"Nivel "+LEVELS[level].label.toLowerCase()+" · sin avisos":"Sin avisos que coincidan con los filtros";const desc=filter?"No hay avisos de este nivel en la zona. Consulta todos los niveles para conocer el riesgo global.":"No hay avisos publicados que coincidan con los filtros de la integración. No implica ausencia total de riesgo.";return '<article class="card '+(level==="none"?"unavailable":level)+'"><div class="hero"><div class="weather">'+scene("sun","clear")+'</div>'+this._head(area,filter?LEVELS[level].label:"Verde")+'<div class="hero-content"><div class="phase"><i class="dot"></i>Consulta correcta</div><div class="title">'+esc(filter?"Sin avisos de este nivel":"Sin avisos publicados")+'</div><div class="primary">Sin avisos</div><div class="parameter">'+esc(label)+'</div></div></div><div class="info"><div class="facts">'+this._fact("En curso","0 avisos")+this._fact("Próximos","0 avisos")+'</div>'+this._foot("clear",last,"<p>"+esc(desc)+"</p>")+'</div></article>';}
  _unavailable(area,alerts,state,now,last){
    const msg=state?"No se dispone de una consulta reciente y válida.":"No se encuentra la entidad configurada.";
    return '<div class="warning-banner" role="status"><strong>Datos no disponibles</strong>'+esc(msg)+(alerts.length?" · Última información conocida; puede haber cambiado.":" · No se puede confirmar si hay avisos.")+'</div>'+(alerts.length?alerts.slice(0,this.config.max_alerts).map(a=>this._alert(area,a,state,now,last,[],null,true)).join(""):'<article class="card unavailable"><div class="hero"><div class="weather">'+scene("fog","error")+'</div>'+this._head(area,"Sin datos")+'<div class="hero-content"><div class="phase">Fuente no disponible</div><div class="title">Sin confirmación</div><div class="primary small-value">Datos no disponibles</div><div class="parameter">No equivale a ausencia de avisos</div></div></div></article>');
  }
  _alert(area,a,state,now,last,extra,total,stale=false){
    const level=levelOf(a,state), label=LEVELS[level].label, cls=level==="none"?"unavailable":level, key=keyOf(a), ph=phaseOf(a,now), tag=noticeTag(a,now);
    const param=parameterOf(a), m=param.value.match(/^([+-]?\d+(?:[.,]\d+)?)(?:\s+(.+))?$/), val=m?m[1]:param.value, unit=m?m[2]||"":"";
    const primary=val==="—"?label:val;
    const start=stamp(a.onset)??stamp(a.effective),end=stamp(a.expires),hasTime=start!==null&&end!==null&&end>start;
    const progress=hasTime&&ph==="active"?Math.min(100,Math.max(0,(now-start)*100/(end-start))):hasTime&&ph==="upcoming"?100:0;
    const timing=hasTime?this._formatDate(a.onset||a.effective)+" – "+this._formatDate(a.expires):"Vigencia sin confirmar";
    const source=sourceLink(a.source_url||a.source||"");
    const details='<div class="facts">'+this._fact("Severidad",this._translateAlertValue(a.severity,"severity"))+this._fact("Urgencia",this._translateAlertValue(a.urgency,"urgency"))+this._fact("Certeza",this._translateAlertValue(a.certainty,"certainty"))+this._fact("Zona",a.area_desc||area)+'</div><p><strong>'+esc(param.label)+'</strong><br>'+esc(param.value)+'</p>'+(a.description?'<p><strong>Descripción oficial</strong><br>'+esc(a.description)+'</p>':"")+(a.instruction?'<p><strong>Recomendación oficial</strong><br>'+esc(a.instruction)+'</p>':"")+(source?'<a class="source" href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">'+(source.endsWith(".tar.gz")?"Descargar boletín CAP de AEMET":"Ver boletín oficial de AEMET")+'</a>':"");
    const sceneId="id"+Array.from(key).reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,2166136261);
    let rows=extra.map(b=>{const l=levelOf(b,state);return '<div class="row"><span class="pill '+l+'">'+LEVELS[l].label+'</span><div class="row-text"><strong>'+esc(phenomenon(b))+' · '+esc(parameterOf(b).value)+'</strong><small>'+esc(this._phaseLabel(b,now))+' · '+esc(this._formatDate(b.onset||b.effective))+' – '+esc(this._formatDate(b.expires))+'</small><small>'+esc(b.area_desc||area)+'</small><details class="row-detail"><summary>Información del aviso</summary><p>'+esc(b.description||"Descripción no disponible")+'</p>'+(b.instruction?'<p>'+esc(b.instruction)+'</p>':"")+(sourceLink(b.source_url||b.source)?'<a class="source" href="'+esc(sourceLink(b.source_url||b.source))+'" target="_blank" rel="noopener noreferrer">Boletín oficial de AEMET</a>':"")+'</details></div></div>';}).join("");
    if(total!==null&&total>extra.length+1)rows+='<p class="overflow-note">'+esc(total-extra.length-1)+" avisos adicionales · aumenta el límite para verlos</p>";
    const other=rows?'<details class="additional" open><summary>'+esc(total===null?extra.length:Math.max(0,total-1))+' aviso(s) adicionales</summary>'+rows+'</details>':"";
    return '<article class="card '+cls+(tag&&!stale?" new":"")+(stale?" stale":"")+'"><div class="hero"><div class="weather">'+scene(phenomenonType(a),sceneId)+'</div>'+this._head(area,label)+'<div class="hero-content"><div class="phase"><i class="dot"></i><b '+(stale?"":'data-phase-key="'+esc(key)+'"')+'>'+esc(stale?"Última información conocida":this._phaseLabel(a,now))+'</b>'+(tag&&!stale?'<span class="tag">'+esc(tag)+'</span>':"")+'</div><div class="title">'+esc(phenomenon(a))+'</div><div class="primary '+(m?"":"small-value")+'">'+esc(primary)+(unit?'<small>'+esc(unit)+'</small>':"")+'</div><div class="parameter">'+esc(param.label)+'</div></div></div><div class="info"><div class="facts">'+this._fact("Probabilidad",a.probability)+this._fact("Vigencia",timing)+'</div>'+(hasTime?'<div class="timeline"><div class="t-head"><strong>'+(ph==="upcoming"?"Ventana del aviso":"Vigencia")+'</strong><span data-remaining-key="'+esc(key)+'">'+esc(ph==="active"?duration((end-now)/60000)+" restantes":duration((end-start)/60000)+" previstos")+'</span></div><div class="t-track" style="--start:0%;--length:'+progress+'%" data-progress-key="'+esc(key)+'"><div class="t-fill"></div></div><div class="t-labels"><span>'+esc(this._formatDate(a.onset||a.effective))+'</span><span>'+esc(this._formatDate(a.expires))+'</span></div></div>':"")+other+this._foot(key,last,details,stale)+'</div></article>';
  }
  _translateAlertValue(value, kind) {
    if (value === null || value === undefined || value === "") return "—";

    const raw = String(value).trim();
    const normalized = raw.toLowerCase();

    const translations = {
      severity: {
        extreme: "Extrema",
        severe: "Severa",
        moderate: "Moderada",
        minor: "Leve",
        unknown: "Desconocida",
        extrema: "Extrema",
        severa: "Severa",
        moderada: "Moderada",
        leve: "Leve",
        desconocida: "Desconocida",
      },
      urgency: {
        immediate: "Inmediata",
        expected: "Esperada",
        future: "Futura",
        past: "Pasada",
        unknown: "Desconocida",
        inmediata: "Inmediata",
        esperada: "Esperada",
        futura: "Futura",
        pasada: "Pasada",
        desconocida: "Desconocida",
      },
      certainty: {
        observed: "Observada",
        likely: "Probable",
        possible: "Posible",
        unlikely: "Poco probable",
        unknown: "Desconocida",
        observada: "Observada",
        probable: "Probable",
        posible: "Posible",
        "poco probable": "Poco probable",
        desconocida: "Desconocida",
      },
    };

    if (translations[kind]?.[normalized]) return translations[kind][normalized];

    return raw
      .replace(/\bPrecipitation\b/gi, "Precipitación")
      .replace(/\bRain\b/gi, "Lluvia")
      .replace(/\bShowers\b/gi, "Chubascos")
      .replace(/\bThunderstorms?\b/gi, "Tormentas")
      .replace(/\bLightning\b/gi, "Rayos")
      .replace(/\bWind\b/gi, "Viento")
      .replace(/\bGusts?\b/gi, "Rachas")
      .replace(/\bSnow\b/gi, "Nieve")
      .replace(/\bIce\b/gi, "Hielo")
      .replace(/\bFog\b/gi, "Niebla")
      .replace(/\bWaves?\b/gi, "Oleaje")
      .replace(/\bCoast(?:al)?\b/gi, "Costero")
      .replace(/\bTemperature\b/gi, "Temperatura")
      .replace(/\bHeat\b/gi, "Calor")
      .replace(/\bDust\b/gi, "Polvo")
      .replace(/\bHaze\b/gi, "Calima");
  }

}
if(!customElements.get("aemet-alertas-card"))customElements.define("aemet-alertas-card",AemetAlertasCard);
window.customCards=window.customCards||[];
if(!window.customCards.some(card=>card.type==="aemet-alertas-card"))window.customCards.push({type:"aemet-alertas-card",name:"AEMET Alertas Card",description:"Avisos meteorológicos oficiales de AEMET",preview:true});
