/* SOS PY — app. Intermediario: registra, clasifica y deriva al organismo.
   No responde pedidos, no despacha rescates y no reemplaza al 911. */
(function(){
'use strict';
const C=self.CONFIG, D=self.SOS;
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];

/* Todo texto externo (feed de avisos, registros guardados, lo que escribe la gente)
   pasa por esc() antes de entrar en innerHTML. */
const esc=v=>String(v==null?'':v).replace(/[&<>"'`=\/]/g,c=>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;','=':'&#61;','/':'&#47;'}[c]));

/* ---------- íconos SVG de trazo, 24x24, 1.6 ---------- */
const WAVES='M3 17c1.5 0 1.5-1.2 3-1.2s1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2M3 20.5c1.5 0 1.5-1.2 3-1.2s1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2';
const IC={
  phone:'M5 4h3.5l1.8 4.4-2.3 1.4a11 11 0 0 0 6.2 6.2l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z',
  map:'M9 4L3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4zM9 4v13.5M15 6.5V20',
  bell:'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16zM10 20.5a2 2 0 0 0 4 0',
  lifebuoy:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6',
  book:'M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z',
  chevron:'M9 6l6 6-6 6', back:'M15 6l-6 6 6 6',
  location:'M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11zM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z',
  satellite:'M9 9l6 6M6 6l3-3 3 3-3 3zM15 15l3-3 3 3-3 3zM4 14a6 6 0 0 0 6 6M4 17.5A2.5 2.5 0 0 0 6.5 20',
  plus:'M12 5v14M5 12h14', minus:'M5 12h14', expand:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  water:'M3 9c1.5 0 1.5-1.5 3-1.5S7.5 9 9 9s1.5-1.5 3-1.5S13.5 9 15 9s1.5-1.5 3-1.5S19.5 9 21 9M3 14c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5M3 19c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5',
  rain:'M7 14.5a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 7a3.75 3.75 0 0 1 0 7.5H7zM8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5',
  wind:'M3 8h10.5A2.5 2.5 0 1 0 11 5.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h8',
  bolt:'M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z',
  'plug-off':'M9 3v4M15 3v4M7 7h10v4a5 5 0 0 1-10 0zM12 16v5M3 3l18 18',
  'house-water':'M4 11l8-6.5 8 6.5M6 9.5V14M18 9.5V14'+WAVES.replace(/^M/,'M'),
  'house-x':'M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5M10 12.5l4 4M14 12.5l-4 4',
  roof:'M3 13l9-7.5 9 7.5M6 11v9h12v-9M15 3.5l2.5-1.2M18.5 5.5l2.5-1',
  'bulb-off':'M9 18h6M10 21h4M8.2 14A6 6 0 0 1 12 3a6 6 0 0 1 4.2 10.3c-.8.8-1.2 1.7-1.2 2.7M3 3l18 18',
  'tap-off':'M3 8h8M7 8V5M5 5h4M11 8h3a4 4 0 0 1 4 4v2h-3v-2a1 1 0 0 0-1-1H3M16.5 17.5v.01M16.5 20.5v.01M3 3l18 18',
  'person-q':'M9 7.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 20a7 7 0 0 1 9.5-6.5M17.5 14.5a2 2 0 1 1 2.5 1.9V17.5M20 20.5v.01',
  'person-alert':'M9 7.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0M4 20a7 7 0 0 1 11-5.7M19 13.5v4M19 20.5v.01',
  tree:'M12 21v-6M12 15l-3-3M12 3a5 5 0 0 0-5 5 4 4 0 0 0 1 7h8a4 4 0 0 0 1-7 5 5 0 0 0-5-5zM3 21h18',
  island:'M12 13V6M12 6c-2-2-5-2-6.5 0M12 6c2-2 5-2 6.5 0M12 6c-1-2.5 0-4 2-4M6 13h12'+WAVES,
  dots:'M5 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0M11 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0M17 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0',
  check:'M5 12.5l4.5 4.5L19 7.5',
  'check-circle':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.5l3 3 5-6',
  'wifi-off':'M3 3l18 18M8.5 16a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 5-2.7M14.5 9.9A10 10 0 0 1 19 12.5M2 9a14.5 14.5 0 0 1 4-2.6M10.5 5.1A14.5 14.5 0 0 1 22 9M12 19.5v.01',
  shield:'M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z',
  'user-check':'M8 7.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0M3.5 20a8 8 0 0 1 11-7.4M15 18l2 2 4-4.5',
  'hand-heart':'M12 9c-1-1.8-4-1.8-4.5.6-.4 2 2.5 4 4.5 5.4 2-1.4 4.9-3.4 4.5-5.4-.5-2.4-3.5-2.4-4.5-.6zM3 17.5l3.5-1.5c1-.4 2-.4 3 0l3.5 1.5h3.5a1.5 1.5 0 0 1 0 3H9',
  alert:'M12 4L2.5 20h19L12 4zM12 10v4.5M12 17.5v.01',
  x:'M6 6l12 12M18 6L6 18',
  info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.5M12 7.5v.01',
  clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  hourglass:'M7 3h10M7 21h10M8 3c0 4 8 5 8 9s-8 5-8 9M16 3c0 4-8 5-8 9'
};
const icon=(n,cls)=>`<svg class="i${cls?' '+cls:''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]||''}"/></svg>`;

/* ---------- utilidades ---------- */
const DEP=Object.fromEntries(D.DEPS.map(d=>[d.key,d]));
const depName=k=>DEP[k]?DEP[k].n:'';
const lbl=(list,k)=>{ const f=list.find(x=>x[0]===k); return f?f[1]:''; };
const digits=s=>String(s||'').replace(/\D+/g,'');
const store={
  get(k,d){ try{ const v=localStorage.getItem('sospy.'+k); return v==null?d:JSON.parse(v); }catch(_){ return d; } },
  set(k,v){ try{ localStorage.setItem('sospy.'+k,JSON.stringify(v)); }catch(_){} }
};
function ago(ts){
  const t=Date.parse(ts); if(!t) return '';
  const m=Math.max(0,Math.round((Date.now()-t)/60000));
  if(m<1) return 'recién'; if(m<60) return `hace ${m} min`;
  const h=Math.round(m/60); if(h<24) return `hace ${h} h`;
  const d=Math.round(h/24); return `hace ${d} ${d===1?'día':'días'}`;
}
function caseId(){
  const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r=new Uint8Array(5);
  (self.crypto||{}).getRandomValues ? crypto.getRandomValues(r) : r.forEach((_,i)=>r[i]=Math.random()*256);
  return 'PY-'+[...r].map(b=>A[b%A.length]).join('');
}
function normTel(raw){   // 0981 123 456 -> 595981123456 (payload) y 0981123456 (pantalla)
  let d=digits(raw);
  if(d.startsWith('00595')) d=d.slice(2);
  if(d.startsWith('595')) return {tel:d, local:'0'+d.slice(3)};
  if(d.startsWith('0')) return {tel:'595'+d.slice(1), local:d};
  if(d.length===9&&d[0]==='9') return {tel:'595'+d, local:'0'+d};
  return {tel:d, local:d};
}
const fmtLocal=t=>{ const d=digits(t); return d.length===10?`${d.slice(0,4)} ${d.slice(4,7)} ${d.slice(7)}`:d; };

/* ---------- estado ---------- */
const S={ tab:'', alerts:[], alertsAt:null, alertsSrc:'', map:null, view:'home', step:1, F:null, last:null };

/* ============================================================
   AVISOS
   ============================================================ */
function demoAlerts(){
  const now=Date.now(), at=m=>new Date(now-m*60000).toISOString();
  return [
    {region:'asuncion',hazard:'inundacion',level:'rojo',desde:at(190),texto:'Desborde del río en zonas bajas. Bañados con agua dentro de las viviendas.'},
    {region:'asuncion',hazard:'corte',level:'naranja',desde:at(75),texto:'Cortes de energía en barrios ribereños.'},
    {region:'central',hazard:'inundacion',level:'rojo',desde:at(240),texto:'Arroyos desbordados y calles anegadas.'},
    {region:'central',hazard:'corte',level:'amarillo',desde:at(50),texto:'Interrupciones de energía por caída de árboles.'},
    {region:'presidente-hayes',hazard:'inundacion',level:'naranja',desde:at(420),texto:'Comunidades aisladas por crecida.'},
    {region:'cordillera',hazard:'lluvia',level:'naranja',desde:at(130),texto:'Lluvias intensas acumuladas en las últimas 24 horas.'},
    {region:'alto-paraguay',hazard:'inundacion',level:'amarillo',desde:at(600),texto:'Caminos cortados por agua.'},
    {region:'boqueron',hazard:'viento',level:'amarillo',desde:at(95),texto:'Ráfagas fuertes en la tarde.'},
    {region:'amambay',hazard:'tormenta',level:'naranja',desde:at(35),texto:'Tormentas con caída de granizo.'}
  ];
}
function normAlert(a){
  if(!a||typeof a!=='object') return null;
  const level=String(a.level||'').toLowerCase();
  if(!D.LEVELS[level]) return null;
  const key=D.slug(a.region);
  return { key:DEP[key]?key:null, region:DEP[key]?DEP[key].n:String(a.region||''),
    hazard:String(a.hazard||'').toLowerCase(), level, desde:a.desde||null, texto:String(a.texto||'') };
}
const hz=a=>D.HAZARDS[a.hazard]||{t:a.hazard||'Aviso',ic:'alert'};
function byRegion(){
  const out={};
  for(const a of S.alerts){ if(!a.key) continue;
    const r=out[a.key]||(out[a.key]={level:a.level,count:0,hazards:[],items:[]});
    r.count++; r.items.push(a);
    if(D.LEVELS[a.level].z>D.LEVELS[r.level].z) r.level=a.level;
    const t=hz(a).t; if(!r.hazards.includes(t)) r.hazards.push(t); }
  return out;
}
const sortAlerts=l=>l.slice().sort((a,b)=>D.LEVELS[b.level].z-D.LEVELS[a.level].z||(Date.parse(b.desde)||0)-(Date.parse(a.desde)||0));

async function loadAlerts(){
  let list=null, src='';
  if(C.alertsEndpoint){
    try{ const r=await fetch(C.alertsEndpoint,{cache:'no-store'}); if(!r.ok) throw 0;
      const j=await r.json(); list=(Array.isArray(j)?j:[]); src='live';
      store.set('alerts',{at:new Date().toISOString(),list});
    }catch(_){ const c=store.get('alerts',null); if(c){ list=c.list; S.alertsAt=c.at; src='cache'; } }
    if(src==='live') S.alertsAt=new Date().toISOString();
  }else if(C.demoMode){ list=demoAlerts(); src='demo'; S.alertsAt=new Date().toISOString(); }
  S.alertsSrc=src||'none';
  S.alerts=sortAlerts((list||[]).map(normAlert).filter(Boolean));
  $('#demo').hidden=src!=='demo';
  renderBadge(); notifyNew();
  if(S.map) S.map.setAlerts(byRegion());
  if(S.tab==='mapa') renderRegions();
  if(S.tab==='alertas') renderAlertas();
}

/* ============================================================
   PESTAÑAS
   ============================================================ */
const TABS=[['mapa','Mapa','map'],['alertas','Alertas','bell'],['ayuda','Ayuda','lifebuoy'],['guia','Guía','book']];
function initTabs(){
  TABS.forEach(([k,t,ic])=>{ const a=$(`#tabs [data-t="${k}"]`); a.innerHTML=icon(ic)+`<span>${t}</span>`; });
  window.addEventListener('hashchange',route);
  route();
}
function route(){
  const h=(location.hash||'#mapa').slice(1), k=TABS.some(t=>t[0]===h)?h:'mapa';
  S.tab=k;
  $$('section.tab').forEach(s=>s.classList.toggle('on',s.id==='t-'+k));
  $$('#tabs a').forEach(a=>{ const on=a.dataset.t===k; a.classList.toggle('on',on); on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'); });
  if(k==='mapa') renderMapa();
  if(k==='alertas') renderAlertas();
  if(k==='ayuda') renderAyuda();
  if(k==='guia') renderGuia();
  window.scrollTo(0,0);
}
function go(tab){ if(location.hash==='#'+tab) route(); else location.hash=tab; }
function renderBadge(){
  const a=$('#tabs [data-t="alertas"]'); let b=$('.tabbadge',a);
  const n=S.alerts.length;
  if(!n){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement('span'); b.className='tabbadge'; a.appendChild(b); }
  b.textContent=n>99?'99+':n; a.setAttribute('aria-label',`Alertas, ${n} vigentes`);
}

/* ============================================================
   MAPA
   ============================================================ */
function renderMapa(){
  const el=$('#t-mapa');
  if(!el.dataset.ready){
    el.innerHTML=
      `<div class="head"><div class="eyebrow">Emergencia climática · Paraguay</div><h1>Mapa de avisos</h1>`+
      `<p class="small">Avisos agrupados por departamento. Nunca mostramos ubicaciones de personas ni de casas.</p></div>`+
      `<div id="map" role="application" aria-label="Mapa de avisos por departamento"></div>`+
      `<div class="legend-lv">${Object.values(D.LEVELS).map(l=>`<span><i class="dot" style="background:${l.c}"></i>${l.t}</span>`).join('')}</div>`+
      `<div class="head" style="padding-top:26px;padding-bottom:10px"><h2>Regiones con aviso</h2></div>`+
      `<div class="card list" id="reglist"></div>`+
      `<button class="lnk" id="quietBtn" style="padding:0 4px"></button>`+
      `<div class="card list quiet" id="quiet" hidden></div>`+
      `<div class="card note">${icon('info')}<span>SOS PY recibe pedidos, los ordena y los deriva al organismo responsable. No responde pedidos, no envía rescates y no reemplaza al 911. La respuesta te llega por SMS del organismo.</span></div>`;
    el.dataset.ready='1';
    S.map=SOSMap($('#map'),{ icon, esc, onRegion:openRegion });
    S.map.setAlerts(byRegion());
    $('#quietBtn').onclick=()=>{ const q=$('#quiet'); q.hidden=!q.hidden; renderRegions(); };
  }else if(S.map) S.map.relayout();
  renderRegions();
}
function renderRegions(){
  const rl=$('#reglist'); if(!rl) return;
  const R=byRegion();
  const keys=Object.keys(R).sort((a,b)=>D.LEVELS[R[b].level].z-D.LEVELS[R[a].level].z||depName(a).localeCompare(depName(b)));
  rl.innerHTML=keys.length? keys.map(k=>{ const r=R[k], L=D.LEVELS[r.level];
      return `<button class="li" data-k="${esc(k)}"><i class="dot" style="background:${L.c}"></i>`+
        `<span class="tx"><span class="nm">${esc(depName(k))}</span><span class="sb">${esc(r.hazards.join(' · '))}</span></span>`+
        `<span class="lv">${esc(L.t)}</span>${icon('chevron','chev')}</button>`; }).join('')
    : `<div class="empty">${S.alertsSrc==='none'?'Todavía no hay una fuente de avisos conectada.':'No hay avisos vigentes en este momento.'}</div>`;
  const quiet=D.DEPS.filter(d=>!R[d.key]);
  const qb=$('#quietBtn'), q=$('#quiet');
  qb.hidden=!quiet.length;
  qb.innerHTML=(q.hidden?`Ver las ${quiet.length} regiones sin aviso`:'Ocultar regiones sin aviso')+icon('chevron');
  q.innerHTML=quiet.map(d=>`<div class="li"><i class="dot" style="background:#d1d1d6"></i><span class="tx"><span class="nm">${esc(d.n)}</span></span><span class="lv muted">Sin aviso</span></div>`).join('');
  $$('.li[data-k]',rl).forEach(b=>b.onclick=()=>openRegion(b.dataset.k));
}
function openRegion(k){
  const r=byRegion()[k]; if(!r) return;
  const sh=$('#sheet'), L=D.LEVELS[r.level];
  sh.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-label="Avisos en ${esc(depName(k))}">`+
    `<div class="grab"></div><button class="x" aria-label="Cerrar">${icon('x')}</button>`+
    `<div class="eyebrow">Nivel ${esc(L.t.toLowerCase())} · ${r.count} ${r.count===1?'aviso':'avisos'}</div>`+
    `<h2 style="margin:2px 0 8px">${esc(depName(k))}</h2>`+
    sortAlerts(r.items).map(alertRow).join('')+
    `<button class="btn" id="askHere" style="margin-top:8px">${icon('lifebuoy')}Pedir ayuda en esta zona</button></div>`;
  sh.hidden=false; document.body.style.overflow='hidden';
  const close=()=>{ sh.hidden=true; sh.innerHTML=''; document.body.style.overflow=''; };
  $('.x',sh).onclick=close; sh.onclick=e=>{ if(e.target===sh) close(); };
  $('#askHere',sh).onclick=()=>{ close(); startPedido({dep:k}); go('ayuda'); };
}

/* ============================================================
   ALERTAS
   ============================================================ */
function alertRow(a){
  const h=hz(a), L=D.LEVELS[a.level];
  return `<div class="al"><span class="hz" style="background:${L.c}22;color:${L.c==='#f5c400'?'#9a7b00':L.c}">${icon(h.ic)}</span>`+
    `<div class="bd"><div class="tt"><b>${esc(h.t)}</b><span class="pill" style="background:${L.c}26;color:${L.c==='#f5c400'?'#7a6100':L.c}">${esc(L.t)}</span></div>`+
    `<div class="rg">${esc(a.region)}</div>`+(a.texto?`<div class="tx">${esc(a.texto)}</div>`:'')+
    (a.desde?`<div class="ag">${esc(ago(a.desde))}</div>`:'')+`</div></div>`;
}
function renderAlertas(){
  const el=$('#t-alertas'), dep=store.get('dep','');
  const upd=S.alertsAt?(S.alertsSrc==='cache'?`Sin conexión. Última actualización ${ago(S.alertsAt)}.`:`Actualizado ${ago(S.alertsAt)}.`):'';
  el.innerHTML=
    `<div class="head"><div class="eyebrow">Avisos vigentes</div><h1>Alertas</h1>`+
    `<p class="small">${esc(upd)} Ordenadas por gravedad.</p></div>`+
    (S.alerts.length? `<div class="card list">${S.alerts.map(alertRow).join('').replace(/<div class="al">/g,'<div class="al" style="border-top:.5px solid var(--hair)">')}</div>`
      : `<div class="card empty">${S.alertsSrc==='none'?'Todavía no hay una fuente de avisos conectada.':'No hay avisos vigentes.'}</div>`)+
    `<div class="card" id="subcard"><h3>Recibí avisos de tu zona</h3>`+
    `<p class="small">Te avisamos cuando haya un aviso nuevo en tu departamento.</p>`+
    `<label class="f"><span>Departamento</span>${depSelect('subdep',dep,false)}</label>`+
    `<button class="btn" id="subBtn" style="margin-top:14px">${icon('bell')}Activar alertas</button>`+
    `<p class="small" id="subMsg" style="margin-top:10px"></p></div>`;
  const msg=$('#subMsg');
  if(dep&&'Notification' in window&&Notification.permission==='granted') msg.textContent=`Alertas activas para ${depName(dep)}.`;
  $('#subBtn').onclick=async()=>{
    const d=$('#subdep').value;
    if(!d){ msg.textContent='Elegí un departamento.'; return; }
    store.set('dep',d);
    if(!('Notification' in window)){ msg.textContent='Este navegador no permite notificaciones. Guardamos tu departamento: revisá esta pestaña.'; return; }
    const p=await Notification.requestPermission();
    if(p!=='granted'){ msg.textContent='No diste permiso para notificaciones. Podés activarlo en los ajustes del navegador.'; return; }
    let txt=`Alertas activas para ${depName(d)}.`;
    if(C.vapidKey&&'serviceWorker' in navigator){
      try{ const reg=await navigator.serviceWorker.ready;
        const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(C.vapidKey)});
        store.set('push',sub.toJSON());
        if(C.subscribeEndpoint) fetch(C.subscribeEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dep:d,subscription:sub})}).catch(()=>{});
      }catch(_){ txt+=' Las notificaciones push no se pudieron registrar; vas a ver los avisos al abrir la app.'; }
    }
    msg.textContent=txt;
  };
}
function b64u(s){ const p='='.repeat((4-s.length%4)%4), b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));
  return Uint8Array.from(b,c=>c.charCodeAt(0)); }
async function notifyNew(){
  const dep=store.get('dep',''); if(!dep||S.alertsSrc!=='live') return;
  if(!('Notification' in window)||Notification.permission!=='granted'||!('serviceWorker' in navigator)) return;
  const seen=store.get('seen',[]), fresh=S.alerts.filter(a=>a.key===dep&&!seen.includes(a.key+a.hazard+a.desde));
  if(!fresh.length) return;
  store.set('seen',seen.concat(fresh.map(a=>a.key+a.hazard+a.desde)).slice(-200));
  try{ const reg=await navigator.serviceWorker.ready;
    fresh.slice(0,3).forEach(a=>reg.showNotification(`${hz(a).t} · ${D.LEVELS[a.level].t}`,{body:`${a.region}. ${a.texto}`,tag:a.key+a.hazard,icon:'icons/icon-192.png'})); }catch(_){}
}

/* ============================================================
   CAMPOS
   ============================================================ */
function depSelect(id,val,req){
  const opt=d=>`<option value="${d.key}"${d.key===val?' selected':''}>${esc(d.n)}</option>`;
  const dec=D.DECREE.map(k=>DEP[k]), rest=D.DEPS.filter(d=>!D.DECREE.includes(d.key)).sort((a,b)=>a.n.localeCompare(b.n));
  return `<select id="${id}"${req?' required':''}><option value="">Elegí el departamento</option>`+
    `<optgroup label="Bajo decreto de emergencia">${dec.map(opt).join('')}</optgroup>`+
    `<optgroup label="Otros departamentos">${rest.map(opt).join('')}</optgroup></select>`;
}
function citySelect(dep,val){
  const l=D.CITIES[dep]||[];
  return `<select id="ciu"${dep?'':' disabled'}><option value="">${dep?(dep==='asuncion'?'Elegí el barrio':'Elegí la ciudad'):'Primero elegí el departamento'}</option>`+
    l.map(c=>`<option${c===val?' selected':''}>${esc(c)}</option>`).join('')+`</select>`;
}
function chips(name,list,sel,multi,cls){
  const on=v=>multi?(sel||[]).includes(v):sel===v;
  return `<div class="chips" data-chips="${name}" data-multi="${multi?1:0}" role="group">`+
    list.map(([v,t])=>`<button type="button" class="chip${on(v)?' on':''}${cls?' '+cls:''}" data-v="${esc(v)}" aria-pressed="${on(v)}">${esc(t)}</button>`).join('')+`</div>`;
}
function bindChips(root,F,onChange){
  $$('[data-chips]',root).forEach(g=>{
    const name=g.dataset.chips, multi=g.dataset.multi==='1';
    g.onclick=e=>{ const b=e.target.closest('.chip'); if(!b) return; const v=b.dataset.v;
      if(multi){ const a=F[name]||(F[name]=[]); const i=a.indexOf(v); i>=0?a.splice(i,1):a.push(v); b.classList.toggle('on',i<0); b.setAttribute('aria-pressed',i<0); }
      else{ F[name]=F[name]===v?'':v; $$('.chip',g).forEach(c=>{ const o=c.dataset.v===F[name]; c.classList.toggle('on',o); c.setAttribute('aria-pressed',o); }); }
      g.closest('.fld')&&g.closest('.fld').classList.remove('bad');
      onChange&&onChange(name); };
  });
}
const fld=(id,label,inner,err,opt)=>`<div class="fld" id="w-${id}"><label class="f"><span>${label}${opt?' <span class="opt">(opcional)</span>':''}</span>${inner}</label><div class="err">${err||''}</div></div>`;
const cfld=(id,label,inner,err,opt)=>`<div class="fld" id="w-${id}"><div class="flabel">${label}${opt?' <span class="opt">(opcional)</span>':''}</div>${inner}<div class="err">${err||''}</div></div>`;
function bad(id,cond){ const w=$('#w-'+id); if(w) w.classList.toggle('bad',!!cond); return !!cond; }
function focusBad(){ const w=$('.fld.bad'); if(w){ w.scrollIntoView({block:'center',behavior:'smooth'}); const i=$('input,select',w); if(i) setTimeout(()=>i.focus({preventScroll:true}),250); } }

/* ============================================================
   AYUDA
   ============================================================ */
const blankF=()=>{ const p=store.get('me',{});
  return { dep:'',ciu:'',ref:'',coords:null,gps:'idle',acc:null,
    nombre:p.nombre||'',ci:'',tel:p.telLocal||'',ppl:1,vuln:[],donde:'',
    sit:'',agua:'',desde:'',dnombre:'',dedad:'',dvisto:'',needs:[],recursos:[] }; };
function startPedido(pre){ S.F=Object.assign(blankF(),pre||{}); S.view='pedido'; S.step=1; }

function renderAyuda(){
  const el=$('#t-ayuda');
  if(!S.F) S.F=blankF();
  if(S.view==='pedido') return renderPedido(el);
  if(S.view==='bien') return renderBien(el);
  if(S.view==='ayudar') return renderAyudar(el);
  if(S.view==='confirm') return renderConfirm(el);
  const hist=store.get('hist',[]);
  el.innerHTML=
    `<div class="head"><div class="eyebrow">Pedí ayuda · Jerure pytyvõ</div><h1>Ayuda</h1>`+
    `<p class="lead" style="margin-top:8px">Elegí qué necesitás. SOS PY registra tu pedido, lo clasifica y lo deriva al organismo responsable. <b>La respuesta te llega por SMS del organismo, no de esta app.</b></p></div>`+
    `<button class="card act" data-go="pedido"><span class="ic" style="background:var(--red)">${icon('lifebuoy')}</span><span class="tx"><b>Pedir ayuda</b><span>Inundación, casa dañada, sin luz o sin agua, persona desaparecida.</span></span>${icon('chevron','chev')}</button>`+
    `<button class="card act" data-go="bien"><span class="ic" style="background:var(--green)">${icon('user-check')}</span><span class="tx"><b>Estoy bien</b><span>Avisá que estás a salvo para que tu familia te encuentre.</span></span>${icon('chevron','chev')}</button>`+
    `<button class="card act" data-go="ayudar"><span class="ic" style="background:var(--blue)">${icon('hand-heart')}</span><span class="tx"><b>Quiero ayudar</b><span>Ofrecé un recurso concreto: bote, vehículo, alojamiento, generador.</span></span>${icon('chevron','chev')}</button>`+
    `<div class="card note">${icon('phone')}<span>Si alguien corre peligro de vida ahora, no esperes: <a href="tel:${esc(C.emergencyTel)}"><b>llamá al ${esc(C.emergencyTel)}</b></a>.</span></div>`+
    (hist.length?`<div class="head" style="padding-top:20px;padding-bottom:10px"><h2>Tus registros en este teléfono</h2></div><div class="card list">`+
      hist.slice(0,10).map(h=>`<div class="li"><span class="tx"><span class="nm">${esc(h.id)}</span><span class="sb">${esc(h.label)} · ${esc(ago(h.ts))}</span></span>`+
        `<span class="lv" style="color:${h.sent?'#1b7a34':'#8a4b00'}">${h.sent?'Entregado':(C.endpoint?'En fila':'Guardado')}</span></div>`).join('')+`</div>`:'');
  $$('[data-go]',el).forEach(b=>b.onclick=()=>{ const v=b.dataset.go;
    if(v==='pedido') startPedido(); else { S.F=blankF(); S.view=v; } renderAyuda(); window.scrollTo(0,0); });
}
function backBar(title,sub){
  return `<div class="head" style="padding-bottom:8px"><button class="lnk" data-back style="margin-left:-6px">${icon('back')}Volver</button>`+
    `<div class="eyebrow" style="margin-top:4px">${sub}</div><h1>${title}</h1></div>`;
}
function bindBack(el,fn){ $$('[data-back]',el).forEach(b=>b.onclick=fn); }

/* ---------- pedido: 3 pasos ---------- */
function renderPedido(el){
  const F=S.F, st=S.step;
  const steps=`<div class="steps" aria-label="Paso ${st} de 3">${[1,2,3].map(i=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div>`;
  const titles=['Ubicación','Identificación','Situación'];
  let body='';
  if(st===1){
    body=`<div class="card">`+
      `<div class="gps ${F.gps==='ok'?'ok':F.gps==='no'?'no':''}" id="gps">${icon('location')}<span class="tx">${gpsText(F)}</span>`+
      (F.gps==='no'||F.gps==='idle'?`<button class="lnk" id="gpsRetry">Intentar</button>`:'')+`</div>`+
      fld('dep','Departamento',depSelect('dep',F.dep,true),'Elegí el departamento.')+
      fld('ciu',F.dep==='asuncion'?'Barrio':'Ciudad o barrio',citySelect(F.dep,F.ciu),'Elegí la ciudad o el barrio.')+
      fld('ref','Referencia',`<input type="text" id="ref" maxlength="140" autocomplete="off" placeholder="Ej.: frente a la capilla, casa de rejas verdes" value="${esc(F.ref)}">`,'',true)+
      `</div>`;
  }else if(st===2){
    body=`<div class="card">`+
      fld('nombre','Nombre y apellido',`<input type="text" id="nombre" autocomplete="name" autocapitalize="words" value="${esc(F.nombre)}">`,'Escribí tu nombre y apellido.')+
      fld('ci','Cédula',`<input type="text" id="ci" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="9" value="${esc(F.ci)}">`,'Poné tu número de cédula, sólo números.')+
      fld('tel','WhatsApp',`<input type="tel" id="tel" inputmode="tel" autocomplete="tel" placeholder="0981 123 456" value="${esc(F.tel)}">`,'Poné un número de WhatsApp válido.')+
      `<p class="small" style="margin-top:8px">La cédula sólo la recibe el organismo, para verificar damnificados. Nunca te vamos a pedir datos bancarios.</p>`+
      `<div class="flabel">¿Cuántas personas son?</div><div class="stepper"><button type="button" id="pm" aria-label="Una persona menos">${icon('minus')}</button><output id="ppl">${F.ppl}</output><button type="button" id="pp" aria-label="Una persona más">${icon('plus')}</button></div>`+
      cfld('vuln','¿Quiénes están con vos?',chips('vuln',D.VULN,F.vuln,true),'',true)+
      cfld('donde','¿Dónde están ahora?',chips('donde',D.DONDE,F.donde,false),'')+
      `</div>`;
  }else{
    body=`<p class="small" style="padding:0 4px 10px">Elegí una. Te mostramos a qué organismo va tu pedido.</p>`+
      `<div class="fld" id="w-sit"><div class="sits">${D.SITS.map(s=>{ const sec=D.SECTORS[s.s];
        return `<button type="button" class="sit${s.p===1?' p1':''}${F.sit===s.k?' on':''}" data-s="${s.k}" aria-pressed="${F.sit===s.k}">`+
          (s.p===1?`<span class="tag">PRIORIDAD MÁXIMA</span>`:'')+icon(s.ic)+`<b>${esc(s.t)}</b><span class="gn">${esc(s.gn)}</span>`+
          `<span class="to">Va a ${esc(sec.ab)}</span></button>`; }).join('')}</div><div class="err">Elegí la situación.</div></div>`+
      `<div class="card cond" style="margin-top:14px">`+
      (['inundada','aislado'].includes(F.sit)?cfld('agua','¿Hasta dónde llegó el agua?',chips('agua',D.AGUA,F.agua,false),'Marcá hasta dónde llegó el agua.'):'')+
      (['sinluz','sinagua'].includes(F.sit)?cfld('desde','¿Desde cuándo?',chips('desde',D.DESDE,F.desde,false),'',true):'')+
      (F.sit==='desaparecido'?
        fld('dnombre','Nombre de la persona',`<input type="text" id="dnombre" autocapitalize="words" value="${esc(F.dnombre)}">`,'Escribí el nombre de la persona.')+
        cfld('dedad','Edad aproximada',chips('dedad',D.EDAD,F.dedad,false),'',true)+
        cfld('dvisto','¿Cuándo la vieron por última vez?',chips('dvisto',D.VISTO,F.dvisto,false),'',true):'')+
      cfld('needs','¿Qué necesitás ahora?',chips('needs',D.NEEDS,F.needs,true),'Marcá al menos una necesidad.')+
      `</div>`;
  }
  el.innerHTML=backBar(titles[st-1],`Pedir ayuda · Paso ${st} de 3`)+steps+body+
    `<div class="row-btns">${st>1?`<button class="btn sec" id="prev">Atrás</button>`:''}`+
    `<button class="btn" id="next">${st<3?'Siguiente':'Enviar pedido'}</button></div>`+
    (st===3?`<p class="small" style="padding:12px 4px 0">SOS PY no responde pedidos: los ordena y los entrega al organismo. La respuesta te llega por SMS del organismo.</p>`:'');

  bindBack(el,()=>{ if(st>1){ S.step--; } else { S.view='home'; } renderAyuda(); window.scrollTo(0,0); });
  const prev=$('#prev'); if(prev) prev.onclick=()=>{ S.step--; renderAyuda(); window.scrollTo(0,0); };
  bindChips(el,F);

  if(st===1){
    $('#dep').onchange=e=>{ F.dep=e.target.value; F.ciu=''; $('#w-ciu').outerHTML=fld('ciu',F.dep==='asuncion'?'Barrio':'Ciudad o barrio',citySelect(F.dep,''),'Elegí la ciudad o el barrio.'); bindCity(); bad('dep',false); };
    const bindCity=()=>{ $('#ciu').onchange=e=>{ F.ciu=e.target.value; bad('ciu',false); }; };
    bindCity();
    $('#ref').oninput=e=>F.ref=e.target.value;
    const r=$('#gpsRetry'); if(r) r.onclick=()=>locate(true);
    if(F.gps==='idle') locate(false);
  }
  if(st===2){
    $('#nombre').oninput=e=>{ F.nombre=e.target.value; bad('nombre',false); };
    $('#ci').oninput=e=>{ e.target.value=digits(e.target.value); F.ci=e.target.value; bad('ci',false); };
    $('#tel').oninput=e=>{ F.tel=e.target.value; bad('tel',false); };
    const out=$('#ppl');
    $('#pm').onclick=()=>{ F.ppl=Math.max(1,F.ppl-1); out.textContent=F.ppl; };
    $('#pp').onclick=()=>{ F.ppl=Math.min(50,F.ppl+1); out.textContent=F.ppl; };
  }
  if(st===3){
    $$('.sit',el).forEach(b=>b.onclick=()=>{ const k=b.dataset.s; if(F.sit!==k){ F.sit=k; F.agua=''; F.desde=''; }
      const y=window.scrollY; renderAyuda(); window.scrollTo(0,y); });
    const dn=$('#dnombre'); if(dn) dn.oninput=e=>{ F.dnombre=e.target.value; bad('dnombre',false); };
  }
  $('#next').onclick=()=>{
    let err=false;
    if(st===1){ err=bad('dep',!F.dep)|bad('ciu',!F.ciu); }
    if(st===2){ err=bad('nombre',F.nombre.trim().length<4)|bad('ci',digits(F.ci).length<5)|bad('tel',digits(F.tel).length<9); }
    if(st===3){ err=bad('sit',!F.sit)|bad('needs',!F.needs.length)
      |bad('agua',['inundada','aislado'].includes(F.sit)&&!F.agua)
      |bad('dnombre',F.sit==='desaparecido'&&F.dnombre.trim().length<2); }
    if(err){ focusBad(); return; }
    if(st<3){ S.step++; renderAyuda(); window.scrollTo(0,0); return; }
    submitPedido();
  };
}
function gpsText(F){
  if(F.gps==='busy') return 'Buscando tu ubicación…';
  if(F.gps==='ok') return `<b>Ubicación obtenida</b> · precisión ${F.acc} m<br><span class="small">Sólo la recibe el organismo. Nunca se publica.</span>`;
  if(F.gps==='no') return 'No pudimos obtener tu ubicación. Elegí departamento y ciudad abajo.';
  return 'Usar mi ubicación (GPS)';
}
function locate(manual){
  const F=S.F;
  if(!('geolocation' in navigator)){ F.gps='no'; return refreshGps(); }
  F.gps='busy'; refreshGps();
  navigator.geolocation.getCurrentPosition(p=>{
    F.coords={lat:+p.coords.latitude.toFixed(6),lon:+p.coords.longitude.toFixed(6),acc:Math.round(p.coords.accuracy)};
    F.acc=F.coords.acc; F.gps='ok';
    if(!F.dep){ const k=depAt(F.coords.lon,F.coords.lat); if(k){ F.dep=k; if(S.view==='pedido'&&S.step===1){ renderAyuda(); return; } } }
    refreshGps();
  },()=>{ F.gps='no'; refreshGps(); },{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}
function refreshGps(){
  const g=$('#gps'); if(!g||S.view!=='pedido'||S.step!==1) return;
  const F=S.F;
  g.className='gps '+(F.gps==='ok'?'ok':F.gps==='no'?'no':'');
  g.innerHTML=icon('location')+`<span class="tx">${gpsText(F)}</span>`+(F.gps==='no'||F.gps==='idle'?`<button class="lnk" id="gpsRetry">Intentar</button>`:'');
  const r=$('#gpsRetry'); if(r) r.onclick=()=>locate(true);
}
function depAt(lon,lat){
  const pip=(r)=>{ let o=false; for(let i=0,j=r.length-1;i<r.length;j=i++){ const a=r[i],b=r[j];
    if(((a[1]>lat)!==(b[1]>lat))&&(lon<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])) o=!o; } return o; };
  for(const d of self.GEO.deps){ const polys=d.g.type==='Polygon'?[d.g.coordinates]:d.g.coordinates;
    for(const p of polys) if(pip(p[0])) return D.slug(d.n); }
  return null;
}
function priority(F,sit){
  let prio=sit.p;
  if(F.vuln.length&&prio>2) prio=2;
  if(['cintura','pecho'].includes(F.agua)) prio=Math.min(prio,1);
  if(F.donde==='techo') prio=1;
  return prio;
}
function submitPedido(){
  const F=S.F, sit=D.SITS.find(s=>s.k===F.sit), sec=D.SECTORS[sit.s], t=normTel(F.tel);
  const p={ id:caseId(), type:'pedido', ts:new Date().toISOString(),
    sit:sit.k, sitLabel:sit.t, prio:priority(F,sit), sector:sit.s, sectorNombre:sec.n,
    needs:F.needs.slice(), agua:F.agua||null, desde:F.desde||null,
    desaparecido:F.sit==='desaparecido'?{nombre:F.dnombre.trim(),edad:F.dedad||null,visto:F.dvisto||null}:null,
    dep:depName(F.dep), ciu:F.ciu, ref:F.ref.trim(), coords:F.coords,
    nombre:F.nombre.trim(), ci:digits(F.ci), tel:t.tel, telLocal:t.local,
    ppl:F.ppl, vuln:F.vuln.slice(), donde:F.donde||null, smsStatus:'pendiente', sent:false };
  finish(p,sit.t);
}

/* ---------- Estoy bien ---------- */
const DONDE_BIEN=D.DONDE.filter(d=>d[0]!=='techo');
function renderBien(el){
  const F=S.F;
  el.innerHTML=backBar('Estoy bien','Aviso de que estás a salvo')+
    `<p class="small" style="padding:0 4px 12px">Tu familia puede encontrarte con tu nombre o tu número. No publicamos dónde estás.</p>`+
    `<div class="card">`+
    fld('nombre','Nombre y apellido',`<input type="text" id="nombre" autocomplete="name" autocapitalize="words" value="${esc(F.nombre)}">`,'Escribí tu nombre y apellido.')+
    fld('tel','WhatsApp',`<input type="tel" id="tel" inputmode="tel" autocomplete="tel" placeholder="0981 123 456" value="${esc(F.tel)}">`,'Poné un número de WhatsApp válido.')+
    cfld('donde','¿Dónde estás ahora?',chips('donde',DONDE_BIEN,F.donde,false),'Elegí dónde estás.')+
    fld('dep','Departamento',depSelect('dep',F.dep,false),'',true)+
    `</div><button class="btn" id="send" style="margin-top:6px;background:var(--green)">${icon('check')}Avisar que estoy bien</button>`;
  bindBack(el,()=>{ S.view='home'; renderAyuda(); });
  bindChips(el,F);
  $('#nombre').oninput=e=>{ F.nombre=e.target.value; bad('nombre',false); };
  $('#tel').oninput=e=>{ F.tel=e.target.value; bad('tel',false); };
  $('#dep').onchange=e=>F.dep=e.target.value;
  $('#send').onclick=()=>{
    if(bad('nombre',F.nombre.trim().length<4)|bad('tel',digits(F.tel).length<9)|bad('donde',!F.donde)){ focusBad(); return; }
    const t=normTel(F.tel);
    finish({ id:caseId(), type:'estoy_bien', ts:new Date().toISOString(), nombre:F.nombre.trim(),
      tel:t.tel, telLocal:t.local, donde:F.donde, dep:F.dep?depName(F.dep):null, sent:false },'Estoy bien');
  };
}

/* ---------- Quiero ayudar ---------- */
function renderAyudar(el){
  const F=S.F;
  el.innerHTML=backBar('Quiero ayudar','Recurso declarado')+
    `<p class="small" style="padding:0 4px 12px">Marcá lo que tenés de verdad. El organismo te contacta cuando haga falta en tu zona.</p>`+
    `<div class="card">`+
    cfld('recursos','¿Qué podés ofrecer?',chips('recursos',D.RECURSOS,F.recursos,true),'Marcá al menos un recurso.')+
    fld('dep','Departamento donde podés ayudar',depSelect('dep',F.dep,true),'Elegí el departamento.')+
    fld('tel','WhatsApp',`<input type="tel" id="tel" inputmode="tel" autocomplete="tel" placeholder="0981 123 456" value="${esc(F.tel)}">`,'Poné un número de WhatsApp válido.')+
    `</div><button class="btn" id="send" style="margin-top:6px">${icon('hand-heart')}Registrar mi ayuda</button>`;
  bindBack(el,()=>{ S.view='home'; renderAyuda(); });
  bindChips(el,F);
  $('#tel').oninput=e=>{ F.tel=e.target.value; bad('tel',false); };
  $('#dep').onchange=e=>{ F.dep=e.target.value; bad('dep',false); };
  $('#send').onclick=()=>{
    if(bad('recursos',!F.recursos.length)|bad('dep',!F.dep)|bad('tel',digits(F.tel).length<9)){ focusBad(); return; }
    const t=normTel(F.tel);
    finish({ id:caseId(), type:'voluntario', ts:new Date().toISOString(), recursos:F.recursos.slice(),
      dep:depName(F.dep), tel:t.tel, telLocal:t.local, sent:false },'Quiero ayudar');
  };
}

/* ---------- registro, fila y confirmación ---------- */
async function finish(p,label){
  const btn=$('#next')||$('#send'); if(btn){ btn.disabled=true; btn.textContent='Guardando…'; }
  if(p.nombre) store.set('me',{nombre:p.nombre,telLocal:p.telLocal});
  else store.set('me',Object.assign(store.get('me',{}),{telLocal:p.telLocal}));
  const hist=store.get('hist',[]); hist.unshift({id:p.id,type:p.type,ts:p.ts,label,sent:false}); store.set('hist',hist.slice(0,30));
  await qPut(p);                        // siempre se graba local primero
  const state=await flush(p.id);
  S.last={p,state}; S.view='confirm'; renderAyuda(); window.scrollTo(0,0);
}
function renderConfirm(el){
  const {p,state}=S.last;
  const stateHtml=state==='sent'
    ? `<div class="state ok">${icon('check-circle')}Entregado. Ya está en la lista del organismo.</div>`
    : state==='queued'
    ? `<div class="state q">${icon('hourglass')}<span>Sin conexión. Quedó en la fila de este teléfono y se envía solo cuando vuelva la señal. No borres la app.</span></div>`
    : `<div class="state q">${icon('info')}<span>Modo de prueba: quedó guardado sólo en este teléfono. Todavía no hay un organismo conectado a la app.</span></div>`;
  let main='';
  if(p.type==='pedido'){
    const sec=D.SECTORS[p.sector];
    main=`<div class="eyebrow">Pedido registrado</div><div class="code">${esc(p.id)}</div>`+
      `<p class="small">Guardá este código. Te lo van a pedir.</p>`+
      `<div class="deriv"><div class="eyebrow">Derivado a ${esc(sec.ab)}</div><b>${esc(sec.n)}</b>`+
      `<span class="small" style="color:var(--ink)">Vas a recibir un SMS de ${esc(sec.ab)} al ${esc(fmtLocal(p.telLocal))}. SOS PY no responde pedidos: sólo los ordena y los entrega al organismo.</span></div>`+
      stateHtml+
      (p.prio===1?`<a class="btn red big" href="tel:${esc(C.emergencyTel)}" style="margin-top:16px">${icon('phone')}Llamá al ${esc(C.emergencyTel)} ahora</a>`+
        `<p class="small" style="margin-top:8px;text-align:center">Tu pedido es de prioridad máxima. No esperes el SMS.</p>`
        : (sec.tel&&sec.tel!==C.emergencyTel?`<a class="lnk" href="tel:${esc(sec.tel)}" style="margin-top:8px">${icon('phone')}Línea de ${esc(sec.ab)}: ${esc(sec.tel)}</a>`:''))+
      `<div class="sum">`+
        row('Situación',p.sitLabel)+row('Prioridad','P'+p.prio)+row('Lugar',[p.ciu,p.dep].filter(Boolean).join(', '))+
        row('Personas',String(p.ppl))+
        (p.vuln.length?row('Con vos',p.vuln.map(v=>lbl(D.VULN,v)).join(', ')):'')+
        (p.agua?row('Agua',lbl(D.AGUA,p.agua)):'')+
        (p.desaparecido?row('Persona',p.desaparecido.nombre):'')+
        row('Necesitás',p.needs.map(v=>lbl(D.NEEDS,v)).join(', '))+
        row('Ubicación GPS',p.coords?'Enviada sólo al organismo':'No disponible')+
      `</div>`;
  }else if(p.type==='estoy_bien'){
    main=`<div class="eyebrow">Registrado · ${esc(p.id)}</div><h1 style="margin:4px 0 10px">Avisamos que estás bien</h1>`+stateHtml+
      `<div class="sum">${row('Nombre',p.nombre)}${row('WhatsApp',fmtLocal(p.telLocal))}${row('Dónde',lbl(D.DONDE,p.donde))}${p.dep?row('Departamento',p.dep):''}</div>`;
  }else{
    main=`<div class="eyebrow">Registrado · ${esc(p.id)}</div><h1 style="margin:4px 0 10px">Gracias por ofrecer ayuda</h1>`+stateHtml+
      `<p class="small" style="margin-top:12px">El organismo te contacta por WhatsApp si hace falta tu recurso en ${esc(p.dep)}.</p>`+
      `<div class="sum">${row('Recursos',p.recursos.map(v=>lbl(D.RECURSOS,v)).join(', '))}${row('WhatsApp',fmtLocal(p.telLocal))}</div>`;
  }
  el.innerHTML=`<div class="head" style="padding-bottom:6px"></div><div class="card" style="padding:22px 18px">${main}</div>`+
    `<button class="btn sec" id="home">Volver al inicio</button>`;
  $('#home').onclick=()=>{ S.view='home'; S.F=null; renderAyuda(); window.scrollTo(0,0); };
}
const row=(k,v)=>`<div><span>${esc(k)}</span><span>${esc(v||'—')}</span></div>`;

/* ---------- IndexedDB: fila local ---------- */
let _db=null;
function idb(){
  if(_db) return _db;
  _db=new Promise((res,rej)=>{ if(!('indexedDB' in self)) return rej(new Error('sin IndexedDB'));
    const r=indexedDB.open('sospy',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('queue',{keyPath:'id'});
    r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
  return _db;
}
function tx(mode,fn){ return idb().then(db=>new Promise((res,rej)=>{ const t=db.transaction('queue',mode), s=t.objectStore('queue');
  const out=fn(s); t.oncomplete=()=>res(out&&out.result!==undefined?out.result:undefined); t.onerror=()=>rej(t.error); })); }
async function qPut(p){ try{ await tx('readwrite',s=>s.put(p)); }catch(_){ const q=store.get('q',[]); q.push(p); store.set('q',q); } }
async function qAll(){ let a=[]; try{ a=await tx('readonly',s=>s.getAll()); }catch(_){} return (a||[]).concat(store.get('q',[])); }
async function qDel(id){ try{ await tx('readwrite',s=>s.delete(id)); }catch(_){} store.set('q',store.get('q',[]).filter(x=>x.id!==id)); }

let flushing=null;
async function flush(id){
  if(!C.endpoint) return 'local';
  if(!navigator.onLine){ bgSync(); return 'queued'; }
  if(!flushing) flushing=(async()=>{
    const sent=[];
    for(const p of await qAll()){
      try{ const r=await fetch(C.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)});
        if(r.ok){ await qDel(p.id); sent.push(p.id); } else if(r.status>=500) break; }
      catch(_){ break; }
    }
    markSent(sent); return sent;
  })().finally(()=>{ flushing=null; });
  const sent=await flushing;
  if(id&&!sent.includes(id)){ bgSync(); return 'queued'; }
  return 'sent';
}
function markSent(ids){
  if(!ids||!ids.length) return;
  store.set('hist',store.get('hist',[]).map(h=>ids.includes(h.id)?Object.assign(h,{sent:true}):h));
  if(S.last&&ids.includes(S.last.p.id)){ S.last.state='sent'; if(S.tab==='ayuda'&&S.view==='confirm') renderAyuda(); }
  else if(S.tab==='ayuda'&&S.view==='home') renderAyuda();
}
async function bgSync(){ try{ const r=await navigator.serviceWorker.ready; if(r.sync) await r.sync.register('sospy-sync'); }catch(_){} }

/* ============================================================
   GUÍA
   ============================================================ */
function renderGuia(){
  const el=$('#t-guia'), done=store.get('kit',[]);
  el.innerHTML=`<div class="head"><div class="eyebrow">Preparación</div><h1>Guía</h1>`+
    `<p class="small">Lo que de verdad salva vidas antes, durante y después.</p></div>`+
    D.GUIDE.map(g=>`<div class="card gd"><div class="hd">${icon(g.ic)}<h3 style="margin:0">${esc(g.t)}</h3></div><ul>${g.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')+
    `<div class="card" id="kitcard"><h3>Kit de emergencia</h3><div class="small" id="kitn"></div><div class="prog"><i id="kitp"></i></div>`+
    `<div class="kit">${D.KIT.map((k,i)=>`<label><input type="checkbox" data-i="${i}"${done.includes(i)?' checked':''}><span>${esc(k)}</span></label>`).join('')}</div></div>`;
  const upd=()=>{ const d=store.get('kit',[]); $('#kitn').textContent=`${d.length} de ${D.KIT.length} listos`;
    $('#kitp').style.width=(d.length/D.KIT.length*100)+'%'; };
  $$('.kit input',el).forEach(c=>c.onchange=()=>{ const i=+c.dataset.i; let d=store.get('kit',[]);
    d=c.checked?[...new Set(d.concat(i))]:d.filter(x=>x!==i); store.set('kit',d); upd(); });
  upd();
}

/* ============================================================
   ARRANQUE
   ============================================================ */
function net(){ $('#offline').hidden=navigator.onLine; }
$('#demoic').innerHTML=icon('alert'); $('#offic').innerHTML=icon('wifi-off');
window.addEventListener('online',()=>{ net(); flush(); loadAlerts(); });
window.addEventListener('offline',net);
net();
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  navigator.serviceWorker.addEventListener('message',e=>{ if(e.data&&e.data.type==='synced') markSent(e.data.ids); });
}
initTabs();
loadAlerts();
setInterval(loadAlerts,5*60e3);
if(navigator.onLine) setTimeout(()=>flush(),1500);
})();
