import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFileSync,mkdirSync} from "node:fs";
const require=createRequire(import.meta.url);
const {chromium}=require("playwright");
const source=readFileSync(new URL("../custom_components/aemet_alertas/www/aemet-alertas-card-core.js",import.meta.url),"utf8");
const editor=readFileSync(new URL("../custom_components/aemet_alertas/www/aemet-alertas-card-editor.js",import.meta.url),"utf8");
const now=Date.now(),iso=t=>new Date(t).toISOString();
const a=(level,start,end,extras={})=>({identifier:level,level,event:"Vientos",event_code:"VI",onset:iso(now+start),expires:iso(now+end),sent:iso(now-1000),msg_type:"Alert",parameter:"RM;Rachas máximas;90 km/h",probability:"40%-70%",area_desc:"Costa - Litoral norte de Valencia",description:"Descripción oficial de demostración",instruction:"Recomendación oficial de demostración",source_url:"https://www.aemet.es/ficticio.xml",...extras});
const target="sensor.aemet_test", latest=iso(now-1000);
const buildState=(alerts,state="0",extra={})=>({entity_id:target,state,attributes:{area:"Litoral norte de Valencia",avisos:alerts,total_avisos:alerts.length,niveles:alerts.map(a=>a.level),ultima_consulta_correcta:latest,...extra}});
async function mount(page,alerts,config={},status="0",attrs={},dark=false){
  await page.evaluate(({target,st,cfg,dark})=>{
    document.body.style.cssText="font-family:system-ui;margin:16px;background:"+(dark?"#111822":"#f1f3f5");
    document.body.style.setProperty("--primary-text-color",dark?"#f4f6fb":"#192332");
    document.body.style.setProperty("--secondary-text-color",dark?"#a8b3c2":"#606d7a");
    document.body.style.setProperty("--card-background-color",dark?"#1b222c":"white");
    let card=document.querySelector("aemet-alertas-card");
    if(!card){card=document.createElement("aemet-alertas-card");document.body.appendChild(card);}
    card.style.width="min(100%, 512px)";
    card.setConfig({entity:target,mode:"compact",max_alerts:5,...cfg});
    card.hass={states:{[target]:st},config:{time_zone:"Europe/Madrid"},themes:{darkMode:dark}};
  },{target,st:buildState(alerts,status,attrs),cfg:config,dark});
}
test("real Chromium card across status, severity, responsive and refresh",async (t)=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
 const page=await browser.newPage({viewport:{width:980,height:940},reducedMotion:"reduce"});
 const errors=[];page.on("pageerror", e=>errors.push(e.message));
 await page.setContent("<html><body></body></html>");
 await page.addScriptTag({content:source});await page.addScriptTag({content:editor});
 const root=page.locator("aemet-alertas-card");
 const yellow=a("yellow",600000,3600000);
 const orange=a("orange",-600000,3600000,{event:"Lluvias",event_code:"PR",parameter:"PR;Precipitación en una hora;40 mm/h"});
 const red=a("red",600000,7200000,{event:"Tormentas",event_code:"TO",parameter:"RM;Rachas máximas;100 km/h"});
 await t.test("green and selected-level clear are distinct",async()=>{
  await mount(page,[]);assert.match(await root.locator(".wrapper").innerText(),/Sin avisos/);assert.equal(await root.locator(".card.green").count(),1);
  await mount(page,[],{},"off",{nivel:"orange"});assert.equal(await root.locator(".card.orange").count(),1);assert.match(await root.locator(".wrapper").innerText(),/Sin avisos de este nivel/);
 });
 await t.test("most severe alert wins before list limit",async()=>{
  await mount(page,[yellow,orange,red],{max_alerts:1});assert.equal(await root.locator(".card.red").count(),1);assert.match(await root.locator(".wrapper").innerText(),/2 avisos adicionales/);assert.match(await root.locator(".wrapper").innerText(),/Previsto/);
  const color=await root.locator(".hero").evaluate(e=>getComputedStyle(e).backgroundImage);
  assert.match(color,/159, 28, 52/);assert.match(await root.locator(".tag").innerText(),/Nuevo/); // new red remains red
 });
 await t.test("details preserve content, full parameter, official links",async()=>{
  await mount(page,[orange],{mode:"detailed"});await root.locator(".detail-btn").click();assert.match(await root.locator(".wrapper").innerText(),/Precipitación en una hora/);assert.match(await root.locator(".wrapper").innerText(),/Recomendación oficial de demostración/);assert.equal(await root.locator(".source").getAttribute("href"),"https://www.aemet.es/ficticio.xml");
  await root.locator(".detail-btn").click();assert.equal(await root.locator(".details-panel").isVisible(),false);
  await mount(page,[red,yellow],{mode:"compact"});const second=root.locator(".row-detail");await second.locator("summary").click();assert.match(await second.innerText(),/Descripción oficial de demostración/);
 });
 await t.test("unknown, unavailable and stale information never presents as clear",async()=>{
  await mount(page,[],{show_when_clear:false},"unavailable");assert.match(await root.locator(".wrapper").innerText(),/Datos no disponibles/);assert.equal(await root.locator(".card.green").count(),0);
  await mount(page,[red],{},"unavailable");assert.match(await root.locator(".wrapper").innerText(),/Última información conocida/);assert.equal(await root.locator(".card.red").count(),1);
  await mount(page,[],{},"0",{ultima_consulta_correcta:iso(now-21*60000)});assert.match(await root.locator(".wrapper").innerText(),/Datos no disponibles/);
 });
 await t.test("stable card DOM on unrelated HA refresh",async()=>{
   await mount(page,[orange]);if(!await root.locator(".details-panel").isVisible())await root.locator(".detail-btn").click();assert.equal(await root.locator(".details-panel").isVisible(),true);
   await page.evaluate(({target,st})=>{const card=document.querySelector("aemet-alertas-card");card.shadowRoot.querySelector(".hero").dataset.testIdentity="kept";card.hass={...card._hass,states:{[target]:st,"sensor.unrelated":{state:"42"}}};},{target,st:buildState([orange],"0",{ultima_consulta_correcta:iso(now)})});
   assert.equal(await root.locator(".hero").getAttribute("data-test-identity"),"kept");assert.equal(await root.locator(".details-panel").isVisible(),true);
 });
 await t.test("desktop and mobile dark/no-motion render and contain long values",async()=>{
  await mount(page,[red,orange,yellow],{mode:"detailed",animations:false},"3",{},true);
  assert.equal(await root.locator(".card").count(),3);assert.equal(await root.locator(".wrapper.no-motion").count(),1);
  await page.setViewportSize({width:390,height:900});
  assert.equal(await root.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
  const hy=await root.locator(".hero").first().evaluate(e=>({h:e.clientHeight,bg:getComputedStyle(e).backgroundImage}));
  assert.ok(hy.h>=200&&hy.bg.includes("gradient"));assert.equal(errors.length,0);
  if(process.env.AEMET_SCREENSHOTS){mkdirSync(process.env.AEMET_SCREENSHOTS,{recursive:true});await page.screenshot({path:process.env.AEMET_SCREENSHOTS+"/mobile-dark.png",fullPage:true});}
 });
 }finally{await browser.close();}
});
