import {fileURLToPath} from 'node:url';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';
const js=await readFile(new URL('../moonraker-display-card.js',import.meta.url),'utf8');
const browser=await puppeteer.launch({headless:true,args:process.env.CI?['--no-sandbox']:[]});
try {
 const page=await browser.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setRequestInterception(true);page.on('request',request=>request.respond({status:200,contentType:request.url().endsWith('.js')?'text/javascript':'text/html',body:request.url().endsWith('.js')?js:'<!doctype html><html><body></body></html>'}));
 await page.goto('http://moonraker-card.test/');await page.addScriptTag({type:'module',url:'http://moonraker-card.test/card.js'});
 await page.evaluate(async()=>{
  await customElements.whenDefined('moonraker-display-card');
  document.body.style.cssText='background:#101820;color:#e5eaf0;font-family:Arial;margin:20px;--primary-text-color:#e5eaf0;--secondary-text-color:#9bacba;--secondary-background-color:#21313f;--primary-color:#4fc3b2;--divider-color:#384653;--ha-card-background:#17242f';
  window.loadCardHelpers=async()=>({createCardElement(config){const el=document.createElement('div');el.style.cssText='padding:12px;background:#21313f;border-radius:12px;min-height:180px';el.textContent=config.title|| (config.camera_view?'Livekamera':'Vorschau');el.dataset.type=config.type;return el;}});
  const card=document.createElement('moonraker-display-card');card.setConfig({profiles:[{entity_prefix:'buro_ender3_v2',title:'Büro · Ender3 V2'},{entity_prefix:'second',title:'Zweiter Drucker'}]});
  const states={};for(const [key,id]of Object.entries(card._entities))states[id]={state:'0',attributes:{}};
  const val=(key,state,unit)=>states[card._entities[key]]={state:String(state),attributes:{unit_of_measurement:unit}};
  val('current_print_state','printing');val('printer_state','ready');val('filename','Testmodell_Ender3_V2.gcode');val('progress',42.7,'%');val('print_duration',90,'min');val('print_time_left',2.3,'h');val('print_projected_total_duration',3.8,'h');val('print_eta','2026-11-27T19:10:00+01:00');val('current_layer',78);val('total_layer',180);val('extruder_temperature',205.3,'°C');val('extruder_target',210,'°C');val('bed_temperature',59.8,'°C');val('bed_target',60,'°C');val('board_temp',34.2,'°C');val('pad_temp',46.8,'°C');val('print_speed',50,'mm/s');val('fan_speed',80,'%');val('printer_message','Printer is ready');
  window.serviceCalls=[];card.hass={states,config:{time_zone:'Europe/Berlin'},callService:async(...args)=>window.serviceCalls.push(args)};document.body.append(card);
 });
 await mkdir(new URL('../.state/',import.meta.url),{recursive:true});
 const results=[];
 for(const width of [1500,800,390]){
  await page.setViewport({width,height:1200});
  const result=await page.evaluate(()=>{const card=document.querySelector('moonraker-display-card');const root=card.shadowRoot;return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,camera:root.querySelector('.media').getBoundingClientRect().width,content:root.querySelector('.content').getBoundingClientRect().width,columns:getComputedStyle(root.querySelector('.content')).gridTemplateColumns,buttons:root.querySelectorAll('button').length};});
  assert.equal(result.overflow,false);assert.equal(result.buttons,1);if(width===1500)assert.ok(result.camera/result.content>.30&&result.camera/result.content<.34);
  results.push(result);await page.screenshot({path:fileURLToPath(new URL(`../.state/preview-${width}.png`,import.meta.url)),fullPage:true});
 }
 assert.equal(errors.length,0);assert.equal(await page.evaluate(()=>window.serviceCalls.length),0);
 await writeFile(new URL('../.state/browser-results.json',import.meta.url),JSON.stringify({results,errors,serviceCalls:0},null,2));console.log(JSON.stringify({results,errors,serviceCalls:0}));
}finally{await browser.close();}
