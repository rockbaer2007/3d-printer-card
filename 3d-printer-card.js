/* 3D Printer Card 0.1.6. Local preview; no external dependencies. */
const SUFFIXES = ['current_print_state','printer_state','filename','progress','print_duration','print_time_left','print_projected_total_duration','print_eta','current_layer','total_layer','extruder_temperature','bed_temperature','board_temp','pad_temp','print_speed','fan_speed','printer_message','current_print_message','current_display_message'];
const LABELS = {standby:'Bereit',ready:'Bereit',printing:'Druckt',paused:'Pausiert',complete:'Fertig',cancelled:'Abgebrochen',error:'Fehler',shutdown:'Abgeschaltet',disconnected:'Getrennt',startup:'Startet'};
const missing = value => value == null || ['unknown','unavailable','none',''].includes(String(value).toLowerCase());
export function numberValue(state) {
  if (!state || missing(state.state)) return null;
  const n = Number(state.state); return Number.isFinite(n) ? n : null;
}
export function duration(state) {
  const n = numberValue(state); if (n === null || n < 0) return '—';
  const unit = state.attributes?.unit_of_measurement;
  const factor = {s:1,sec:1,min:60,h:3600,d:86400}[unit];
  if (!factor) return `${n} ${unit || ''}`.trim();
  const minutes = Math.round(n * factor / 60);
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2,'0')} min`;
}
export function cancelAllowed(states, entities) {
  return ['printing','paused'].includes(states[entities.current_print_state]?.state)
    && !!states[entities.cancel] && !['unavailable'].includes(states[entities.cancel].state)
    && ['ready'].includes(states[entities.printer_state]?.state);
}
function node(tag, cls, text) {
  const el = document.createElement(tag); if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text; return el;
}
class MoonrakerDisplayCard extends HTMLElement {
  constructor() { super(); this.attachShadow({mode:'open'}); this._children=[]; this._generation=0; this.shadowRoot.addEventListener('hass-more-info',event=>event.stopPropagation()); }
  setConfig(config) {
    if(config.profiles!==undefined && (!Array.isArray(config.profiles)||!config.profiles.length||config.profiles.length>20))throw new Error('1 bis 20 Druckerprofile sind möglich.');
    for(const profile of config.profiles || [])if(!profile || !/^[a-z0-9_]+$/.test(profile.entity_prefix || ''))throw new Error('Ungültiges Druckerprofil.');
    this._baseConfig={...config};this._profileIndex=0;this._activateProfile(0);
  }
  _activateProfile(index) {
    if(this._pending)return;
    this._profileIndex=index;
    const config={...this._baseConfig,...(this._baseConfig.profiles?.[index] || {})};
    if (!/^[a-z0-9_]+$/.test(config.entity_prefix || '')) throw new Error('entity_prefix fehlt oder ist ungültig.');
    this._config = {...config};
    const p = config.entity_prefix;
    this._entities = Object.fromEntries(SUFFIXES.map(key => [key, `sensor.${p}_${key}`]));
    Object.assign(this._entities, {bed_target:`number.${p}_bed_target`,extruder_target:`number.${p}_extruder_target`,camera:`camera.${p}_web`,thumbnail:`camera.${p}_thumbnail`,cancel:`button.${p}_cancel_print`},config.entities || {});
    for (const id of Object.values(this._entities)) if (!/^[a-z_]+\.[a-z0-9_]+$/.test(id)) throw new Error('Ungültige Entitäts-ID.');
    this._generation++; this._children=[]; this._build(); this._update(); this._loadChildren(this._generation);
  }
  set hass(hass) { this._hass=hass; this._update(); for (const child of this._children) child.hass=hass; }
  getCardSize() { return 8; }
  getGridOptions() { return {columns:24,rows:'auto',min_columns:12}; }
  static getConfigElement() { return document.createElement('moonraker-display-card-editor'); }
  static getStubConfig() { return {entity_prefix:'buro_ender3_v2',title:'Büro · Ender3 V2',hours_to_show:2,grid_options:{columns:24,rows:'auto'}}; }
  _field(parent, label, key, large=false) {
    const box=node('div','metric'+(large?' large':'')); box.append(node('div','label',label));
    const value=node('div','value','—'); value.dataset.field=key; box.append(value); parent.append(box);
  }
  _build() {
    this.shadowRoot.replaceChildren();
    const style=node('style'); style.textContent=`
      :host{display:block;min-width:0;container-type:inline-size}*{box-sizing:border-box}
      ha-card{display:block;padding:12px;overflow:hidden;color:var(--primary-text-color);height:auto}
      header{display:flex;align-items:center;gap:12px;margin-bottom:16px;flex-wrap:wrap}header ha-icon{color:var(--primary-color);--mdc-icon-size:32px}h2{font-size:22px;margin:0;flex:1;min-width:0;overflow-wrap:anywhere}.profiles{background:var(--secondary-background-color);color:var(--primary-text-color);border:1px solid var(--divider-color);padding:8px;border-radius:8px;font:inherit;max-width:100%}.status{border-radius:20px;padding:7px 13px;background:var(--secondary-background-color);font-weight:600}.status[data-state=printing]{background:#00897b33;color:var(--primary-text-color)}.status[data-state=error],.status[data-state=shutdown]{background:#ef535033}
      .content,.graphs{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:18px}.main,.media,.graph{min-width:0}.filename{font-size:16px;font-weight:600;overflow-wrap:anywhere;margin:4px 0 12px}.label{color:var(--secondary-text-color);font-size:12px;line-height:1.6}.value{font-size:19px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.large .value{font-size:24px}.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}.metric{padding:10px 12px;background:var(--secondary-background-color);border-radius:10px;min-width:0}.temps{grid-template-columns:repeat(4,minmax(0,1fr))}.temp-hint{font-size:11px;color:var(--secondary-text-color)}
      .progress-head{display:flex;justify-content:space-between;gap:12px;font-size:14px}.bar{height:10px;border-radius:10px;background:var(--divider-color);overflow:hidden;margin-top:7px}.fill{height:100%;background:var(--primary-color);width:0;transition:width .3s}.message{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--secondary-text-color);font-size:13px;min-height:18px}.media{display:flex;flex-direction:column;gap:12px}.camera{overflow:hidden;border-radius:12px}.thumbnail{max-width:180px;align-self:center;width:100%}.graphs{margin-top:16px}.graph{overflow:hidden}.graph h3{font-size:15px;margin:6px 0 0}.graph ha-card,.media ha-card{box-shadow:none;border:none}.cancel{margin-top:14px;border:1px solid var(--error-color,#db4437);color:var(--error-color,#db4437);background:transparent;border-radius:9px;padding:10px 18px;font:inherit;cursor:pointer}.cancel:disabled{opacity:.4;cursor:default}.feedback{font-size:13px;margin-top:8px;color:var(--error-color,#db4437)}[hidden]{display:none!important}
      header{gap:8px;margin-bottom:8px}header ha-icon{--mdc-icon-size:24px}h2{font-size:18px}.profiles{font-size:13px;padding:5px 8px}.status{font-size:12px;padding:5px 10px}
      .content,.graphs{gap:10px}.filename{font-size:14px;margin:2px 0 7px}.label{font-size:11px;line-height:1.4}.value{font-size:16px;line-height:1.35}.large .value{font-size:18px}.metrics{gap:6px;margin:8px 0}.metric{padding:6px 8px;border-radius:7px}.progress-head{font-size:12px}.bar{height:6px;margin-top:5px}.message{font-size:12px;min-height:0}.cancel{margin-top:8px;padding:6px 12px;font-size:12px}.feedback:empty{display:none}.feedback{font-size:12px;margin-top:5px}
      .media{position:relative;align-self:start;gap:6px}.camera{border-radius:8px}.thumbnail{position:absolute;right:6px;bottom:6px;width:84px;max-width:25%;border:1px solid var(--divider-color);border-radius:6px}.graphs{margin-top:10px}.graph{--chart-max-height:140px;--ha-card-header-font-size:15px;--ha-card-header-font-weight:500}
      @container(max-width:800px){.temps{grid-template-columns:repeat(2,minmax(0,1fr))}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.value{font-size:15px}.large .value{font-size:17px}}
      @container(max-width:560px){ha-card{padding:10px}.content,.graphs{grid-template-columns:1fr}header{flex-wrap:wrap}h2{font-size:17px}.large .value{font-size:17px}.thumbnail{display:none}.graphs{gap:8px}}
    `;
    this.shadowRoot.append(style); const card=node('ha-card'); this.shadowRoot.append(card);
    const header=node('header'); const icon=node('ha-icon'); icon.setAttribute('icon','mdi:printer-3d-nozzle');
    header.append(icon,node('h2','',this._config.title || '3D-Drucker')); const status=node('span','status','—'); status.dataset.field='status'; header.append(status); card.append(header);
    if(this._baseConfig.profiles?.length>1){const select=node('select','profiles');select.setAttribute('aria-label','Druckerprofil');this._baseConfig.profiles.forEach((profile,index)=>{const option=node('option','',profile.title || profile.entity_prefix);option.value=String(index);select.append(option);});select.value=String(this._profileIndex);select.addEventListener('change',()=>this._activateProfile(Number(select.value)));header.insertBefore(select,status);}
    const content=node('div','content'); card.append(content); const main=node('div','main'); const media=node('div','media'); content.append(main,media);
    main.append(node('div','label','Aktueller Druckauftrag')); const file=node('div','filename','Kein Druckauftrag'); file.dataset.field='filename'; main.append(file);
    const progress=node('div','progress-head'); progress.append(node('span','','Fortschritt')); const percent=node('strong','','—'); percent.dataset.field='progress'; progress.append(percent); main.append(progress);
    const bar=node('div','bar'); bar.setAttribute('role','progressbar'); bar.setAttribute('aria-label','Druckfortschritt'); bar.setAttribute('aria-valuemin','0'); bar.setAttribute('aria-valuemax','100'); bar.append(node('div','fill')); main.append(bar);
    const times=node('div','metrics'); main.append(times); this._field(times,'Bisherige Druckdauer','print_duration',true); this._field(times,'Verbleibende Zeit · geschätzt','print_time_left',true); this._field(times,'Fertigstellung · geschätzt','print_eta',true); this._field(times,'Gesamtdauer · geschätzt','print_projected_total_duration'); this._field(times,'Schicht','layers'); this._field(times,'Geschwindigkeit / Lüfter','speed');
    const temps=node('div','metrics temps'); main.append(temps); this._field(temps,'Düse · Ist / Soll','extruder'); this._field(temps,'Druckbett · Ist / Soll','bed'); this._field(temps,'Board · Ist','board_temp'); this._field(temps,'Sonic Pad · Ist','pad_temp');
    const message=node('div','message'); message.dataset.field='message'; main.append(message);
    const cancel=node('button','cancel','Druck abbrechen'); cancel.type='button'; cancel.disabled=true; cancel.addEventListener('click',()=>this._cancel()); main.append(cancel);
    const feedback=node('div','feedback'); feedback.setAttribute('role','status'); main.append(feedback);
    this._cameraHost=node('div','camera'); this._thumbnailHost=node('div','camera thumbnail'); media.append(this._cameraHost,this._thumbnailHost);
    const graphs=node('div','graphs'); card.append(graphs); this._heatHost=node('section','graph'); this._systemHost=node('section','graph'); graphs.append(this._heatHost,this._systemHost);
  }
  async _loadChildren(generation) {
    try {
      const helpers=await window.loadCardHelpers(); if (generation!==this._generation) return;
      const e=this._entities; const entity=(key,name,color)=>({entity:e[key],name,color});
      const hours=Math.max(1,Math.min(24,Number(this._config.hours_to_show)||2));
      const specs=[
        [this._heatHost,{type:'history-graph',title:'Düse und Druckbett · Ist / Soll',hours_to_show:hours,entities:[entity('extruder_temperature','Düse Ist','#ef6c00'),entity('extruder_target','Düse Soll','#ffb74d'),entity('bed_temperature','Bett Ist','#00897b'),entity('bed_target','Bett Soll','#80cbc4')]}],
        [this._systemHost,{type:'history-graph',title:'Systemtemperaturen · Ist',hours_to_show:hours,entities:[entity('board_temp','Board','#42a5f5'),entity('pad_temp','Sonic Pad','#ab47bc')]}],
      ];
      if(this._config.show_camera!==false) specs.push([this._cameraHost,{type:'picture-entity',entity:e.camera,camera_view:'live',show_name:false,show_state:false,aspect_ratio:'16:9',tap_action:{action:'none'},hold_action:{action:'none'},double_tap_action:{action:'none'}}]);
      if(this._config.show_thumbnail!==false) specs.push([this._thumbnailHost,{type:'picture-entity',entity:e.thumbnail,show_name:false,show_state:false,aspect_ratio:'4:3',tap_action:{action:'none'},hold_action:{action:'none'},double_tap_action:{action:'none'}}]);
      for(const [host,config] of specs) {const child=helpers.createCardElement(config); host.replaceChildren(child); if(this._hass) child.hass=this._hass; this._children.push(child);}
    } catch { if(generation===this._generation) this.shadowRoot.querySelector('.feedback').textContent='Graphen/Kamera konnten nicht geladen werden. Dashboard neu laden.'; }
  }
  _update() {
    if(!this._hass || !this._config) return;
    const states=this._hass.states,e=this._entities; const state=key=>states[e[key]]; const value=key=>state(key)?.state;
    const set=(key,text)=>{const el=this.shadowRoot.querySelector(`[data-field="${key}"]`); if(el)el.textContent=text;};
    const print=value('current_print_state'); const printer=value('printer_state');
    const status=missing(printer)||printer==='disconnected'?'Nicht verfügbar':printer!=='ready'?printer:print;
    set('status',LABELS[status] || (missing(status)?'Nicht verfügbar':status)); this.shadowRoot.querySelector('.status').dataset.state=status;
    set('filename',missing(value('filename'))?'Kein Druckauftrag':value('filename'));
    const p=numberValue(state('progress')); const percent=p===null?null:Math.max(0,Math.min(100,p)); set('progress',percent===null?'—':`${percent.toFixed(1).replace('.',',')} %`);
    const bar=this.shadowRoot.querySelector('.bar'); bar.firstElementChild.style.width=`${percent??0}%`; if(percent===null)bar.removeAttribute('aria-valuenow');else bar.setAttribute('aria-valuenow',String(percent));
    for(const key of ['print_duration','print_time_left','print_projected_total_duration'])set(key,duration(state(key)));
    const date=new Date(value('print_eta')); set('print_eta',missing(value('print_eta'))||!Number.isFinite(date.getTime())?'—':new Intl.DateTimeFormat('de-DE',{timeZone:this._hass.config?.time_zone || 'Europe/Berlin',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(date));
    const format=(key,digits=1)=>{const n=numberValue(state(key));return n===null?'—':n.toLocaleString('de-DE',{maximumFractionDigits:digits});};
    set('layers',`${format('current_layer',0)} / ${format('total_layer',0)}`);
    for(const kind of ['extruder','bed'])set(kind,`${format(kind+'_temperature')} / ${format(kind+'_target')} °C`);
    for(const key of ['board_temp','pad_temp'])set(key,`${format(key)} °C`);
    set('speed',`${format('print_speed')} ${state('print_speed')?.attributes?.unit_of_measurement || 'mm/s'} · ${format('fan_speed',0)} %`);
    set('message',[...new Set(['printer_message','current_print_message','current_display_message'].map(value).filter(v=>!missing(v)))].join(' · '));
    this.shadowRoot.querySelector('.cancel').disabled=!!this._pending || !cancelAllowed(states,e);
    this._cameraHost.hidden=this._config.show_camera===false; this._thumbnailHost.hidden=this._config.show_thumbnail===false || missing(value('filename'));
  }
  async _cancel() {
    if(this._pending || !cancelAllowed(this._hass?.states || {},this._entities))return;
    const entity=this._entities.cancel;
    const file=this._hass.states[this._entities.filename]?.state;
    if(!window.confirm(`Druck wirklich abbrechen?\n${missing(file)?'Aktueller Druckauftrag':file}\nDer Druck kann danach nicht fortgesetzt werden.`))return;
    if(entity!==this._entities.cancel || !cancelAllowed(this._hass.states,this._entities))return;
    this._pending=true;this._update();const feedback=this.shadowRoot.querySelector('.feedback');
    try {await this._hass.callService('button','press',{entity_id:entity});feedback.textContent='Abbruch angefordert. Geräte-Rückmeldung abwarten.';}
    catch {feedback.textContent='Abbruch konnte nicht übermittelt werden.';}
    finally{this._pending=false;this._update();}
  }
}
const PROFILE_FIELDS = [
  ['Status und Druckauftrag', [['current_print_state','Druckstatus','sensor'],['printer_state','Druckerzustand','sensor'],['filename','Dateiname','sensor'],['progress','Fortschritt','sensor'],['current_layer','Aktuelle Schicht','sensor'],['total_layer','Gesamtzahl Schichten','sensor']]],
  ['Temperaturen · Ist / Soll und System', [['extruder_temperature','Düse · Ist','sensor'],['extruder_target','Düse · Soll',['number','sensor']],['bed_temperature','Druckbett · Ist','sensor'],['bed_target','Druckbett · Soll',['number','sensor']],['board_temp','Board · Ist','sensor'],['pad_temp','Sonic Pad · Ist','sensor']]],
  ['Druckzeiten', [['print_duration','Bisherige Druckdauer','sensor'],['print_time_left','Verbleibende Druckzeit','sensor'],['print_projected_total_duration','Geschätzte Gesamtdauer','sensor'],['print_eta','Fertigstellungszeitpunkt','sensor']]],
  ['Weitere Anzeigen und Druckabbruch', [['print_speed','Druckgeschwindigkeit','sensor'],['fan_speed','Lüftergeschwindigkeit','sensor'],['printer_message','Druckermeldung','sensor'],['current_print_message','Druckauftragsmeldung','sensor'],['current_display_message','Displaymeldung','sensor'],['cancel','Druck abbrechen · vorhandener Button','button']]],
];
function defaultProfileEntities(prefix) {
  if (!prefix) return {};
  return {...Object.fromEntries(SUFFIXES.map(key=>[key,`sensor.${prefix}_${key}`])),bed_target:`number.${prefix}_bed_target`,extruder_target:`number.${prefix}_extruder_target`,camera:`camera.${prefix}_web`,thumbnail:`camera.${prefix}_thumbnail`,cancel:`button.${prefix}_cancel_print`};
}
class MoonrakerDisplayEditor extends HTMLElement {
  setConfig(config){this._config=structuredClone(config);this._selectedProfile=Math.min(this._selectedProfile || 0,this._profiles().length-1);this._render();}
  set hass(hass){this._hass=hass;for(const form of this.querySelectorAll('ha-form'))form.hass=hass;}
  _profiles(){return this._config.profiles || [{title:this._config.title,entity_prefix:this._config.entity_prefix,entities:this._config.entities}];}
  _render(){
    if(!this._config)return;
    if(!this._profileSelect){
      const style=node('style');style.textContent=`moonraker-display-card-editor{display:block}moonraker-display-card-editor .profile-actions{display:flex;gap:8px;margin:12px 0}moonraker-display-card-editor button{flex:1;min-height:36px;border:1px solid var(--divider-color);border-radius:8px;background:var(--secondary-background-color);color:var(--primary-text-color);font:inherit;padding:6px 12px;cursor:pointer}moonraker-display-card-editor button:disabled{opacity:.4;cursor:default}moonraker-display-card-editor select{width:100%;padding:10px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit}moonraker-display-card-editor ha-dialog{--dialog-content-padding:16px}moonraker-display-card-editor details{border-top:1px solid var(--divider-color);padding:10px 0}moonraker-display-card-editor summary{cursor:pointer;font-weight:500;padding:6px 0}moonraker-display-card-editor .profile-hint{font-size:13px;color:var(--secondary-text-color);line-height:1.5;margin:8px 0 14px}moonraker-display-card-editor .profile-error{color:var(--error-color);font-size:13px;white-space:pre-wrap}moonraker-display-card-editor .profile-footer{display:flex;gap:8px;justify-content:flex-end;width:100%}`;this.append(style);
      const requirement=node('p','profile-hint','Funktioniert nur mit Klipper und Moonraker. Die Moonraker-Integration muss installiert sein. ');
      const github=node('a','','Moonraker-Integration auf GitHub');github.href='https://github.com/marcolivierarsenault/moonraker-home-assistant';github.target='_blank';github.rel='noopener noreferrer';
      const marketplace=node('a','','In HACS / Marketplace öffnen');marketplace.href='https://my.home-assistant.io/redirect/hacs_repository/?owner=marcolivierarsenault&repository=moonraker-home-assistant&category=integration';marketplace.target='_blank';marketplace.rel='noopener noreferrer';
      requirement.append(github,document.createTextNode(' · '),marketplace);this.append(requirement);
      this._profileSelect=node('select');this._profileSelect.setAttribute('aria-label','Druckerprofil bearbeiten');this._profileSelect.addEventListener('change',()=>this._selectedProfile=Number(this._profileSelect.value));this.append(this._profileSelect);
      const actions=node('div','profile-actions');this._add=node('button','','Profil hinzufügen');this._edit=node('button','','Profil bearbeiten');this._add.type=this._edit.type='button';this._add.addEventListener('click',()=>this._openProfile(-1));this._edit.addEventListener('click',()=>this._openProfile(this._selectedProfile));actions.append(this._add,this._edit);this.append(actions,node('p','profile-hint','Profil auswählen und bearbeiten oder einen weiteren Drucker hinzufügen. Änderungen im Dialog übernehmen und anschließend die Card mit „Speichern“ sichern.'));
    }
    this._profileSelect.replaceChildren(...this._profiles().map((p,i)=>{const option=node('option','',p.title || p.entity_prefix || 'Drucker');option.value=String(i);return option;}));this._profileSelect.value=String(this._selectedProfile);this._add.disabled=this._profiles().length>=20;
  }
  _selector(key,label,domains){return {name:key,label,selector:{entity:{filter:[{domain:domains}]}}};}
  _makeForm(schema,change){const form=node('ha-form');form.schema=schema;form.computeLabel=s=>s.label || s.name;form.hass=this._hass;form.addEventListener('value-changed',event=>{event.stopPropagation();change(event.detail.value);});return form;}
  _openProfile(index){
    if(this._dialog)return;
    this._editingIndex=index;this._draftBase=JSON.stringify(this._config);
    this._draft=index<0?{title:'',entity_prefix:'',entities:{}}:structuredClone(this._profiles()[index]);this._draft.entities={...this._draft.entities};
    const dialog=node('ha-dialog');this._dialog=dialog;dialog.setAttribute('header-title',index<0?'Druckerprofil hinzufügen':'Druckerprofil bearbeiten');dialog.setAttribute('width','large');dialog.setAttribute('prevent-scrim-close','');dialog.addEventListener('closed',event=>{if(event.target===dialog){event.stopPropagation();this._closeProfile();}});
    dialog.append(node('p','profile-hint','Wähle zuerst die Druckstatus-Entität des Druckers. Bei üblichen Moonraker-Namen wird das Präfix automatisch erkannt. Alle Zuordnungen sind über die HA-Suche einzeln änderbar. Es werden keine Befehle an den Drucker gesendet.'));
    this._basicForm=this._makeForm([{name:'title',label:'Profilname',required:true,selector:{text:{}}},this._selector('printer_entity','Drucker erkennen · Druckstatus auswählen','sensor'),{name:'entity_prefix',label:'Entitätspräfix (wird automatisch erkannt)',required:true,selector:{text:{}}}],values=>{
      const old=this._draft.entity_prefix || '';let prefix=String(values.entity_prefix || '').trim();const chosen=values.printer_entity;const previous=({...defaultProfileEntities(old),...this._draft.entities}).current_print_state;
      if(chosen && chosen!==previous){const match=/^sensor\.(.+)_current_print_state$/.exec(chosen);if(match)prefix=match[1];}
      if(prefix!==old){const before=defaultProfileEntities(old),after=defaultProfileEntities(prefix);for(const [key,id]of Object.entries(this._draft.entities))if(id===before[key])this._draft.entities[key]=after[key];}
      this._draft.title=values.title;this._draft.entity_prefix=prefix;if(chosen && chosen!==previous)this._draft.entities.current_print_state=chosen;this._syncDraftForms();
    });dialog.append(this._basicForm);
    const mediaForm=this._makeForm([this._selector('camera','Livekamera','camera'),this._selector('thumbnail','Modellvorschaubild','camera'),{name:'show_camera',label:'Livekamera anzeigen',selector:{boolean:{}}},{name:'show_thumbnail',label:'Modellvorschaubild anzeigen',selector:{boolean:{}}},{name:'hours_to_show',label:'Temperaturverlauf (Stunden)',selector:{number:{min:1,max:24,mode:'box'}}}],values=>{this._updateDraftFields(values,['camera','thumbnail']);for(const key of ['show_camera','show_thumbnail','hours_to_show'])if(key in values)this._draft[key]=values[key];this._syncDraftForms();});dialog.append(mediaForm);this._mediaForm=mediaForm;
    this._mappingForms=[];
    for(const [title,fields]of PROFILE_FIELDS){const details=node('details');details.append(node('summary','',title));const form=this._makeForm(fields.map(([key,label,domain])=>this._selector(key,label,domain)),values=>{this._updateDraftFields(values,fields.map(f=>f[0]));this._syncDraftForms();});details.append(form);dialog.append(details);this._mappingForms.push({form,keys:fields.map(f=>f[0])});}
    this._draftError=node('div','profile-error');this._draftError.setAttribute('role','alert');dialog.append(this._draftError);
    const footer=node('div','profile-footer');footer.slot='footer';const cancel=node('button','','Abbrechen');const apply=node('button','','Profil übernehmen');cancel.type=apply.type='button';cancel.addEventListener('click',()=>this._closeProfile());apply.addEventListener('click',()=>this._saveProfile());footer.append(cancel,apply);dialog.append(footer);this.append(dialog);this._syncDraftForms();dialog.open=true;
  }
  _updateDraftFields(values,keys){const defaults=defaultProfileEntities(this._draft.entity_prefix);for(const key of keys)if(key in values){const id=values[key];if(!id || id===defaults[key])delete this._draft.entities[key];else this._draft.entities[key]=id;}}
  _syncDraftForms(){
    const p=this._draft;const entities={...defaultProfileEntities(p.entity_prefix),...p.entities};
    this._basicForm.data={title:p.title || '',entity_prefix:p.entity_prefix || '',printer_entity:entities.current_print_state};
    this._mediaForm.data={camera:entities.camera,thumbnail:entities.thumbnail,show_camera:p.show_camera ?? this._config.show_camera ?? true,show_thumbnail:p.show_thumbnail ?? this._config.show_thumbnail ?? true,hours_to_show:p.hours_to_show ?? this._config.hours_to_show ?? 2};
    for(const {form,keys}of this._mappingForms)form.data=Object.fromEntries(keys.map(key=>[key,entities[key]]));
  }
  _saveProfile(){
    const p=this._draft;
    if(JSON.stringify(this._config)!==this._draftBase){this._draftError.textContent='Die Card-Konfiguration wurde inzwischen geändert. Dialog schließen und erneut öffnen.';return;}
    if(!String(p.title || '').trim() || !/^[a-z0-9_]+$/.test(p.entity_prefix || '')){this._draftError.textContent='Bitte Profilname und ein gültiges Entitätspräfix angeben oder die Druckstatus-Entität auswählen.';return;}
    for(const [key,id]of Object.entries(p.entities)){const domains=key==='camera'||key==='thumbnail'?['camera']:key==='cancel'?['button']:['bed_target','extruder_target'].includes(key)?['number','sensor']:['sensor'];if(!/^[a-z_]+\.[a-z0-9_]+$/.test(id)||!domains.includes(id.split('.')[0])){this._draftError.textContent='Ungültige Zuordnung: '+key;return;}}
    if(p.hours_to_show!==undefined && (!Number.isFinite(Number(p.hours_to_show)) || Number(p.hours_to_show)<1 || Number(p.hours_to_show)>24)){this._draftError.textContent='Temperaturverlauf: 1 bis 24 Stunden angeben.';return;}
    const profiles=structuredClone(this._profiles());const saved={...p,title:p.title.trim()};if(this._editingIndex<0){if(profiles.length>=20)return;profiles.push(saved);this._selectedProfile=profiles.length-1;}else profiles[this._editingIndex]=saved;
    this._config={...this._config,profiles};this._closeProfile();this._render();this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:structuredClone(this._config)},bubbles:true,composed:true}));
  }
  _closeProfile(){const dialog=this._dialog;if(!dialog)return;this._dialog=null;dialog.open=false;dialog.remove();this._draft=null;this._mappingForms=[];}
}
if(!customElements.get('moonraker-display-card'))customElements.define('moonraker-display-card',MoonrakerDisplayCard);
if(!customElements.get('moonraker-display-card-editor'))customElements.define('moonraker-display-card-editor',MoonrakerDisplayEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==='moonraker-display-card'))window.customCards.push({type:'moonraker-display-card',name:'3D Printer Card',description:'Funktioniert nur mit Klipper und Moonraker. Erfordert die installierte Moonraker-Integration (HACS / Marketplace). Druckstatus, Zeiten, Temperaturen, Graphen und Kamera.',preview:true});
