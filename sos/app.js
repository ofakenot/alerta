/* Rescate Paraguay — app. Intermediario: registra, clasifica y deriva al organismo.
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
  download:'M12 4v11M7 10.5l5 5 5-5M5 20h14',
  search:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20',
  hourglass:'M7 3h10M7 21h10M8 3c0 4 8 5 8 9s-8 5-8 9M16 3c0 4-8 5-8 9',
  user:'M8 7.5a4 4 0 1 0 8 0 4 4 0 0 0-8 0M4 20.5a8 8 0 0 1 16 0',
  share:'M12 15V3.5M8 7l4-4 4 4M7 10.5H5.5v10h13v-10H17',
  'plus-square':'M5 3.5h14a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5zM12 8v8M8 12h8',
  phone2:'M5 4h3.5l1.8 4.4-2.3 1.4a11 11 0 0 0 6.2 6.2l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z',
  chat:'M4 19.5l1.2-3.6A8 8 0 1 1 8.4 19zM9 12h.01M12 12h.01M15 12h.01',
  logout:'M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14M10 16l4-4-4-4M14 12H4'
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
function normTel(raw,cc){   // 0981 123 456 -> 595981123456 (payload) y 0981123456 (pantalla)
  let d=digits(raw);
  if(cc&&cc!=='595'){ d=d.replace(/^0+/,''); if(!d.startsWith(cc)) d=cc+d; return {tel:d, local:'+'+d}; }
  if(cc==='') return {tel:d.replace(/^00/,''), local:'+'+d.replace(/^00/,'')};
  if(d.startsWith('00595')) d=d.slice(2);
  if(d.startsWith('595')) return {tel:d, local:'0'+d.slice(3)};
  if(d.startsWith('0')) return {tel:'595'+d.slice(1), local:d};
  if(d.length===9&&d[0]==='9') return {tel:'595'+d, local:'0'+d};
  return {tel:d, local:d};
}
const fmtLocal=t=>{ if(String(t).startsWith('+')) return t; const d=digits(t); return d.length===10?`${d.slice(0,4)} ${d.slice(4,7)} ${d.slice(7)}`:d; };

/* ---------- estado ---------- */
const S={ bip:null, poll:null, tab:'', alerts:[], alertsAt:null, alertsSrc:'', map:null, view:'home', flow:'', qi:0, dir:1, F:null, last:null };

/* ============================================================
   AVISOS
   ============================================================ */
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
  }
  S.alertsSrc=src||'none';
  S.alerts=sortAlerts((list||[]).map(normAlert).filter(Boolean));
  renderBadge(); notifyNew();
  if(S.map) S.map.setAlerts(byRegion());
  if(S.tab==='mapa'){ renderRegions(); const t=$('#mtag'); if(t) t.innerHTML=demoTag(); }
}

/* ============================================================
   PESTAÑAS — Liquid Glass Tab Bar
   ============================================================ */
const FI={  // íconos rellenos de la tab bar (mismo estilo del componente)
  ayuda:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5ZM10.75 7h2.5v3.75H17v2.5h-3.75V17h-2.5v-3.75H7v-2.5h3.75V7Z"/></svg>',
  mapa:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.5 3.6 3.7 5.5A1.1 1.1 0 0 0 3 6.5v13.1c0 .78.79 1.31 1.51 1.02L8.5 19V3.6Zm1.5-.1v15.5l4 1.9V5.4l-4-1.9Zm5.5 1.9v15.5l4.79-1.9A1.1 1.1 0 0 0 21 18V4.9c0-.78-.79-1.31-1.51-1.02L15.5 5.4Z"/></svg>',
  alertas:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5A6.5 6.5 0 0 0 5.5 9v4.1L3.9 16a1 1 0 0 0 .87 1.5h14.46A1 1 0 0 0 20.1 16l-1.6-2.9V9A6.5 6.5 0 0 0 12 2.5ZM9.2 19a2.9 2.9 0 0 0 5.6 0H9.2Z"/></svg>',
  e911:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.2 3h3.6c.5 0 .9.3 1.1.8l1.6 4c.2.5 0 1.1-.4 1.4l-2 1.3a11.4 11.4 0 0 0 5.4 5.4l1.3-2c.3-.4.9-.6 1.4-.4l4 1.6c.5.2.8.6.8 1.1v3.6c0 1-.8 1.8-1.8 1.8C10.6 21.6 2.4 13.4 2.4 4.8 2.4 3.8 3.2 3 4.2 3h1Z"/></svg>',
  guia:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.5 5.2c0-.9.7-1.6 1.6-1.6 2.6 0 4.7.6 6.15 1.8v14.9c-1.5-1-3.5-1.5-6.15-1.5-.9 0-1.6-.7-1.6-1.6V5.2Zm9.25.2c1.45-1.2 3.55-1.8 6.15-1.8.9 0 1.6.7 1.6 1.6v12c0 .9-.7 1.6-1.6 1.6-2.65 0-4.65.5-6.15 1.5V5.4Z"/></svg>'
};
const TABS=[['ayuda','Ayuda'],['mapa','Mapa'],['911','911'],['alertas','Alertas'],['guia','Guía']];
let TB=null;
function initTabs(){
  TB=LiquidGlassTabBar($('#tabs'),{ items:TABS.map(([id,label])=>({id,label,icon:FI[id==='911'?'e911':id]})),
    value:currentTab(), onChange:id=>{ if(location.hash!=='#'+id) location.hash=id; } });
  window.addEventListener('hashchange',route);
  route();
}
const currentTab=()=>{ const h=(location.hash||'').slice(1); return TABS.some(t=>t[0]===h)?h:'ayuda'; };
function route(){
  const k=currentTab(); S.tab=k; if(TB) TB.set(k);
  $$('section.tab').forEach(s=>s.classList.toggle('on',s.id==='t-'+k));
  if(k==='mapa') renderMapa();
  if(k==='alertas') renderAlertas();
  if(k==='ayuda') renderAyuda();
  if(k==='guia') renderGuia();
  if(k==='911') render911();
  if(k!=='ayuda'||S.view!=='cuenta') stopPoll();
  window.scrollTo(0,0);
}
function go(tab){ if(location.hash==='#'+tab) route(); else location.hash=tab; }
function renderBadge(){ if(TB) TB.badge('alertas',S.alerts.length); }
const demoTag=()=>S.alertsSrc==='demo'?'<span class="tag">Datos de ejemplo</span>':'';
/* ============================================================
   MAPA
   ============================================================ */
function renderMapa(){
  const el=$('#t-mapa');
  if(!el.dataset.ready){
    el.innerHTML=
      `<div class="head"><h1>Mapa</h1><span id="mtag"></span></div>`+
      `<div id="map" role="application" aria-label="Mapa de avisos por departamento"></div>`+
      `<h2 class="sub">Regiones con aviso</h2>`+
      `<div class="card list" id="reglist"></div>`+
      `<button class="lnk" id="quietBtn" style="padding:0 4px"></button>`+
      `<div class="card list quiet" id="quiet" hidden></div>`;
    el.dataset.ready='1';
    S.map=SOSMap($('#map'),{ icon, esc, onRegion:openRegion });
    S.map.setAlerts(byRegion());
    $('#quietBtn').onclick=()=>{ const q=$('#quiet'); q.hidden=!q.hidden; renderRegions(); };
  }else if(S.map) S.map.relayout();
  $('#mtag').innerHTML=demoTag();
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
  const el=$('#t-alertas');
  const on='Notification' in window&&Notification.permission==='granted'&&store.get('alertsOn',false);
  el.innerHTML=
    `<div class="card done" style="margin-top:12px">`+
      `<div class="okc" style="background:rgba(0,122,255,.12);color:var(--blue)">${icon('bell')}</div>`+
      `<h1 style="font-size:28px;margin-bottom:8px">Alertas del tiempo</h1>`+
      `<p class="small" style="margin-bottom:20px">Te avisamos cuando la Dirección de Meteorología emita un aviso de lluvia fuerte, tormenta, viento o inundación en cualquier región del Paraguay.</p>`+
      `<button class="btn" id="subBtn"${on?' disabled':''}>${on?icon('check')+'Alertas activadas':'Activar alertas'}</button>`+
      `<p class="small" id="subMsg" style="margin-top:12px">${on?'Vas a recibir los próximos avisos en este teléfono.':''}</p>`+
    `</div>`;
  const msg=$('#subMsg');
  if(isIOS()&&!standalone()){
    msg.innerHTML=`En iPhone, las alertas funcionan con la app instalada. <button class="tl" id="ioshow">Instalar la app</button>`;
    $('#ioshow').onclick=installApp;
  }
  $('#subBtn').onclick=async()=>{
    if(!('Notification' in window)){ msg.textContent='Este navegador no permite notificaciones. Probá desde Chrome o instalando la app.'; return; }
    const p=await Notification.requestPermission();
    if(p!=='granted'){ msg.textContent='No diste permiso. Podés activarlo en los ajustes del navegador.'; return; }
    store.set('alertsOn',true);
    // los avisos ya vigentes no se notifican: sólo los nuevos
    store.set('seen',S.alerts.map(alertId));
    if('serviceWorker' in navigator){
      try{ const reg=await navigator.serviceWorker.ready;
        if(reg.periodicSync) await reg.periodicSync.register('rescatepy-alerts',{minInterval:15*60e3}).catch(()=>{});
        if(C.vapidKey&&reg.pushManager){ const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(C.vapidKey)});
          if(API.on()) API.call('push_subscribe',{sub:sub.toJSON()}).catch(()=>{}); }
        reg.active&&reg.active.postMessage({type:'seen',ids:S.alerts.map(alertId)});
      }catch(_){}
    }
    renderAlertas();
  };
}
const alertId=a=>a.id||(a.key+a.hazard+a.desde);
function b64u(s){ const p='='.repeat((4-s.length%4)%4), b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));
  return Uint8Array.from(b,c=>c.charCodeAt(0)); }
async function notifyNew(){
  if(!store.get('alertsOn',false)||S.alertsSrc!=='live') return;
  if(!('Notification' in window)||Notification.permission!=='granted'||!('serviceWorker' in navigator)) return;
  const seen=store.get('seen',[]), fresh=S.alerts.filter(a=>!seen.includes(alertId(a)));
  if(!fresh.length) return;
  store.set('seen',seen.concat(fresh.map(alertId)).slice(-300));
  try{ const reg=await navigator.serviceWorker.ready, a=fresh[0];
    reg.active&&reg.active.postMessage({type:'seen',ids:fresh.map(alertId)});
    const regs=[...new Set(fresh.map(x=>x.region))];
    reg.showNotification(`${hz(a).t} · ${regs.length>2?regs.length+' departamentos':regs.join(' y ')}`,
      {body:a.texto,tag:'dmh-'+(a.desde||''),icon:'icons/icon-192.png',badge:'icons/icon-192.png'}); }catch(_){}
}

/* ============================================================
   AYUDA — estilo typebot: una pregunta por pantalla
   ============================================================ */
const blankF=()=>{ const p=store.get('me',{});
  return { dep:'',ciu:'',ref:'',coords:null,gps:'',nombre:p.nombre||'',ci:'',tel:p.telIn||'',cc:p.cc!=null?p.cc:'595',
    nac:p.nac||'',pais:p.pais||'',doctipo:p.doctipo||'',visible:'',ppl:1,vuln:[],donde:'',
    sits:[],agua:'',desde:'',dnombre:'',dedad:'',dvisto:'',needs:[],recursos:[] }; };
const has=(F,...k)=>k.some(x=>F.sits.includes(x));
function depOpts(){
  const dec=D.DECREE.map(k=>[k,DEP[k].n,'Bajo decreto de emergencia']);
  const rest=D.DEPS.filter(d=>!D.DECREE.includes(d.key)).sort((a,b)=>a.n.localeCompare(b.n)).map(d=>[d.key,d.n]);
  return dec.concat(rest);
}
function primarySit(F){
  let best=null; for(const s of D.SITS) if(F.sits.includes(s.k)&&(!best||s.p<best.p)) best=s; return best;
}
function priority(F){
  let prio=Math.min(...D.SITS.filter(s=>F.sits.includes(s.k)).map(s=>s.p));
  if(F.vuln.length&&prio>2) prio=2;
  if(['cintura','pecho'].includes(F.agua)) prio=Math.min(prio,1);
  if(F.donde==='techo') prio=1;
  return prio;
}
const nameOk=v=>v.trim().length>=4?'':'Escribí tu nombre y apellido.';
const telOk=(v,F)=>{ const n=digits(v).length, cc=F?F.cc:'595';
  if(cc==='595') return n>=9?'':'Poné un número válido, por ejemplo 0981 123 456.';
  if(cc==='') return n>=8?'':'Escribí el número completo con el código del país.';
  return n>=8?'':'Poné un número válido.'; };
const country=k=>D.COUNTRIES.find(c=>c.k===k)||D.COUNTRIES[0];
function docOpts(F){ return country(F.pais).docs.concat(D.FOREIGN_DOCS); }
const NUMERIC_DOCS=['ci','cpf','dni','ci_py','dni_pe','cc_co','ci_ve','ci_bo','ci_uy'];
function cpfOk(v){ const d=digits(v); if(d.length!==11||/^(\d)\1+$/.test(d)) return false;
  const dv=n=>{ let t=0; for(let i=0;i<n;i++) t+=+d[i]*(n+1-i); const r=(t*10)%11; return r===10?0:r; };
  return dv(9)===+d[9]&&dv(10)===+d[10]; }
function docCheck(v,F){ const t=F.doctipo||'ci', d=digits(v), a=String(v||'').replace(/[^0-9a-z]/gi,'');
  if(t==='ci') return d.length>=5&&d.length<=8?'':'Poné tu número de cédula, sólo números.';
  if(t==='ci_py') return d.length>=5&&d.length<=8?'':'Poné el número de tu cédula paraguaya.';
  if(t==='cpf') return cpfOk(d)?'':'El CPF no es válido. Son 11 números.';
  if(t==='dni') return d.length>=7&&d.length<=8?'':'El DNI tiene 7 u 8 números.';
  return a.length>=5&&a.length<=20?'':'Escribí el número del documento.'; }
const docName=F=>D.DOC_NAMES[F.doctipo||'ci']||'Documento';
const docQ=F=>F.doctipo==='ci'||!F.doctipo?'¿Cuál es tu cédula?':`Número de ${docName(F)}`;
const ID_STEPS=[
  {k:'nac',t:'single',q:'¿Cuál es tu nacionalidad?',opts:()=>[['PY','Paraguaya'],['EX','Extranjera']],
    on:(F,v)=>{ if(v==='PY'){ F.pais='PY'; F.doctipo='ci'; F.cc='595'; } else if(F.pais==='PY'){ F.pais=''; F.doctipo=''; } }},
  {k:'pais',t:'single',q:'¿De qué país?',opts:()=>D.COUNTRIES.filter(c=>c.k!=='PY').map(c=>[c.k,c.n]),when:F=>F.nac==='EX',
    on:(F,v)=>{ F.doctipo=''; F.ci=''; F.cc=country(v).cc; }},
  {k:'doctipo',t:'single',q:'¿Qué documento vas a usar?',opts:docOpts,when:F=>F.nac==='EX',on:(F)=>{ F.ci=''; }},
  {k:'ci',t:'doc',q:docQ,p:'Sólo lo recibe el organismo, para verificar damnificados. Nunca pedimos datos bancarios.',check:docCheck},
];

const FLOWS={
  pedido:[
    {k:'gps',t:'gps',q:'¿Dónde estás?',p:'Con tu ubicación el organismo te encuentra más rápido. Nunca se publica.'},
    {k:'dep',t:'single',q:'¿En qué departamento?',opts:depOpts},
    {k:'ciu',t:'single',q:F=>F.dep==='asuncion'?'¿En qué barrio?':'¿En qué ciudad?',opts:F=>(D.CITIES[F.dep]||[]).map(c=>[c,c])},
    {k:'ref',t:'text',q:'¿Alguna referencia para llegar?',p:'Por ejemplo: frente a la capilla, casa de rejas verdes.',optional:true},
    {k:'nombre',t:'text',q:'¿Cómo te llamás?',p:'Nombre y apellido.',ac:'name',check:nameOk},
    ...ID_STEPS,
    {k:'tel',t:'tel',q:'¿Cuál es tu WhatsApp?',p:'El organismo te responde por SMS a este número.',check:telOk},
    {k:'ppl',t:'stepper',q:'¿Cuántas personas son?',p:'Contando con vos.'},
    {k:'vuln',t:'multi',q:'¿Quiénes están con vos?',p:'Marcá todas las que correspondan.',opts:()=>D.VULN,optional:true,none:'Ninguna de estas'},
    {k:'donde',t:'single',q:'¿Dónde están ahora?',opts:()=>D.DONDE},
    {k:'sits',t:'grid',q:'¿Qué está pasando?',p:'Podés marcar más de una.'},
    {k:'agua',t:'single',q:'¿Hasta dónde llegó el agua?',opts:()=>D.AGUA,when:F=>has(F,'inundada','aislado')},
    {k:'desde',t:'single',q:'¿Desde cuándo?',opts:()=>D.DESDE,when:F=>has(F,'sinluz','sinagua')},
    {k:'dnombre',t:'text',q:'¿Cómo se llama la persona que falta?',when:F=>has(F,'desaparecido'),check:v=>v.trim().length>=2?'':'Escribí el nombre.'},
    {k:'dedad',t:'single',q:'¿Qué edad tiene, más o menos?',opts:()=>D.EDAD,when:F=>has(F,'desaparecido')},
    {k:'dvisto',t:'single',q:'¿Cuándo la vieron por última vez?',opts:()=>D.VISTO,when:F=>has(F,'desaparecido')},
    {k:'needs',t:'multi',q:'¿Qué necesitás ahora?',p:'Marcá todo lo que haga falta.',opts:()=>D.NEEDS},
    {k:'visible',t:'single',q:'¿Querés que voluntarios te contacten?',p:'Sólo ven tu nombre de pila, tu ciudad o barrio y lo que necesitás. Nunca tu ubicación ni tu documento.',
      opts:()=>[['si','Sí, que me contacten'],['no','No, sólo los organismos']]},
    {k:'review',t:'review',q:'Revisá tu pedido'}
  ],
  ayudar:[
    {k:'nombre',t:'text',q:'¿Cómo te llamás?',p:'Para ayudar tenés que registrarte una sola vez. La persona sabe quién la contacta.',ac:'name',check:nameOk},
    ...ID_STEPS,
    {k:'tel',t:'tel',q:'¿Cuál es tu WhatsApp?',p:'La persona y el organismo pueden verificar quién sos.',check:telOk},
    {k:'recursos',t:'multi',q:'¿Qué podés ofrecer?',p:'Marcá sólo lo que tenés de verdad.',opts:()=>D.RECURSOS,optional:true,none:'Sólo mi tiempo'},
    {k:'review',t:'review',q:'Revisá tu registro'}
  ]
};
const steps=()=>FLOWS[S.flow].filter(s=>!s.when||s.when(S.F));
function startFlow(flow,pre){ S.flow=flow; S.F=Object.assign(blankF(),pre||{}); S.qi=0; S.view='flow'; S.dir=1;
  if(pre&&pre.dep&&flow==='pedido') S.qi=2; }   // "Pedir ayuda en esta zona" ya trae el departamento
const startPedido=pre=>startFlow('pedido',pre);

function renderAyuda(){
  const el=$('#t-ayuda');
  if(S.view==='flow') return renderStep(el);
  if(S.view==='confirm') return renderConfirm(el);
  if(S.view==='buscar') return renderBuscar(el);
  if(S.view==='ayudar') return renderVoluntario(el);
  if(S.view==='cuenta') return renderCuenta(el);
  el.innerHTML=
    `<div class="hero"><h1>¿Qué necesitás?</h1>`+
    `<p class="small">Tu pedido llega al organismo responsable. La respuesta te llega por SMS.</p></div>`+
    sessionCard()+
    `<button class="card act" data-f="pedido"><span class="ic" style="background:var(--red)">${icon('lifebuoy')}</span><span class="tx"><b>Pedir ayuda</b><span>Inundación, casa dañada, sin luz o agua</span></span>${icon('chevron','chev')}</button>`+
    `<button class="card act" data-f="buscar"><span class="ic" style="background:#5856d6">${icon('search')}</span><span class="tx"><b>Localizar a un conocido</b><span>Ver si se registró y cómo está</span></span>${icon('chevron','chev')}</button>`+
    `<button class="card act" data-f="ayudar"><span class="ic" style="background:var(--blue)">${icon('hand-heart')}</span><span class="tx"><b>Quiero ayudar</b><span>Pedidos de ayuda por región</span></span>${icon('chevron','chev')}</button>`+
    installCard()+
    `<div class="sos">¿Peligro de vida ahora? <a href="#911">Llamá al ${esc(C.emergencyTel)}</a></div>`+footer();
  bindFooter(el); bindInstall(el);
  $$('[data-f]',el).forEach(b=>b.onclick=()=>{ const f=b.dataset.f;
    if(f==='buscar'){ S.F={q:''}; S.view='buscar'; }
    else if(f==='ayudar'){ S.view='ayudar'; }
    else if(f==='cuenta'){ S.view='cuenta'; }
    else startFlow(f);
    renderAyuda(); window.scrollTo(0,0); });
}

function next(){ const st=steps(); if(S.qi<st.length-1){ S.qi++; S.dir=1; renderAyuda(); window.scrollTo(0,0); } }
function back(){ if(S.qi>0){ S.qi--; S.dir=-1; renderAyuda(); window.scrollTo(0,0); } else { S.view=S.flow==='ayudar'?'ayudar':'home'; renderAyuda(); } }

function renderStep(el){
  const st=steps(); if(S.qi>=st.length) S.qi=st.length-1;
  const s=st[S.qi], F=S.F, q=typeof s.q==='function'?s.q(F):s.q;
  const pct=Math.round((S.qi+1)/st.length*100);
  let body='', foot='';
  const opt=(v,t,sub,on,multi,cls,ic)=>`<button type="button" class="opt${on?' on':''}${cls?' '+cls:''}" data-v="${esc(v)}" aria-pressed="${on}">`+
    (ic?`<span class="oi">${icon(ic)}</span>`:'')+`<span class="tx">${esc(t)}${sub?`<small>${esc(sub)}</small>`:''}</span>`+
    (multi?`<span class="ck">${icon('check')}</span>`:'')+`</button>`;

  if(s.t==='gps'){
    body=(F.gps==='ok'?`<div class="gpsok">${icon('check-circle')}Ubicación obtenida, precisión ${F.coords.acc} m</div>`:'')+
      `<div class="opts">`+opt('gps','Usar mi ubicación','Recomendado',false,false,'','location')+
      opt('manual','Elegir de la lista','',false,false,'','map')+`</div>`+
      `<div class="err" id="err">${F.gps==='no'?'No pudimos obtener tu ubicación. Elegí de la lista.':''}</div>`;
  }else if(s.t==='single'){
    const os=s.opts(F); let lastSub=null;
    body=`<div class="opts">`+os.map(o=>{ const sub=o[2]&&o[2]!==lastSub?o[2]:''; lastSub=o[2]||lastSub;
      return (sub?`<div class="eyebrow" style="padding:6px 4px 0">${esc(sub)}</div>`:'')+opt(o[0],o[1],'',F[s.k]===o[0],false); }).join('')+`</div>`;
    if(s.optional) foot=`<button class="btn ghost" id="skip">Prefiero no decir</button>`;
  }else if(s.t==='multi'){
    body=`<div class="opts">`+s.opts(F).map(o=>opt(o[0],o[1],'',F[s.k].includes(o[0]),true)).join('')+`</div>`;
    foot=`<button class="btn" id="go"></button>`;
  }else if(s.t==='grid'){
    body=`<div class="opts grid">`+D.SITS.map(x=>{ const on=F.sits.includes(x.k);
      return `<button type="button" class="opt${on?' on':''}${x.p===1?' p1':''}" data-v="${x.k}" aria-pressed="${on}">`+
        `<span class="ck">${icon('check')}</span><span class="oi">${icon(x.ic)}</span><b>${esc(x.t)}</b>`+
        `<span class="to">${x.p===1?'Prioridad máxima · ':''}${esc(D.SECTORS[x.s].ab)}</span></button>`; }).join('')+`</div>`;
    foot=`<div class="sos" id="sos911"${F.sits.some(k=>D.SITS.find(x=>x.k===k).p===1)?'':' hidden'}>¿Peligro de vida ahora? <a href="tel:${esc(C.emergencyTel)}">Llamá al ${esc(C.emergencyTel)}</a></div><button class="btn" id="go">Siguiente</button>`;
  }else if(s.t==='tel'){
    const ccs=D.COUNTRIES.filter(c=>c.cc).map(c=>`<option value="${c.cc}"${F.cc===c.cc?' selected':''}>${esc(c.n)} +${c.cc}</option>`).join('')+
      `<option value=""${F.cc===''?' selected':''}>Otro país (escribí el código)</option>`;
    body=`<div class="telrow"><select class="field cc" id="cc" aria-label="Código de país">${ccs}</select>`+
      `<input class="field" id="in" type="tel" inputmode="tel" autocomplete="tel" placeholder="${F.cc==='595'?'0981 123 456':F.cc===''?'+código y número':'Número'}" value="${esc(F[s.k])}"></div><div class="err" id="err"></div>`;
    foot=`<button class="btn" id="go">Siguiente</button>`;
  }else if(s.t==='text'||s.t==='doc'){
    const num=s.t==='doc'&&NUMERIC_DOCS.includes(F.doctipo||'ci');
    const attr=s.t==='doc'?(num?`inputmode="numeric" maxlength="${F.doctipo==='cpf'?14:9}"`:'autocapitalize="characters" maxlength="20" autocomplete="off"')
      :`autocapitalize="words" autocomplete="${s.ac||'off'}"`;
    body=`<input class="field" id="in" ${attr} value="${esc(F[s.k])}"><div class="err" id="err"></div>`;
    foot=`<button class="btn" id="go">${s.optional&&!F[s.k]?'Saltar':'Siguiente'}</button>`;
  }else if(s.t==='stepper'){
    body=`<div class="stepper"><button type="button" id="pm" aria-label="Una persona menos">${icon('minus')}</button><output id="ppl">${F.ppl}</output><button type="button" id="pp" aria-label="Una persona más">${icon('plus')}</button></div>`;
    foot=`<button class="btn" id="go">Siguiente</button>`;
  }else if(s.t==='review'){
    body=`<div class="card rv">${reviewRows(F)}</div>`+
      `<label class="agree"><input type="checkbox" id="agree"${F.agree?' checked':''}><span>Declaro que la información es verdadera y acepto los <button type="button" class="tl" data-terms>términos de uso y privacidad</button>.</span></label>`;
    foot=`<button class="btn" id="send">${S.flow==='pedido'?'Enviar pedido':'Registrarme como voluntario'}</button>`;
  }

  el.innerHTML=`<div class="bot"><div class="bot-top"><button class="back" aria-label="Volver">${icon('back')}</button>`+
    `<div class="prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div>`+
    `<div class="q${S.dir<0?' rev':''}"><div class="say"><img src="icons/logo.png" alt=""><div><h1>${esc(q)}</h1>${s.p?`<p class="small">${esc(s.p)}</p>`:''}</div></div>`+
    body+`<div class="bot-foot">${foot}</div></div></div>`;
  $('.back',el).onclick=back;

  const opts=$$('.opt',el);
  if(s.t==='gps'){
    opts[0].onclick=()=>locate(opts[0]);
    opts[1].onclick=()=>next();
  }else if(s.t==='single'){
    opts.forEach(b=>b.onclick=()=>{ const v=b.dataset.v;
      if(s.k==='dep'&&F.dep!==v) F.ciu='';
      F[s.k]=v; if(s.on) s.on(F,v); opts.forEach(o=>o.classList.toggle('on',o===b)); setTimeout(next,200); });
    const sk=$('#skip'); if(sk) sk.onclick=()=>{ F[s.k]=''; next(); };
  }else if(s.t==='multi'||s.t==='grid'){
    const go=$('#go');
    const upd=()=>{ const n=F[s.k].length;
      if(s.t==='multi'){ go.textContent=n?'Siguiente':(s.optional?s.none:'Marcá al menos una'); go.disabled=!n&&!s.optional; }
      else go.disabled=!n;
      const sos=$('#sos911'); if(sos) sos.hidden=!F.sits.some(k=>D.SITS.find(x=>x.k===k).p===1); };
    opts.forEach(b=>b.onclick=()=>{ const v=b.dataset.v, a=F[s.k], i=a.indexOf(v);
      i>=0?a.splice(i,1):a.push(v); b.classList.toggle('on',i<0); b.setAttribute('aria-pressed',i<0); upd(); });
    go.onclick=()=>{ if(s.k==='sits'){ if(!has(F,'inundada','aislado')) F.agua=''; if(!has(F,'sinluz','sinagua')) F.desde='';
      if(!has(F,'desaparecido')){ F.dnombre=''; F.dedad=''; F.dvisto=''; } } next(); };
    upd();
  }else if(s.t==='text'||s.t==='doc'||s.t==='tel'){
    const inp=$('#in'), go=$('#go'), err=$('#err'), cc=$('#cc');
    if(cc) cc.onchange=()=>{ F.cc=cc.value; inp.placeholder=F.cc==='595'?'0981 123 456':F.cc===''?'+código y número':'Número'; err.textContent=''; };
    inp.oninput=()=>{ if(s.t==='doc'&&NUMERIC_DOCS.includes(F.doctipo||'ci')) inp.value=F.doctipo==='cpf'?fmtCPF(inp.value):digits(inp.value);
      F[s.k]=inp.value; err.textContent='';
      if(s.optional) go.textContent=inp.value?'Siguiente':'Saltar'; };
    const submit=()=>{ const m=s.check?s.check(F[s.k],F):''; if(m){ err.textContent=m; inp.focus(); return; } next(); };
    go.onclick=submit; inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); submit(); } };
    setTimeout(()=>inp.focus({preventScroll:true}),320);
  }else if(s.t==='stepper'){
    const out=$('#ppl');
    $('#pm').onclick=()=>{ F.ppl=Math.max(1,F.ppl-1); out.textContent=F.ppl; };
    $('#pp').onclick=()=>{ F.ppl=Math.min(50,F.ppl+1); out.textContent=F.ppl; };
    $('#go').onclick=next;
  }else if(s.t==='review'){
    const send=$('#send'), ag=$('#agree');
    const upd=()=>{ F.agree=ag.checked; send.disabled=!ag.checked; }; ag.onchange=upd; upd();
    bindFooter(el);
    send.onclick=()=>{ if(!F.agree) return; ({pedido:submitPedido,ayudar:submitAyudar})[S.flow](); };
  }
}
function reviewRows(F){
  const r=[];
  if(S.flow==='pedido'){
    r.push(['Situación',D.SITS.filter(s=>F.sits.includes(s.k)).map(s=>s.t).join(', ')]);
    r.push(['Va a',D.SECTORS[primarySit(F).s].n]);
    r.push(['Lugar',[F.ciu,depName(F.dep)].filter(Boolean).join(', ')]);
    r.push(['Personas',String(F.ppl)]);
    if(F.agua) r.push(['Agua',lbl(D.AGUA,F.agua)]);
    if(F.dnombre) r.push(['Persona que falta',F.dnombre]);
    r.push(['Necesitás',F.needs.map(v=>lbl(D.NEEDS,v)).join(', ')]);
    r.push(['Voluntarios',F.visible==='si'?'Pueden contactarte':'Sólo organismos']);
    r.push(['Nombre',F.nombre]); r.push([docName(F),F.ci]); r.push(['WhatsApp',fmtLocal(normTel(F.tel,F.cc).local)]);
  }else{
    r.push(['Nombre',F.nombre]); r.push([docName(F),F.ci]); r.push(['WhatsApp',fmtLocal(normTel(F.tel,F.cc).local)]);
    r.push(['Ofrecés',F.recursos.length?F.recursos.map(v=>lbl(D.RECURSOS,v)).join(', '):'Mi tiempo']);
  }
  return r.map(([k,v])=>row(k,v)).join('');
}
function locate(btn){
  const F=S.F, err=$('#err');
  if(!('geolocation' in navigator)){ F.gps='no'; err.textContent='Tu teléfono no permite ubicación. Elegí de la lista.'; return; }
  btn.classList.add('on'); btn.querySelector('small').textContent='Buscando…';
  navigator.geolocation.getCurrentPosition(p=>{
    F.coords={lat:+p.coords.latitude.toFixed(6),lon:+p.coords.longitude.toFixed(6),acc:Math.round(p.coords.accuracy)};
    F.gps='ok'; const k=depAt(F.coords.lon,F.coords.lat); if(k&&k!==F.dep){ F.dep=k; F.ciu=''; }
    next();
  },()=>{ F.gps='no'; btn.classList.remove('on'); btn.querySelector('small').textContent='Recomendado';
    err.textContent='No pudimos obtener tu ubicación. Elegí de la lista.'; },
  {enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}
function depAt(lon,lat){
  const pip=(r)=>{ let o=false; for(let i=0,j=r.length-1;i<r.length;j=i++){ const a=r[i],b=r[j];
    if(((a[1]>lat)!==(b[1]>lat))&&(lon<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])) o=!o; } return o; };
  for(const d of self.GEO.deps){ const polys=d.g.type==='Polygon'?[d.g.coordinates]:d.g.coordinates;
    for(const p of polys) if(pip(p[0])) return D.slug(d.n); }
  return null;
}
function submitPedido(){
  const F=S.F, sit=primarySit(F), sec=D.SECTORS[sit.s], t=normTel(F.tel,F.cc), chosen=D.SITS.filter(s=>F.sits.includes(s.k));
  finish({ id:caseId(), type:'pedido', ts:new Date().toISOString(),
    sit:sit.k, sitLabel:sit.t, sits:chosen.map(s=>s.k), sitLabels:chosen.map(s=>s.t),
    prio:priority(F), sector:sit.s, sectorNombre:sec.n,
    needs:F.needs.slice(), agua:F.agua||null, desde:F.desde||null,
    desaparecido:has(F,'desaparecido')?{nombre:F.dnombre.trim(),edad:F.dedad||null,visto:F.dvisto||null}:null,
    dep:depName(F.dep), ciu:F.ciu, ref:F.ref.trim(), coords:F.coords,
    nombre:F.nombre.trim(), ...idPayload(F), tel:t.tel, telLocal:t.local,
    ppl:F.ppl, vuln:F.vuln.slice(), donde:F.donde||null, visibleVoluntarios:F.visible==='si'&&priority(F)>1,
    smsStatus:'pendiente', consentimiento:true, sent:false },chosen.map(s=>s.t).join(', '));
}
function idPayload(F){ const t=F.doctipo||'ci';
  return { nacionalidad:F.nac==='EX'?'extranjera':'paraguaya', pais:F.pais||'PY', docTipo:t,
    doc:NUMERIC_DOCS.includes(t)?digits(F.ci):String(F.ci).trim().toUpperCase(), ci:t==='ci'||t==='ci_py'?digits(F.ci):null }; }
async function submitAyudar(){ const F=S.F, t=normTel(F.tel,F.cc), btn=$('#send');
  const vol={ id:caseId().replace('PY-','VO-'), type:'voluntario', ts:new Date().toISOString(), nombre:F.nombre.trim(), ...idPayload(F),
    tel:t.tel, telLocal:t.local, recursos:F.recursos.slice(), consentimiento:true };
  saveMe(F,t);
  if(API.on()){ btn.disabled=true; btn.textContent='Registrando…';
    try{ const r=await API.call('register_volunteer',{p:vol}); vol.token=r&&r.token; }
    catch(_){ btn.disabled=false; btn.textContent='Registrarme como voluntario'; $('.err')||btn.insertAdjacentHTML('beforebegin','<div class="err">No pudimos registrarte. Probá de nuevo.</div>'); return; } }
  store.set('vol',vol); S.view='ayudar'; S.F=null; renderAyuda(); window.scrollTo(0,0);
  if(S.pendingContact){ const id=S.pendingContact; S.pendingContact=null; contactCase(id); } }
function saveMe(F,t){ store.set('me',{nombre:F.nombre.trim(),telIn:F.tel,cc:F.cc,telLocal:t.local,nac:F.nac,pais:F.pais,doctipo:F.doctipo}); }

/* ---------- registro, fila y confirmación ---------- */
async function finish(p,label){
  const btn=$('#send'); if(btn){ btn.disabled=true; btn.textContent='Enviando…'; }
  if(S.F) saveMe(S.F,{local:p.telLocal});
  if(p.type==='pedido') store.set('session',{id:p.id,tel:p.tel,token:null,label,ts:p.ts,sector:p.sector});
  renderAcct();
  const hist=store.get('hist',[]); hist.unshift({id:p.id,type:p.type,ts:p.ts,label,sent:false}); store.set('hist',hist.slice(0,30));
  await qPut(p);                        // siempre se graba local primero
  const state=await flush(p.id);
  S.last={p,state}; S.view='confirm'; renderAyuda(); window.scrollTo(0,0);
}
function renderConfirm(el){
  const {p,state}=S.last;
  const st=state==='sent'
    ? `<div class="state ok">${icon('check-circle')}<span>Entregado al organismo.</span></div>`
    : state==='queued'
    ? `<div class="state q">${icon('hourglass')}<span>Sin conexión. Quedó guardado y se envía solo cuando vuelva la señal.</span></div>`
    : `<div class="state q">${icon('info')}<span>Modo de prueba: quedó guardado sólo en este teléfono.</span></div>`;
  let main='';
  if(p.type==='pedido'){
    const sec=D.SECTORS[p.sector];
    main=`<div class="okc">${icon('check')}</div><div class="eyebrow">Tu código</div><div class="code">${esc(p.id)}</div>`+
      `<div class="deriv"><b>Derivado a ${esc(sec.ab)}</b>Vas a recibir un SMS de ${esc(sec.ab)} al ${esc(fmtLocal(p.telLocal))}. Rescate Paraguay no responde pedidos: sólo los ordena y los entrega al organismo.</div>`+
      st+(p.prio===1
        ?`<a class="btn red" href="tel:${esc(C.emergencyTel)}" style="margin-top:16px">${icon('phone')}Llamá al ${esc(C.emergencyTel)} ahora</a><p class="small" style="margin-top:8px">Prioridad máxima. No esperes el SMS.</p>`
        :(sec.tel&&sec.tel!==C.emergencyTel?`<a class="lnk" href="tel:${esc(sec.tel)}" style="margin-top:8px">${icon('phone')}Línea de ${esc(sec.ab)}: ${esc(sec.tel)}</a>`:''));
  }else{
    main=`<div class="okc">${icon('check')}</div><h1 style="font-size:28px;margin-bottom:6px">Gracias por ayudar</h1>`+
      `<p class="small" style="margin-bottom:16px">Código ${esc(p.id)}</p>`+st;
  }
  if(p.type==='pedido') main+=`<button class="btn ghost" id="seeCase" style="margin-top:12px">${icon('clock')}Ver cómo va mi pedido</button>`+
    `<p class="small" style="margin-top:8px">Ya quedaste conectado en este teléfono. Desde otro, entrás con tu WhatsApp y el código ${esc(p.id)}.</p>`;
  el.innerHTML=`<div class="card done" style="margin-top:12px">${main}</div>`+
    `<h2 class="sub">Contacto directo</h2>`+contactsHtml()+
    `<button class="btn ghost" id="home" style="margin-top:6px">Volver al inicio</button>`+footer();
  bindFooter(el);
  $('#home').onclick=()=>{ S.view='home'; S.F=null; renderAyuda(); window.scrollTo(0,0); };
  const sc=$('#seeCase'); if(sc) sc.onclick=()=>{ S.view='cuenta'; renderAyuda(); window.scrollTo(0,0); };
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
  if(!API.on()) return 'local';
  if(!navigator.onLine){ bgSync(); return 'queued'; }
  if(!flushing) flushing=(async()=>{
    const sent=[];
    for(const p of await qAll()){
      try{ const r=await API.call('submit_record',{p}); await qDel(p.id); sent.push(p.id);
        if(r&&r.token){ const ss=store.get('session',null); if(ss&&ss.id===p.id){ ss.token=r.token; store.set('session',ss); } } }
      catch(e){ if(!e.status||e.status>=500) break; }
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
  el.innerHTML=`<div class="head"><h1>Guía</h1></div>`+
    `<a class="card pdf" href="guia-rescate-paraguay.pdf" download>${icon('download')}<span class="tx"><b>Descargar la guía en PDF</b><span>Kit de emergencia, qué hacer y teléfonos. Para imprimir.</span></span></a>`+
    D.GUIDE.map((g,i)=>`<details class="card gd"${i===0?' open':''}><summary>`+
      (g.img?`<img src="${esc(g.img)}" alt="${esc(g.alt||'')}" loading="lazy" decoding="async">`:'')+
      `<span class="hd">${icon(g.ic)}<h3>${esc(g.t)}</h3>${icon('chevron','chev')}</span></summary>`+
      `<ul>${g.items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`+(g.credit?`<p class="credit">${esc(g.credit)}</p>`:'')+`</details>`).join('')+
    `<details class="card gd" id="kitcard"><summary>${D.KIT_IMG?`<img src="${esc(D.KIT_IMG.src)}" alt="${esc(D.KIT_IMG.alt)}" loading="lazy">`:''}`+
      `<span class="hd">${icon('check-circle')}<h3>Kit de emergencia <span class="small" id="kitn"></span></h3>${icon('chevron','chev')}</span></summary>`+
      `<div class="kbar"><i id="kitp"></i></div>`+
      `<div class="kit">${D.KIT.map((k,i)=>`<label><input type="checkbox" data-i="${i}"${done.includes(i)?' checked':''}><span>${esc(k)}</span></label>`).join('')}</div>`+
      (D.KIT_IMG&&D.KIT_IMG.credit?`<p class="credit">${esc(D.KIT_IMG.credit)}</p>`:'')+`</details>`+
    installCard()+`<a class="lnk" href="#911" style="padding:4px">${icon('phone')}Teléfonos de los servicios públicos</a>`+footer();
  bindFooter(el); bindInstall(el);
  const upd=()=>{ const d=store.get('kit',[]); $('#kitn').textContent=`· ${d.length} de ${D.KIT.length}`;
    $('#kitp').style.width=(d.length/D.KIT.length*100)+'%'; };
  $$('.kit input',el).forEach(c=>c.onchange=()=>{ const i=+c.dataset.i; let d=store.get('kit',[]);
    d=c.checked?[...new Set(d.concat(i))]:d.filter(x=>x!==i); store.set('kit',d); upd(); });
  upd();
}
function contactsHtml(list){
  list=list||D.CONTACTS;
  return `<div class="card list">`+list.map(c=>`<a class="li ct" href="tel:${esc(c.tel)}">`+
    (c.logo?`<img class="lg" src="${esc(c.logo)}" alt="">`:`<span class="lg" style="background:${c.c}">${esc(c.ab)}</span>`)+
    `<span class="tx"><span class="nm">${esc(c.n)}</span><span class="sb">${esc(c.d)}</span></span>`+
    `<span class="call">${icon('phone')}${esc(c.show||c.tel)}</span></a>`).join('')+`</div>`;
}

/* ---------- términos y privacidad ---------- */
function openSheet(html){
  const sh=$('#sheet');
  sh.innerHTML=`<div class="card" role="dialog" aria-modal="true"><div class="grab"></div><button class="x" aria-label="Cerrar">${icon('x')}</button>${html}</div>`;
  sh.hidden=false; document.body.style.overflow='hidden';
  const close=()=>{ sh.hidden=true; sh.innerHTML=''; document.body.style.overflow=''; };
  $('.x',sh).onclick=close; sh.onclick=e=>{ if(e.target===sh) close(); };
  return close;
}
function openTerms(){
  openSheet(`<div class="terms"><div class="eyebrow">Rescate Paraguay</div><h2>Términos de uso y privacidad</h2>`+
    D.TERMS.map(([h,p])=>`<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('')+
    `<p class="small" style="margin-top:14px">Última actualización: ${esc(D.TERMS_DATE)}</p></div>`);
}
const footer=()=>`<footer class="foot"><p class="disc">${esc(D.DISCLAIMER)}</p><button class="lnk" data-terms>Términos y privacidad</button><span>Una iniciativa tecnológica de OPRO · No reemplaza al 911.</span></footer>`;
function bindFooter(el){ $$('[data-terms]',el).forEach(b=>b.onclick=openTerms); }

/* ---------- localizar a un conocido ---------- */
function renderBuscar(el){
  const F=S.F;
  el.innerHTML=`<div class="bot"><div class="bot-top"><button class="back" aria-label="Volver">${icon('back')}</button></div>`+
    `<div class="q"><div class="say"><img src="icons/logo.png" alt=""><div><h1>¿A quién buscás?</h1>`+
    `<p class="small">Escribí el nombre completo o el número de WhatsApp de la persona.</p></div></div>`+
    `<input class="field" id="in" autocomplete="off" placeholder="Nombre o 0981 123 456" value="${esc(F.q||'')}">`+
    `<div class="err" id="err"></div><button class="btn" id="go" style="margin-top:6px">${icon('search')}Buscar</button>`+
    `<div id="res" style="margin-top:20px"></div>`+
    `<p class="small center" style="margin-top:18px">${icon('shield','sm')} Por seguridad, la ubicación de cada persona sólo la ven los organismos públicos. Acá ves si se registró y cómo está.</p>`+
    `</div></div>`;
  $('.back',el).onclick=()=>{ S.view='home'; renderAyuda(); };
  const inp=$('#in'), err=$('#err'), res=$('#res');
  const run=async()=>{
    const q=inp.value.trim(); F.q=q; err.textContent='';
    const isTel=digits(q).length>=9, isName=q.replace(/[^a-záéíóúñü ]/gi,'').trim().split(/\s+/).length>=2;
    if(!isTel&&!isName){ err.textContent='Escribí nombre y apellido, o un número de WhatsApp completo.'; return; }
    if(!API.on()){ res.innerHTML=`<div class="state q">${icon('info')}<span>La búsqueda se activa cuando la app esté conectada al sistema de los organismos.</span></div>`; return; }
    if(!navigator.onLine){ res.innerHTML=`<div class="state q">${icon('wifi-off')}<span>Necesitás conexión para buscar.</span></div>`; return; }
    res.innerHTML=`<p class="small center">Buscando…</p>`;
    try{
      const list=((await API.call('search_people',{q:isTel?normTel(q).tel:q}))||[]).slice(0,20);
      res.innerHTML=list.length?`<div class="card list">${list.map(personRow).join('')}</div>`
        :`<div class="state q">${icon('info')}<span>No encontramos registros con ese dato. Puede que todavía no se haya registrado.</span></div>`;
    }catch(_){ res.innerHTML=`<div class="state q">${icon('info')}<span>No pudimos buscar ahora. Probá de nuevo en unos minutos.</span></div>`; }
  };
  $('#go').onclick=run; inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); run(); } };
  setTimeout(()=>inp.focus({preventScroll:true}),300);
}
/* El servidor devuelve sólo esto (nunca coordenadas, dirección ni documento):
   { nombre, estado:'recibido'|'derivado'|'en_atencion'|'ayudado', ts, dep, organismo?, situacion? } */
function personRow(p){
  const ok=p.estado==='ayudado', E=ESTADOS[p.estado]||ESTADOS.recibido;
  return `<div class="li"><span class="tx"><span class="nm">${esc(p.nombre)}</span>`+
    `<span class="sb">Pidió ayuda${p.situacion?': '+esc(p.situacion):''} · ${esc(ago(p.ts))}${p.dep?' · '+esc(p.dep):''}</span>`+
    (p.organismo?`<span class="sb">Derivado a ${esc(p.organismo)}</span>`:'')+`</span>`+
    `<span class="pill" style="background:${ok?'rgba(52,199,89,.16);color:#1b7a34':'rgba(255,149,0,.18);color:#8a4b00'}">${esc(E.t)}</span></div>`;
}

/* ============================================================
   MI PEDIDO — sesión y estado en tiempo real
   ============================================================ */
const ESTADOS={
  recibido:{t:'Recibido',n:0}, derivado:{t:'Derivado',n:1}, en_atencion:{t:'En atención',n:2}, ayudado:{t:'Ayudado',n:3}
};
const fmtCPF=v=>{ const d=digits(v).slice(0,11);
  return d.replace(/^(\d{3})(\d)/,'$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/,'$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/,'.$1-$2'); };
function stopPoll(){ if(S.poll){ clearInterval(S.poll); S.poll=null; } }
function renderAcct(){
  const b=$('#acct'); if(!b) return; const ss=store.get('session',null);
  b.innerHTML=icon('user')+`<span>${ss?'Mi pedido':'Entrar'}</span>`;
  b.onclick=()=>{ S.view='cuenta'; go('ayuda'); renderAyuda(); window.scrollTo(0,0); };
}
function sessionCard(){
  const ss=store.get('session',null); if(!ss) return '';
  const E=ESTADOS[ss.estado]||ESTADOS.recibido;
  return `<button class="card act mine" data-f="cuenta"><span class="ic" style="background:#1c1c1e">${icon('clock')}</span>`+
    `<span class="tx"><b>Tu pedido ${esc(ss.id)}</b><span>${esc(E.t)}${ss.at?' · '+esc(ago(ss.at)):''}</span></span>${icon('chevron','chev')}</button>`;
}
async function fetchStatus(ss){
  if(!API.on()) return null;
  return API.call('case_status',{id:ss.id,tel:ss.tel,token:ss.token});
}
function renderCuenta(el){
  const ss=store.get('session',null);
  const top=`<div class="bot"><div class="bot-top"><button class="back" aria-label="Volver">${icon('back')}</button></div><div class="q">`;
  if(!ss){
    const me=store.get('me',{}), F=S.L||(S.L={id:'',tel:me.telIn||'',cc:me.cc!=null?me.cc:'595'});
    const ccs=D.COUNTRIES.filter(c=>c.cc).map(c=>`<option value="${c.cc}"${F.cc===c.cc?' selected':''}>${esc(c.n)} +${c.cc}</option>`).join('')+
      `<option value=""${F.cc===''?' selected':''}>Otro país</option>`;
    el.innerHTML=top+`<div class="say"><img src="icons/logo.png" alt=""><div><h1>Entrar a mi pedido</h1>`+
      `<p class="small">Con el WhatsApp que usaste y el código que te dimos al enviar.</p></div></div>`+
      `<div class="telrow"><select class="field cc" id="cc" aria-label="Código de país">${ccs}</select>`+
      `<input class="field" id="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="WhatsApp" value="${esc(F.tel)}"></div>`+
      `<input class="field" id="code" autocapitalize="characters" autocomplete="off" placeholder="Código, por ejemplo PY-7VUPL" value="${esc(F.id)}" style="margin-top:10px">`+
      `<div class="err" id="err"></div><button class="btn" id="go" style="margin-top:6px">Entrar</button>`+
      `<p class="small center" style="margin-top:16px">¿No tenés código? Lo recibís al pedir ayuda.</p></div></div>`;
    $('.back',el).onclick=()=>{ S.view='home'; renderAyuda(); };
    const err=$('#err');
    $('#cc').onchange=e=>F.cc=e.target.value; $('#tel').oninput=e=>F.tel=e.target.value;
    $('#code').oninput=e=>{ F.id=e.target.value.toUpperCase(); };
    $('#go').onclick=async()=>{
      const id=F.id.trim().replace(/^PY-?/i,'PY-').replace(/\s+/g,''); const m=telOk(F.tel,F);
      if(!/^PY-[A-Z0-9]{5}$/.test(id)){ err.textContent='El código tiene la forma PY-XXXXX.'; return; }
      if(m){ err.textContent=m; return; }
      const t=normTel(F.tel,F.cc), local=store.get('hist',[]).find(h=>h.id===id);
      if(!API.on()){
        if(local){ store.set('session',{id,tel:t.tel,token:null,label:local.label,ts:local.ts}); S.L=null; renderAcct(); renderAyuda(); return; }
        err.textContent='Para entrar desde otro teléfono la app tiene que estar conectada al sistema de los organismos.'; return; }
      const b=$('#go'); b.disabled=true; b.textContent='Entrando…';
      try{ const r=await API.call('case_login',{id,tel:t.tel});
        if(!r||!r.token) throw {status:404};
        store.set('session',{id,tel:t.tel,token:r.token,label:r.situacion||'',ts:r.ts,estado:r.estado,at:r.actualizado});
        S.L=null; renderAcct(); renderAyuda();
      }catch(e){ b.disabled=false; b.textContent='Entrar';
        err.textContent=e&&e.status===404?'No encontramos un pedido con ese código y ese número.':'No pudimos entrar ahora. Probá de nuevo.'; }
    };
    return;
  }
  const E=ESTADOS[ss.estado]||ESTADOS.recibido, sec=ss.sector&&D.SECTORS[ss.sector];
  const line=[['recibido','Recibido','Tu pedido llegó a Rescate Paraguay.'],
    ['derivado','Derivado',sec?`Lo recibió ${sec.ab}.`:'Lo recibió el organismo responsable.'],
    ['en_atencion','En atención','Un organismo o voluntario está en camino o en contacto.'],
    ['ayudado','Ayudado','La ayuda llegó.']];
  el.innerHTML=top+`<div class="say"><img src="icons/logo.png" alt=""><div><h1>Mi pedido</h1>`+
    `<p class="small">Código ${esc(ss.id)}${ss.label?' · '+esc(ss.label):''}</p></div></div>`+
    `<div class="card tl-card"><ol class="steps">${line.map(([k,t,d])=>{ const n=ESTADOS[k].n, on=n<=E.n;
      return `<li class="${on?'on':''}${n===E.n?' cur':''}"><i>${on?icon('check'):''}</i><div><b>${esc(t)}</b><span>${esc(d)}</span></div></li>`; }).join('')}</ol>`+
    `<p class="small" id="live" style="margin-top:10px"></p></div>`+
    (E.n<3?`<button class="btn green" id="helped" style="margin-top:14px">${icon('check')}Ya me ayudaron</button>`:'')+
    `<button class="btn ghost" id="out" style="margin-top:10px">${icon('logout')}Salir de este teléfono</button></div></div>`;
  $('.back',el).onclick=()=>{ stopPoll(); S.view='home'; renderAyuda(); };
  const live=$('#live');
  const tick=async()=>{
    if(!API.on()){ const h=store.get('hist',[]).find(x=>x.id===ss.id);
      live.textContent=h&&!h.sent?'Guardado en este teléfono. Se actualiza cuando la app esté conectada al sistema de los organismos.':'Se actualiza cuando la app esté conectada al sistema de los organismos.'; return; }
    if(!navigator.onLine){ live.textContent='Sin conexión. Mostramos el último estado.'; return; }
    try{ const r=await fetchStatus(ss); if(!r) return;
      const cur=store.get('session',null); if(!cur||cur.id!==ss.id) return;
      const changed=r.estado!==cur.estado; Object.assign(cur,{estado:r.estado,at:r.actualizado||new Date().toISOString(),sector:r.sector||cur.sector});
      store.set('session',cur); if(changed){ renderCuenta(el); return; }
      live.innerHTML=`<span class="dotlive"></span>En vivo · actualizado ${esc(ago(cur.at))}`;
    }catch(_){ live.textContent='No pudimos actualizar. Reintentamos en unos segundos.'; }
  };
  stopPoll(); tick(); S.poll=setInterval(tick,20000);
  const h=$('#helped'); if(h) h.onclick=async()=>{
    const cur=store.get('session',null);
    if(API.on()){ try{ await API.call('mark_helped',{id:cur.id,tel:cur.tel,token:cur.token,por:'persona'}); }catch(_){ live.textContent='No pudimos avisar ahora. Probá de nuevo.'; return; } }
    cur.estado='ayudado'; cur.at=new Date().toISOString(); store.set('session',cur); renderCuenta(el); };
  $('#out').onclick=()=>{ stopPoll(); store.set('session',null); renderAcct(); S.view='home'; renderAyuda(); };
}

/* ============================================================
   QUIERO AYUDAR — pedidos por región
   El servidor sólo devuelve pedidos con visibleVoluntarios=true y prioridad > 1:
   [{ id, nombre (sólo nombre de pila), ciu, dep, ppl, needs[], sits[], vuln[], ts, estado }]
   El teléfono de la persona se entrega recién al registrarse y tocar "Entrar en contacto".
   ============================================================ */
function renderVoluntario(el){
  const vol=store.get('vol',null), dep=store.get('volDep','');
  el.innerHTML=`<div class="head"><button class="back" aria-label="Volver">${icon('back')}</button><h1>Quiero ayudar</h1></div>`+
    `<p class="small" style="margin:-4px 4px 14px">Pedidos de ayuda por región. Contactá a la persona y, cuando la hayas ayudado, marcalo.</p>`+
    `<select class="field" id="vdep" aria-label="Región"><option value="">Elegí una región</option>${depOpts().map(o=>`<option value="${esc(o[0])}"${o[0]===dep?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`+
    (vol?`<p class="small" style="margin:10px 4px 0">${icon('user-check','sm')} Registrado como ${esc(vol.nombre)}</p>`
        :`<p class="small" style="margin:10px 4px 0">${icon('shield','sm')} Para contactar a alguien te registrás una sola vez con documento y WhatsApp.</p>`)+
    `<div id="vlist" style="margin-top:14px"></div>`+
    `<p class="small center" style="margin-top:16px">Si hay peligro de vida, el pedido va directo al 911 y no aparece en esta lista.</p>`+footer();
  bindFooter(el);
  $('.back',el).onclick=()=>{ S.view='home'; renderAyuda(); };
  $('#vdep').onchange=e=>{ store.set('volDep',e.target.value); loadCases(); };
  loadCases();
}
async function loadCases(){
  const box=$('#vlist'), dep=store.get('volDep',''); if(!box) return;
  if(!dep){ box.innerHTML=''; return; }
  if(!API.on()){ box.innerHTML=`<div class="state q">${icon('info')}<span>La lista de pedidos se activa cuando la app esté conectada al sistema de los organismos.</span></div>`; return; }
  if(!navigator.onLine){ box.innerHTML=`<div class="state q">${icon('wifi-off')}<span>Necesitás conexión para ver los pedidos.</span></div>`; return; }
  box.innerHTML=`<p class="small center">Cargando…</p>`;
  try{ const list=(await API.call('region_cases',{dep:depName(dep)}))||[];
    S.cases=list;
    box.innerHTML=list.length?list.map(caseCard).join(''):`<div class="state ok">${icon('check-circle')}<span>No hay pedidos abiertos en ${esc(depName(dep))}.</span></div>`;
    $$('[data-contact]',box).forEach(b=>b.onclick=()=>contactCase(b.dataset.contact));
    $$('[data-helped]',box).forEach(b=>b.onclick=()=>helpedCase(b.dataset.helped));
  }catch(_){ box.innerHTML=`<div class="state q">${icon('info')}<span>No pudimos cargar los pedidos. Probá de nuevo en unos minutos.</span></div>`; }
}
function caseCard(c){
  const k=store.get('contacted',{})[c.id];
  const sits=(c.sits||[]).map(x=>{ const f=D.SITS.find(s=>s.k===x); return f?f.t:''; }).filter(Boolean).join(', ');
  return `<div class="card vc"><div class="vh"><b>${esc(c.nombre)}</b><span class="small">${esc(ago(c.ts))}</span></div>`+
    `<p class="small">${esc([c.ciu,c.dep].filter(Boolean).join(', '))} · ${esc(String(c.ppl||1))} ${c.ppl>1?'personas':'persona'}</p>`+
    (sits?`<p class="vs">${esc(sits)}</p>`:'')+
    ((c.needs||[]).length?`<div class="chips">${c.needs.map(n=>`<span>${esc(lbl(D.NEEDS,n)||n)}</span>`).join('')}</div>`:'')+
    (k?`<div class="vact"><a class="btn sm" href="https://wa.me/${esc(k)}" target="_blank" rel="noopener">${icon('chat')}WhatsApp</a>`+
        `<a class="btn sm ghost" href="tel:+${esc(k)}">${icon('phone')}Llamar</a></div>`+
        `<button class="btn sm green" data-helped="${esc(c.id)}" style="margin-top:8px">${icon('check')}Ya la ayudé</button>`
      :`<button class="btn sm" data-contact="${esc(c.id)}" style="margin-top:10px">${icon('phone')}Entrar en contacto</button>`)+`</div>`;
}
async function contactCase(id){
  const vol=store.get('vol',null);
  if(!vol){ S.pendingContact=id; startFlow('ayudar'); renderAyuda(); window.scrollTo(0,0); return; }
  if(!API.on()) return;
  try{ const r=await API.call('volunteer_contact',{id,vol:vol.tel,token:vol.token});
    if(!r||!r.tel) throw 0;
    const m=store.get('contacted',{}); m[id]=digits(r.tel); store.set('contacted',m);
  }catch(_){ alertBox('No pudimos obtener el contacto. Puede que la persona ya haya recibido ayuda.'); }
  loadCases();
}
async function helpedCase(id){
  const vol=store.get('vol',null);
  try{ await API.call('mark_helped',{id,tel:vol&&vol.tel,token:vol&&vol.token,por:'voluntario'});
    const m=store.get('contacted',{}); delete m[id]; store.set('contacted',m);
  }catch(_){ alertBox('No pudimos marcarlo ahora. Probá de nuevo.'); }
  loadCases();
}
function alertBox(t){ const b=$('#vlist'); if(b) b.insertAdjacentHTML('afterbegin',`<div class="state q">${icon('info')}<span>${esc(t)}</span></div>`); }

/* ============================================================
   911 — botón de llamada con confirmación + servicios públicos
   ============================================================ */
function render911(){
  const el=$('#t-911'), T=esc(C.emergencyTel);
  el.innerHTML=`<div class="e911"><p class="small">Peligro de vida, accidente, incendio o delito.</p>`+
    `<button class="big911" id="b911" aria-label="Llamar al ${T}"><span>${icon('phone')}</span><b>Llamar al ${T}</b></button>`+
    `<p class="small">Te vamos a pedir que confirmes antes de llamar.</p></div>`+
    `<h2 class="sub">Servicios públicos</h2>`+groupedContacts()+footer();
  bindFooter(el);
  $('#b911').onclick=()=>{
    const close=openSheet(`<div class="cf911"><div class="okc" style="background:rgba(255,59,48,.12);color:var(--red)">${icon('alert')}</div>`+
      `<h2>¿Es una emergencia?</h2><p class="small">Usá el ${T} sólo si hay peligro de vida o un delito en curso. Las llamadas falsas quitan ayuda a quien la necesita.</p>`+
      `<a class="btn red" id="yes911" href="tel:${T}">${icon('phone')}Sí, es una emergencia. Llamar</a>`+
      `<button class="btn ghost" id="no911" style="margin-top:10px">No, volver</button></div>`);
    $('#no911').onclick=close; $('#yes911').addEventListener('click',()=>setTimeout(close,400));
  };
}
function groupedContacts(){
  return D.CGROUPS.map(([g,t])=>{ const l=D.CONTACTS.filter(c=>c.g===g); return l.length?`<div class="eyebrow cg">${esc(t)}</div>`+contactsHtml(l):''; }).join('');
}

/* ============================================================
   INSTALAR LA APP (Android: aviso del navegador · iPhone: Compartir > Agregar a inicio)
   ============================================================ */
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function installCard(){
  if(standalone()) return '';
  return `<button class="card act inst" data-install><span class="ic" style="background:#1c1c1e">${icon('download')}</span>`+
    `<span class="tx"><b>Descargar la app</b><span>Funciona sin señal y recibe alertas</span></span>${icon('chevron','chev')}</button>`;
}
function bindInstall(el){ $$('[data-install]',el).forEach(b=>b.onclick=installApp); }
async function installApp(){
  if(S.bip){ S.bip.prompt(); try{ await S.bip.userChoice; }catch(_){} S.bip=null; return; }
  const ios=isIOS();
  openSheet(`<div class="terms"><div class="eyebrow">Rescate Paraguay</div><h2>Instalar la app</h2>`+
    (ios
      ?`<ol class="howto"><li>${icon('share')}<span>Abrí esta página en <b>Safari</b> y tocá <b>Compartir</b>.</span></li>`+
        `<li>${icon('plus-square')}<span>Elegí <b>Agregar a pantalla de inicio</b>.</span></li>`+
        `<li>${icon('check')}<span>Tocá <b>Agregar</b>. La app aparece con el logo de Rescate.</span></li></ol>`+
        `<p class="small">Con la app instalada recibís las alertas del tiempo (iOS 16.4 o más nuevo).</p>`
      :`<ol class="howto"><li>${icon('dots')}<span>Abrí el menú del navegador (los tres puntos).</span></li>`+
        `<li>${icon('download')}<span>Tocá <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.</span></li>`+
        `<li>${icon('check')}<span>Confirmá. La app queda en tu pantalla de inicio.</span></li></ol>`)+
    `</div>`);
}

/* ============================================================
   ARRANQUE
   ============================================================ */
function net(){ $('#offline').hidden=navigator.onLine; }
$('#offline').innerHTML=icon('wifi-off')+'<span>Sin conexión. Lo que registres se envía después.</span>';
/* apertura: logo + RESCATE | PARAGUAY */
const t0=Date.now();
window.addEventListener('load',()=>setTimeout(()=>{ const sp=$('#splash'); sp.classList.add('out'); setTimeout(()=>sp.remove(),600); },
  Math.max(0,1300-(Date.now()-t0))));
window.addEventListener('online',()=>{ net(); flush(); loadAlerts(); });
window.addEventListener('offline',net);
net();
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  navigator.serviceWorker.addEventListener('message',e=>{ if(e.data&&e.data.type==='synced') markSent(e.data.ids); });
}
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); S.bip=e; $$('.inst').forEach(x=>x.hidden=false); });
window.addEventListener('appinstalled',()=>{ S.bip=null; $$('.inst').forEach(x=>x.hidden=true); });
renderAcct();
initTabs();
loadAlerts();
setInterval(loadAlerts,5*60e3);
if(navigator.onLine) setTimeout(()=>flush(),1500);
})();
