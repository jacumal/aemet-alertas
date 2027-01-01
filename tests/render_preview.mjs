import {createRequire} from "node:module";
import {readFileSync,mkdirSync} from "node:fs";
const require=createRequire(import.meta.url);
const {chromium}=require("playwright");
const source=readFileSync(new URL("../custom_components/aemet_alertas/www/aemet-alertas-card-core.js",import.meta.url),"utf8");
const out=process.env.AEMET_SCREENSHOTS||"artifacts";mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});
try{
 const page=await browser.newPage({viewport:{width:1350,height:1000},reducedMotion:"reduce"});
 await page.setContent('<html lang="es"><head><style>body{margin:0;padding:24px;font-family:system-ui;background:#f4f4f6;color:#172538} h1{margin:0 0 5px;font-size:30px;letter-spacing:-.04em}p{margin:0 0 20px;font-size:13px}main{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}body.dark{background:#101622;color:#fff;--primary-text-color:#f4f6fb;--secondary-text-color:#a8b3c2;--card-background-color:#1b222c;--divider-color:#354155}</style></head><body><h1>AEMET Alertas · V3</h1><p>Datos ficticios para demostrar el diseño. No son avisos meteorológicos reales.</p><main></main></body></html>');
 await page.addScriptTag({content:source});
 const now=Date.now();
 await page.evaluate(now=>{const iso=t=>new Date(t).toISOString();const x=(l,event_code,event,parameter,start,end,newNotice=false)=>({identifier:event_code+l,level:l,event_code,event,parameter,onset:iso(now+start),expires:iso(now+end),sent:iso(now-(newNotice?60000:7200000)),msg_type:"Alert",probability:"40–70%",area_desc:"Zona de demostración",description:"Descripción de ejemplo",instruction:"Recomendación de ejemplo",source_url:"https://www.aemet.es/demo.xml"});const data=[[],[x("yellow","VI","Vientos","RM;Rachas máximas;70 km/h",80*60000,7*3600000)],[x("orange","PR","Lluvias","PR;Precipitación en una hora;40 mm/h",-3*3600000,3*3600000)],[x("red","TO","Tormentas","RM;Rachas máximas;100 km/h",-3600000,5*3600000)],[x("orange","VI","Vientos","RM;Rachas máximas;90 km/h",4*3600000,19*3600000,true)]];data.forEach((alerts,i)=>{const entity="sensor.demo_"+i,card=document.createElement("aemet-alertas-card");document.querySelector("main").appendChild(card);card.setConfig({entity,mode:"compact",max_alerts:5});card.hass={config:{time_zone:"Europe/Madrid"},themes:{darkMode:false},states:{[entity]:{entity_id:entity,state:String(alerts.length),attributes:{area:"Zona de demostración",avisos:alerts,total_avisos:alerts.length,niveles:alerts.map(a=>a.level),ultima_consulta_correcta:iso(now-120000)}}}};});},now);
 await page.screenshot({path:out+"/aemet-v3-light.png",fullPage:true});
 await page.evaluate(()=>{document.body.classList.add("dark");document.querySelectorAll("aemet-alertas-card").forEach(card=>card.hass={...card._hass,themes:{darkMode:true}});});
 await page.screenshot({path:out+"/aemet-v3-dark.png",fullPage:true});
}finally{await browser.close();}
