/* Recorre las pantallas de la fase 2 (quien quiere ayudar) en navegadores separados contra los emuladores. Sirve el repo en http://localhost:8099 */
const { chromium } = require('playwright');
const FS = 'http://127.0.0.1:8085', AU = 'http://127.0.0.1:9099', OW = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }, DOC = FS + '/v1/projects/resgatepy/databases/(default)/documents';
let mal = 0; const ver = (n, x, d) => { if (!x) mal++; console.log(x ? 'ok  ' : 'MAL ', n, x ? '' : JSON.stringify(d)); };
const pasa = async (r, url) => { const q = r.request(), h = { ...q.headers() }; delete h.host; delete h.referer; delete h.origin; const x = await fetch(url, { method: q.method(), headers: h, body: q.postData() || undefined });
  return r.fulfill({ status: x.status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: await x.text() }); };
(async () => {
  await fetch(FS + '/emulator/v1/projects/resgatepy/databases/(default)/documents', { method: 'DELETE' }); await fetch(AU + '/emulator/v1/projects/resgatepy/accounts', { method: 'DELETE', headers: OW });
  const adm = await (await fetch(AU + '/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'equipo@prueba.test', password: 'prueba123', returnSecureToken: true }) })).json();
  await fetch(AU + '/identitytoolkit.googleapis.com/v1/projects/resgatepy/accounts:update', { method: 'POST', headers: OW, body: JSON.stringify({ localId: adm.localId, customAttributes: '{"role":"admin"}' }) });
  const viejos = new Set(((await (await fetch(AU + '/emulator/v1/projects/resgatepy/oobCodes', { headers: OW })).json()).oobCodes || []).map(x => x.oobCode));
  const b = await chromium.launch(), err = [];
  const abrir = async (lang, vista, extra) => { const c = await b.newContext({ viewport: (vista !== 'sin' && vista) || { width: 390, height: 844 }, serviceWorkers: 'block', permissions: vista === 'sin' ? [] : ['geolocation', 'notifications'], geolocation: { latitude: -25.31, longitude: -57.38 }, deviceScaleFactor: 1 }), p = await c.newPage(); p.setDefaultTimeout(7000); p.on('pageerror', e => err.push(e.message));
    await c.route('**/*', async r => { const u = r.request().url();
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
      if (u.includes('localhost:8099') && u.includes('config.js')) { const x = await r.fetch(); return r.fulfill({ response: x, body: (await x.text()) + "\nself.CONFIG.googleOrigins.push('http://localhost:8099');" + (extra || '') }); }
      if (u.includes('localhost:8099')) return r.continue();
      if (u.includes('accounts.google.com/gsi')) return r.fulfill({ contentType: 'text/javascript', body: 'window.google={accounts:{id:{initialize(o){window.__g=o.callback},renderButton(e){e.innerHTML="<button type=button>G</button>"},disableAutoSelect(){},prompt(){}}}}' });
      if (u.startsWith('https://firestore')) return pasa(r, u.replace('https://firestore.googleapis.com', FS));
      if (/^https:\/\/(identitytoolkit|securetoken)/.test(u)) return pasa(r, u.replace('https://', AU + '/'));
      return r.abort(); });
    if (vista !== 'sin') await p.addInitScript(() => Object.defineProperty(Notification, 'permission', { get: () => 'granted' }));   // el navegador sin pantalla nunca lo concede
    await p.addInitScript(l => { if (!localStorage['sospy.lang']) localStorage.setItem('sospy.lang', JSON.stringify(l)); }, lang || 'es'); return p; };
  const T = (p, s = '#t-ayuda', n = 600) => p.$eval(s, (e, n) => e.innerText.replace(/\n+/g, ' / ').slice(0, n), n).catch(() => '(nada)');
  const uid = p => p.evaluate(() => API.user() && API.user().uid), URL0 = 'http://localhost:8099/sos/index.html';
  const llenar = async p => { for (let i = 0; i < 44; i++) { await p.waitForTimeout(200); if (await p.$('#t-ayuda .code.largo') || !(await p.isHidden('#sheet'))) break; const h = await T(p, '#t-ayuda h1');
      await p.evaluate(() => { const e = document.querySelector('#t-ayuda'), ag = e.querySelector('#agree'); if (ag) for (const x of e.querySelectorAll('.agree input')) if (!x.checked) x.click();
        const q = e.querySelector('h1').innerText, V = /WhatsApp/.test(q) ? '0981 000 111' : /cédula|ID number/i.test(q) ? '1234567' : /llamás|name/i.test(q) ? 'Ana Demo' : /Contanos|Tell us/.test(q) ? 'Entró agua y no podemos salir' : 'Frente a la plaza, casa verde';
        e.querySelectorAll('input.field').forEach(n => { if (!n.value) { n.value = V; n.dispatchEvent(new Event('input', { bubbles: true })); } });
        const o = [...e.querySelectorAll('.opt')].filter(x => x.offsetParent), k = /departamento/.test(q) ? o.find(x => x.textContent.includes('Central')) : e.querySelector('.opt[data-v=inundada]') || o[0]; if (k && !e.querySelector('.opt.on')) k.click(); });
      await p.waitForTimeout(220); const bt = await p.$('#t-ayuda #send, #t-ayuda .q .btn:not(.ghost):not([disabled])'); if (bt && h === await T(p, '#t-ayuda h1')) await bt.click({ timeout: 1200 }).catch(() => {}); } await p.waitForTimeout(900); };
  const foto = (p, n) => p.screenshot({ path: `/tmp/n1/f2-${n}.png` });

  const entrarG = async (p, n, nombre) => { await p.waitForFunction(() => window.__g); await p.evaluate(c => window.__g({ credential: c }), encodeURIComponent(JSON.stringify({ sub: n, email: n + '@prueba.test', email_verified: true, name: nombre }))); await p.waitForTimeout(1500); };
  const h1 = p => T(p, '#t-ayuda h1'), lee = async c => (await (await fetch(DOC + '/' + c, { headers: OW })).json()).documents || [];
  /* responde cada pregunta por su título; devuelve las que vio */
  const contestar = async (p, R, alto) => { const v = []; for (let i = 0; i < 45; i++) { await p.waitForTimeout(330); const q = await h1(p); if (alto && alto.test(q)) break; v.push(q); if (/Revisá tu registro/.test(q)) break; const r = (Object.entries(R).find(([k]) => new RegExp(k).test(q)) || [])[1];
      const inp = await p.$('#t-ayuda input.field'); if (inp) { if (r != null) await inp.fill(r); await p.click('#t-ayuda #go'); const e = await T(p, '#t-ayuda #err'); if (e && e !== '(nada)') { v.push('ERR ' + e); break; } continue; }
      const multi = await p.$('#t-ayuda #go'); const o = r != null && await p.$(`#t-ayuda .opt[data-v="${r}"]`) || await p.$('#t-ayuda .opt.on') || await p.$('#t-ayuda .opt'); if (!(multi && await p.$('#t-ayuda .opt.on'))) await o.click(); if (multi) await p.click('#t-ayuda #go'); } return v; };
  const enviar = async p => { await p.check('#t-ayuda #agree'); await p.click('#t-ayuda #send'); await p.waitForTimeout(1300); };
  const abre = async (n, nombre) => { const p = await abrir(); await p.goto(URL0); await p.waitForSelector('#splash', { state: 'detached' }); await p.waitForTimeout(300); await p.click('.big.ayudar'); await p.waitForTimeout(400); return p; };

  // una persona pide ayuda
  const V = await abrir(); await V.goto(URL0); await V.waitForSelector('#splash', { state: 'detached' }); await V.waitForTimeout(300); await V.click('.big.pedir'); await V.waitForTimeout(400); await llenar(V); const cod = await V.$eval('.code.largo', e => e.textContent).catch(async () => { console.log(await T(V)); return ''; }); ver('hay un pedido', !!cod);
  const rid = (await lee('help_requests'))[0].name.split('/').pop();

  const A = await abre(); ver('7 sin Google no hay formulario', /Google/.test(await T(A)) && !(await A.$('#t-ayuda .opt')), await T(A)); await foto(A, 'login');
  await entrarG(A, 'ana', 'Ana Demo'); ver('primera pregunta y cuenta de Google a la vista', /Cómo vas a ayudar/.test(await h1(A)) && /ana@prueba.test/.test(await T(A)), await T(A)); await foto(A, 'tipo');
  const base = { 'nombre completo': 'Ana Demo', 'cédula\\?$': '1234567', WhatsApp: '0981 222 333', departamento: 'central', 'Tenés RUC': 'no', dinero: 'no', 'bienes o servicios': 'Agua y traslados', 'como aliado': 'no' };
  let v = await contestar(A, base); ver('8 persona sin RUC llega al final', /Revisá/.test(v[v.length - 1]) && !v.some(x => /tu RUC/.test(x)), v); ver('9 sin dinero no pregunta montos', !v.some(x => /moneda|frecuencia|recibo/.test(x)) && v.some(x => /bienes/.test(x)), v); await foto(A, 'revision');
  await enviar(A); ver('10 queda en revisión', /en revisión/.test(await T(A)), await T(A)); await foto(A, 'pendiente');
  await A.waitForTimeout(500); ver('10 en revisión no hay contacto', !(await A.$('[data-ver]')) && !/595981|Frente a la plaza/.test(await A.content()), await T(A));
  const priv = JSON.stringify(await A.evaluate(() => localStorage['sospy.ayudante'])); ver('la cédula no queda en esa ficha del teléfono', !/1234567/.test(priv), priv);

  // empresa: RUC errado y después bien, con dinero
  const E = await abre(); await entrarG(E, 'farmacia', 'Carlos Otro'); const emp = { 'Cómo vas': 'con_ruc', 'RUC de la': '80012345-1', 'razón social': 'Farmacia Demo SA', dedica: 'Farmacia', representa: 'Beatriz Paz', 'cédula de esa': '2345678', cargo: 'Gerente', 'teléfono de la': '021 555 666', 'dirección de la': 'Calle Uno 123', WhatsApp: '0982 444 555', departamento: 'central', 'con dinero': 'si', moneda: 'USD', recibo: 'si', donante: 'si', 'como aliado': 'si', 'Con qué nombre': 'Farmacia Demo' };
  v = await contestar(E, emp); ver('8 empresa con dígito errado no pasa', /ERR El RUC no es válido/.test(v[v.length - 1]), v); await foto(E, 'ruc'); await E.fill('#t-ayuda #in', ''); await E.click('#t-ayuda #go'); ver('8 empresa sin RUC no pasa', /RUC/.test(await T(E, '#t-ayuda #err')));
  v = await contestar(E, { ...emp, 'RUC de la': '80012345-0' }); ver('9 con dinero abre el ramo financiero', ['moneda', 'Cuánto', 'frecuencia', 'forma', 'recibo', 'donante'].every(k => v.some(x => x.includes(k))) && !v.some(x => /bienes/.test(x)), v); ver('9 nada pide datos bancarios', !v.some(x => /cuenta|banco|tarjeta|CBU/i.test(x)), v); await foto(E, 'revision-empresa'); await enviar(E); ver('empresa en revisión, dinero aparte', /dinero: en revisión/.test(await T(E)), await T(E));

  // panel
  const P = await abrir('es', { width: 1280, height: 900 }); await P.goto('http://localhost:8099/sos/admin.html'); await P.waitForTimeout(600); await P.fill('#u', 'equipo@prueba.test'); await P.fill('#p', 'prueba123'); await P.click('#f button'); await P.waitForTimeout(2500);
  await P.click('[data-t=ayudantes]'); await P.waitForTimeout(1200); ver('panel: los dos esperan', (await P.$$('[data-ay]')).length === 2, await T(P, '#app')); await foto(P, 'panel');
  await P.selectOption('#fdin', 'si'); ver('panel: filtro de dinero', (await P.$$('[data-ay]')).length === 1 && /Farmacia/.test(await T(P, '#tbl'))); await P.selectOption('#fdin', ''); await P.fill('#q', '80012345'); ver('panel: busca por RUC', (await P.$$('[data-ay]')).length === 1); await P.fill('#q', '0981 222'); ver('panel: busca por WhatsApp', (await P.$$('[data-ay]')).length === 1 && /Ana/.test(await T(P, '#tbl')), await T(P, '#tbl')); await P.fill('#q', '');
  const ficha = async n => { await P.click(`[data-ay]:has-text("${n}")`); await P.waitForSelector('.det'); }; const decide = async (tx, nota) => { if (nota) await P.fill('#npub', nota); await P.click(`.det [data-e]:text-is("${tx}")`); await P.waitForTimeout(900); };
  await ficha('Farmacia'); const fe = await T(P, '.det', 3000); ver('panel: datos y nombre que no coincide', /80012345/.test(fe) && /Beatriz Paz, Gerente/.test(fe) && /no coincide/.test(fe) && /100 a 500|Hasta 100/.test(fe), fe); await foto(P, 'panel-empresa'); await decide('Aprobar sólo la ayuda sin dinero');
  await ficha('Ana'); await decide('Pedir más información'); ver('panel: pedir información exige mensaje', /qué información falta/.test(await T(P, '#ferr'))); await decide('Pedir más información', 'Falta tu profesión');
  const reabre = async p => { await p.click('#t-ayuda .back'); await p.click('.big.ayudar'); await p.waitForTimeout(1300); };
  await reabre(A); ver('10 ve el mensaje del equipo', /Falta tu profesión/.test(await T(A)), await T(A)); await foto(A, 'falta'); await A.click('[data-edit]'); await A.waitForTimeout(900);
  v = await contestar(A, { profesión: 'Enfermera' }); ver('vuelve con lo que ya había puesto', /Ana Demo/.test(await T(A, '#t-ayuda', 2000)) && /Enfermera/.test(await T(A, '#t-ayuda', 2000)) && /222 333/.test(await T(A, '#t-ayuda', 2000)), [v, await T(A, '#t-ayuda', 2000)]); await enviar(A); ver('10 al reenviar vuelve a revisión', /en revisión/.test(await T(A)), await T(A));
  await reabre(E); ver('10 aprobada, con el dinero todavía en revisión', /está aprobado/.test(await T(E)) && /dinero: en revisión/.test(await T(E)), await T(E));
  await P.click('#reload'); await P.waitForTimeout(1000); await ficha('Ana'); await decide('Aprobar'); await reabre(A); const lista0 = await T(A, '#t-ayuda', 1500); ver('aprobada, sin asignar: el pedido sin botón de contacto', /cuando el equipo confirma/.test(lista0) && !(await A.$('[data-ver]')), lista0); await foto(A, 'sin-asignar');
  await P.click('[data-t=pedidos]'); await P.waitForTimeout(700); await P.click('[data-ped]'); await P.waitForSelector('#verc'); const ana = await P.$eval('#tres', e => [...e.options].find(o => /Ana Demo/.test(o.textContent)).value); await P.selectOption('#tres', ana); await P.click('#tok'); await P.waitForTimeout(300); ver('22 no se asigna sin confirmar', /Primero confirmá/.test(await T(P, '#verr')), await T(P, '.det', 4000));
  await P.click('#verc'); await P.waitForTimeout(1200); await P.click('[data-v=verified]'); await P.waitForTimeout(1300); await P.selectOption('#tres', ana); await P.click('#tok'); await P.waitForTimeout(1000); ver('panel: asignado', !(await P.$('.det')) && /Responsable: Ana Demo/.test(await T(P, '#tbl')), await T(P, '#tbl')); await foto(P, 'asignado');
  await reabre(A); const lista = await T(A); ver('10 aprobada y asignada ve el pedido, sin contacto todavía', /está aprobado/.test(lista) && await A.$('[data-ver]') && !/Frente a la plaza|981000111/.test(await A.content()), lista); await foto(A, 'aprobada');
  ver('14 todavía sin registro suyo', (await lee('contact_access_logs')).length === 1); await A.click('[data-ver]'); await A.waitForTimeout(1200); ver('14 al tocar aparece el contacto', /Frente a la plaza/.test(await T(A, '#vlist')) && !!(await A.$('a[href="https://wa.me/595981000111"]')), await T(A, '#vlist')); ver('14 y quedó registrado', (await lee('contact_access_logs')).length === 2); await foto(A, 'contacto');
  ver('el contacto no queda en el teléfono', !/981000111|plaza/.test(await A.evaluate(() => JSON.stringify({ ...localStorage })))); ver('ni el documento de quien pidió', !/1234567/.test(await T(A, '#vlist')));
  await P.click('[data-t=pedidos]'); await P.waitForTimeout(700); await P.click('[data-ped]'); await P.waitForSelector('.det'); await P.waitForTimeout(400); ver('panel: quién vio el contacto', /Quién vio el contacto[^]*Ana Demo/i.test(await T(P, '.det', 3000)), await T(P, '.det', 3000)); await P.click('#cerrar');
  // cambia el dinero: vuelve a revisión
  await reabre(A); await A.click('[data-edit]'); await A.waitForTimeout(900); v = await contestar(A, { 'con dinero': 'si', moneda: 'PYG', 'como aliado': 'no' }); const av = await T(A, '#t-ayuda', 2500); ver('avisa que puede volver a revisión', /vuelve a revisión/.test(av), av); await A.waitForTimeout(100);
  if (!/PYG|Gs\./.test(av)) { await A.click('#t-ayuda .back'); } await enviar(A); ver('10 cambiar el dinero la manda a revisión', /en revisión/.test(await T(A)) && !(await A.$('[data-ver]')), [v, await T(A)]);
  await P.click('[data-t=ayudantes]'); await P.waitForTimeout(900); await P.click('#reload'); await P.waitForTimeout(900); await ficha('Ana'); await decide('Suspender', 'Cuenta en verificación'); await reabre(A); ver('10 suspendida: sin contactos ni edición', /suspendido/.test(await T(A)) && !(await A.$('[data-edit]')) && !(await A.$('[data-ver]')), await T(A));
  await A.evaluate(() => { document.querySelector('#acct, .acct, [data-acct]')?.click(); }); await A.waitForTimeout(400); await foto(A, 'perfil');
  // en portugués y a lo ancho
  const Q = await abrir('pt'); await Q.goto(URL0); await Q.waitForSelector('#splash', { state: 'detached' }); await Q.waitForTimeout(300); await Q.click('.big.ayudar'); await Q.waitForTimeout(300); await entrarG(Q, 'bia', 'Bia'); ver('en portugués', /Como você vai ajudar/.test(await h1(Q)) && /Pessoa física/.test(await T(Q)), await T(Q)); await foto(Q, 'pt');
  for (const [p, w] of [[A, 320], [E, 1280]]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(300); ver('nada se sale a lo ancho en ' + w, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); } await foto(E, 'pc');
  ver('sin errores en las pantallas', !err.length, err); console.log(mal ? mal + ' MAL' : 'TODO BIEN'); await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.log('ERR', e.message.slice(0, 700)); process.exit(1); });
