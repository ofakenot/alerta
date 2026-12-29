/* Recorre las pantallas de la fase 6, accesibilidad en navegadores separados contra los emuladores. Sirve el repo en http://localhost:8099 */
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
      if (u.includes('localhost:8099') && u.includes('config.js')) { const x = await r.fetch(); return r.fulfill({ response: x, body: (await x.text()) + '\n' + (extra || '') }); }
      if (u.includes('localhost:8099')) return r.continue();
      if (u.startsWith('https://firestore')) return pasa(r, u.replace('https://firestore.googleapis.com', FS));
      if (/^https:\/\/(identitytoolkit|securetoken)/.test(u)) return pasa(r, u.replace('https://', AU + '/'));
      if (/tile\.openstreetmap/.test(u)) return r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>' });
      return r.abort(); });
    if (vista !== 'sin') await p.addInitScript(() => Object.defineProperty(Notification, 'permission', { get: () => 'granted' }));   // el navegador sin pantalla nunca lo concede
    await p.addInitScript(l => { try { if (!localStorage['sospy.lang']) localStorage.setItem('sospy.lang', JSON.stringify(l)); } catch (_) {} }, lang || 'es'); return p; };
  const T = (p, s = '#t-ayuda', n = 600) => p.$eval(s, (e, n) => e.innerText.replace(/\n+/g, ' / ').slice(0, n), n).catch(() => '(nada)');
  const uid = p => p.evaluate(() => API.user() && API.user().uid), URL0 = 'http://localhost:8099/sos/index.html';
  const llenar = async p => { for (let i = 0; i < 44; i++) { await p.waitForTimeout(200); if (await p.$('#t-ayuda .code.largo') || !(await p.isHidden('#sheet'))) break; const h = await T(p, '#t-ayuda h1');
      await p.evaluate(() => { const e = document.querySelector('#t-ayuda'), ag = e.querySelector('#agree'); if (ag) for (const x of e.querySelectorAll('.agree input')) if (!x.checked) x.click();
        const q = e.querySelector('h1').innerText, V = /WhatsApp/.test(q) ? '0981 000 111' : /cédula|ID number/i.test(q) ? '1234567' : /llamás|name/i.test(q) ? 'Ana Demo' : /Contanos|Tell us/.test(q) ? 'Entró agua y no podemos salir' : 'Frente a la plaza, casa verde';
        e.querySelectorAll('input.field').forEach(n => { if (!n.value) { n.value = V; n.dispatchEvent(new Event('input', { bubbles: true })); } });
        const o = [...e.querySelectorAll('.opt')].filter(x => x.offsetParent), k = /departamento/.test(q) ? o.find(x => x.textContent.includes('Central')) : e.querySelector('.opt[data-v=inundada]') || o[0]; if (k && !e.querySelector('.opt.on')) k.click(); });
      await p.waitForTimeout(220); const bt = await p.$('#t-ayuda #send, #t-ayuda .q .btn:not(.ghost):not([disabled])'); if (bt && h === await T(p, '#t-ayuda h1')) await bt.click({ timeout: 1200 }).catch(() => {}); } await p.waitForTimeout(900); };
  const inicio = async (p, h = '') => { await p.goto(URL0 + h); await p.waitForSelector('#splash', { state: 'detached' }); await p.waitForTimeout(300); };
  const foto = (p, n) => p.screenshot({ path: `/tmp/n1/f7-${n}.png` });

  // el navegador de prueba no trae voces: se reemplazan por unas de mentira que anotan lo que leerían
  const voces = (p, L) => p.addInitScript(L => { window.__leyo = []; window.__cancel = 0; const s = { getVoices: () => L.map(([lang, localService]) => ({ lang, localService, name: lang })), addEventListener() {}, cancel() { window.__cancel++; }, speak(u) { window.__leyo.push(u.text); window.__voz = u.lang; window.__fin = u.onend; } };
    Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true }); window.SpeechSynthesisUtterance = function (x) { this.text = x; }; }, L);
  const chicos = p => p.evaluate(() => [...document.querySelectorAll('button,a,select,input:not([type=checkbox])')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden' && (r.height < 43.5 || r.width < 43.5); }).map(e => (e.innerText || e.getAttribute('aria-label') || e.className).trim().slice(0, 30) + ' ' + Math.round(e.getBoundingClientRect().height)));
  const ancho = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('main .btn,main .opt,main h1,main .card,main .cst,main .li .tx')].every(e => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= -1 && r.right <= innerWidth + 1); }));
  const PARTE = process.argv[2], toca = n => !PARTE || PARTE === String(n), TABS = ['ayuda', '911', 'red', 'guia', 'ahora', 'alertas', 'donar', 'seguridad', 'aliados'];
  const irA = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(500); };
  if (toca(1)) {
  const A = await abrir('es', { width: 360, height: 740 }); await voces(A, [['en-US', true], ['es-ES', true], ['es-US', false], ['es-US', true]]); await inicio(A);
  let ch = {}; for (const h of TABS) { await irA(A, h); const x = await chicos(A); if (x.length) ch[h] = x; } ver('nada que se toque mide menos de 44', !Object.keys(ch).length, ch);
  ver('el menú tiene texto', /Menú/.test(await T(A, '#burger'))); await irA(A, 'ayuda'); await A.click('.big.pedir'); await A.waitForTimeout(500);
  { const sin = []; for (const h of ['red', 'guia', 'ahora', 'seguridad', 'aliados']) if (!(await A.$eval('#t-' + h, e => !e.querySelector('.back') || /Volver/.test(e.querySelector('.back').textContent)).catch(() => true))) sin.push(h); ver('Volver tiene texto en las otras pantallas', !sin.length, sin); } ver('Volver tiene texto', /Volver/.test(await T(A, '#t-ayuda .back'))); ver('en el pedido tampoco hay botones chicos', !(await chicos(A)).length, await chicos(A)); await foto(A, 'paso');
  await A.click('.oir'); const L = await A.evaluate(() => [window.__leyo, window.__voz]); ver('lee la pregunta y las opciones', /Dónde estás/.test(L[0][0]) && L[0].some(x => /Compartir mi ubicación/.test(x)), L); ver('usa la voz del teléfono en español de la región', L[1] === 'es-US', L[1]); ver('el botón dice Detener', /Detener/.test(await T(A, '.oir')));
  await A.click('.oir'); ver('tocar otra vez la corta', /Escuchar/.test(await T(A, '.oir')) && await A.evaluate(() => window.__cancel > 0));
  // lo que la persona escribe no se lee; al cambiar de pregunta se corta y el foco va al título
  await A.evaluate(() => { S.F.nombre = 'Zutano Secreto'; S.F.dir = 'Calle Secreta 123'; window.__leyo = []; }).catch(() => {});
  let leido = '', foco = true; for (let i = 0; i < 30 && !(await A.$('#t-ayuda #send')); i++) { const h = await T(A, '#t-ayuda h1'); await A.evaluate(() => { const e = document.querySelector('#t-ayuda'), q = e.querySelector('h1').innerText; e.querySelectorAll('input.field').forEach(n => { if (!n.value) { n.value = /WhatsApp/.test(q) ? '0981 000 111' : /cédula/i.test(q) ? '1234567' : /llamás/i.test(q) ? 'Zutano Secreto' : /Contanos/.test(q) ? 'Texto Secreto de la persona' : 'Calle Secreta, casa verde'; n.dispatchEvent(new Event('input', { bubbles: true })); } }); });
    const o = await A.$('.oir'); if (o) { await o.click(); leido += (await A.evaluate(() => { const x = window.__leyo.join(' '); window.__leyo = []; return x; })) + ' '; }
    await A.evaluate(() => { const e = document.querySelector('#t-ayuda'), q = e.querySelector('h1').innerText, o = [...e.querySelectorAll('.opt')], k = /departamento/.test(q) ? o.find(x => x.textContent.includes('Central')) : e.querySelector('.opt[data-v=inundada]') || o[0]; if (k && !e.querySelector('.opt.on')) k.click(); }); await A.waitForTimeout(260);
    if (h === await T(A, '#t-ayuda h1')) { const bt = await A.$('#t-ayuda .q .btn:not(.ghost):not([disabled])'); if (bt) await bt.click({ timeout: 1200 }).catch(() => {}); await A.waitForTimeout(200); }
    if (h !== await T(A, '#t-ayuda h1') && !(await A.evaluate(() => document.activeElement && document.activeElement.tagName === 'H1' && !document.querySelector('.oir.on')))) foco = h; }
  await A.click('.oir'); leido += await A.evaluate(() => window.__leyo.join(' ')); ver('llega a la revisión', !!(await A.$('#t-ayuda #send')), await T(A)); ver('nunca lee lo que la persona escribió', !/Secret|1234567|0981/.test(leido) && leido.length > 400, leido.slice(0, 600)); ver('lee los consentimientos', /datos son verdaderos/.test(leido)); ver('al avanzar corta la voz y el foco va al título', foco === true, foco);
  }
  if (toca(2)) {
  const B = await abrir('es', { width: 360, height: 740 }); await voces(B, [['en-US', true]]); await inicio(B, '#ahora'); ver('sin voz en español no aparece el botón', !(await B.isVisible('#t-ahora .oir')));
  const Q = await abrir('pt'); await voces(Q, [['pt-BR', true]]); await inicio(Q, '#ahora'); await Q.click('#t-ahora .oir'); ver('en portugués lee en portugués', await Q.evaluate(() => window.__voz === 'pt-BR' && window.__leyo.length > 3) && /Parar/.test(await T(Q, '#t-ahora .oir')));
  await Q.click('#t-ahora [data-i="0"]'); await Q.waitForTimeout(400); await Q.evaluate(() => { window.__leyo = []; }); if (await Q.$('#t-ahora .oir')) await Q.click('#t-ahora .oir'); ver('lee cada paso', (await Q.evaluate(() => window.__leyo.length)) >= 2, await T(Q, '#t-ahora')); await foto(Q, 'ahora');
  const D = await abrir(); await voces(D, [['es-US', true]]); await D.addInitScript(() => { localStorage['sospy.discreto'] = 'true'; }); await inicio(D, '#ahora'); ver('en modo discreto no hay audio', !(await D.$('.oir')));
  const N = await abrir(); await voces(N, [['es-US', false]]); await inicio(N, '#ahora'); ver('con voz de internet y señal aparece', await N.isVisible('#t-ahora .oir')); await N.context().setOffline(true); await N.waitForTimeout(300); ver('sin señal, la voz de internet se esconde', !(await N.isVisible('#t-ahora .oir')));
  }
  if (toca(3)) {
  const G = await abrir('es', { width: 320, height: 640 }); await voces(G, [['es-US', true]]); await inicio(G); const h0 = await G.$eval('#t-ayuda .big', e => e.getBoundingClientRect().height); await G.click('#burger'); await G.waitForTimeout(300); ver('la opción está en el menú', /Letra grande: desactivado/.test(await T(G, '#mgra'))); await foto(G, 'menu'); await G.click('#mgra'); await G.waitForTimeout(400);
  ver('agranda los botones', (await G.$eval('#t-ayuda .big', e => e.getBoundingClientRect().height)) > h0 * 1.1); await G.reload(); await G.waitForTimeout(2300); ver('queda guardada', await G.evaluate(() => document.documentElement.classList.contains('grande')));
  const sale = []; for (const h of TABS.concat('mapa')) { await irA(G, h); if (!(await ancho(G))) sale.push(h); await foto(G, 'g-' + h); } ver('con letra grande nada se sale en 320', !sale.length, sale);
  await irA(G, 'ayuda'); await G.click('.big.pedir'); await G.waitForTimeout(500); ver('el pedido entra en 320', await ancho(G)); await foto(G, 'g-paso'); await G.click('#t-ayuda .opt'); await G.waitForTimeout(1200); await foto(G, 'g-gps');
  // tocar el mapa marca el mismo punto con letra normal y con letra grande
  const punto = async p => { await p.click('#verCalle'); await p.waitForTimeout(500); const m = await p.$('#calle .calle'); if (!m) return null; await m.scrollIntoViewIfNeeded(); const r = await m.boundingBox(), w = await m.evaluate(e => e.clientWidth); await p.mouse.click(r.x + r.width / 2 + 40, r.y + r.height / 2); await p.waitForTimeout(300); return p.evaluate(() => JSON.stringify([S.F.coords.lat, S.F.coords.lon])).catch(() => 'S no visible'); };
  const H = await abrir('es', { width: 320, height: 640 }); await inicio(H); await H.click('.big.pedir'); await H.waitForTimeout(400); await H.click('#t-ayuda .opt'); await H.waitForTimeout(1200); const a = await punto(G), c = await punto(H); ver('el mapa marca el mismo punto', !!a && a === c, [a, c]);
  const V = await abrir(); await V.addInitScript(() => Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 1 })); await inicio(V); ver('teléfono simple: modo liviano solo', await V.evaluate(() => document.documentElement.classList.contains('liviano') && getComputedStyle(document.querySelector('.card')).backdropFilter === 'none')); await foto(V, 'liviano');
  const P = await abrir('es', { width: 1280, height: 800 }); await inicio(P); await foto(P, 'pc'); ver('en la computadora entra', await ancho(P));
  }
  ver('sin errores en las pantallas', !err.length, err); console.log(mal ? mal + ' MAL' : 'TODO BIEN'); await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.log('ERR', e.message.slice(0, 700)); process.exit(1); });
