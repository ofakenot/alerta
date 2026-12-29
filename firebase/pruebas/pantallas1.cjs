/* Recorre las pantallas de la fase 1 en navegadores separados contra los emuladores. Sirve el repo en http://localhost:8099 */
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
  const foto = (p, n) => p.screenshot({ path: `/tmp/n1/f1-${n}.png` });

  const A = await abrir(); await A.goto(URL0); await A.waitForSelector('#splash', { state: 'detached' }); await A.waitForTimeout(300);
  const Z = await abrir('es', 'sin'); await Z.goto(URL0); await Z.waitForSelector('#splash', { state: 'detached' }); await Z.waitForTimeout(300); await foto(Z, 'puerta'); ver('la pantalla de permisos aparece primero', await Z.isVisible('#puerta'), await T(Z, '#puerta'));
  ver('sin permisos: el 911 a mano', !!(await Z.$('#puerta a[href="tel:911"]'))); await Z.click('#puerta [data-p=ahora]'); await Z.waitForTimeout(400); ver('sin permisos: la guía de peligro abre', !(await Z.isVisible('#puerta')) && (await T(Z, '#t-ahora', 80)).length > 5);
  await Z.click('#t-ahora .back').catch(() => {}); await Z.evaluate(() => location.hash = 'ayuda'); await Z.waitForTimeout(400); ver('21 negar el permiso no traba: se puede seguir', !!(await Z.$('#puerta [data-p=seguir]')), await T(Z, '#puerta', 900)); await foto(Z, 'negado');
  await Z.click('#puerta [data-p=seguir]'); await Z.waitForTimeout(300); await Z.click('.big.pedir'); await Z.waitForTimeout(500); await Z.click('#t-ayuda .opt'); await Z.waitForTimeout(900); ver('21 GPS negado: ofrece escribir la dirección', /escribir la dirección/.test(await T(Z)), await T(Z)); await foto(Z, 'gps-negado'); await Z.click('#t-ayuda .opt[data-v=manual]'); await Z.waitForTimeout(300);
  const avanza = async (p, hasta) => { for (let i = 0; i < 12; i++) { const h = await T(p, '#t-ayuda h1'); if (hasta.test(h)) return; if (/departamento/.test(h)) await p.click('#t-ayuda .opt:has-text("Central")'); else await p.click('#t-ayuda .opt'); await p.waitForTimeout(450); } };
  await avanza(Z, /dirección/); await Z.fill('#in', '     '); await Z.click('#go'); ver('20 dirección con espacios no pasa', /dirección completa/.test(await T(Z, '#t-ayuda #err'))); await Z.fill('#in', 'Ruta 1 km 20, barrio San José'); await Z.click('#go'); await Z.waitForTimeout(300); await Z.fill('#in', 'Al lado'); await Z.click('#go'); ver('21 sin GPS pide una referencia más larga', /Sin GPS necesitamos/.test(await T(Z, '#t-ayuda #err')) && await Z.inputValue('#in') === 'Al lado', await T(Z)); await foto(Z, 'referencia'); await Z.fill('#in', '');
  await llenar(Z); ver('21 el pedido sin GPS se envía', /quedó registrado/.test(await T(Z)), await T(Z));
  { const l = async c => (await (await fetch(DOC + '/' + c, { headers: OW })).json()).documents, z = (await l('help_requests'))[0], c = (await l('help_requests/' + z.name.split('/').pop() + '/private')).find(x => /contact$/.test(x.name)).fields; ver('21 a mano, sin confirmar, con dirección', c.locationSource.stringValue === 'manual' && c.locationVerified.booleanValue === false && /Ruta 1/.test(c.address.stringValue) && 'nullValue' in c.location, c); ver('22 nace sin confirmar', z.fields.verificationStatus.stringValue === 'pending'); }
  await fetch(FS + '/emulator/v1/projects/resgatepy/databases/(default)/documents', { method: 'DELETE' });
  ver('con permisos entra directo', !(await A.$('#puerta')) || await A.$eval('#puerta', e => e.hidden));
  for (const h of ['ahora', 'guia', '911', 'mapa', 'alertas']) { await A.evaluate(h => location.hash = h, h); await A.waitForTimeout(350); ver('13 #' + h + ' abre sin cuenta', (await T(A, '#t-' + (h === '911' ? '911' : h), 60)).length > 5 && !(await A.$('#lreg')), h); }
  ver('13 nada de eso creó una cuenta', !(await uid(A)), await uid(A));
  await A.evaluate(() => location.hash = 'ayuda'); await A.waitForTimeout(300); await foto(A, 'inicio'); await A.click('.big.pedir'); await A.waitForTimeout(500);
  ver('pedir ayuda no muestra Google ni formulario previo', !(await A.$('#gbtn')) && /Dónde estás/.test(await T(A)), await T(A)); await foto(A, 'gps');
  await llenar(A); const cod = await A.$eval('.code.largo', e => e.textContent).catch(() => ''); await foto(A, 'confirma');
  ver('confirma con código largo', /^PY-[A-HJKMNP-Z2-9]{5}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/.test(cod), [cod, await T(A)]); ver('quedó registrado', /quedó registrado/.test(await T(A)), await T(A));
  const priv1 = async c => ((await (await fetch(DOC + '/' + c, { headers: OW })).json()).documents || []);
  const u1 = await uid(A), lee = async c => (await (await fetch(DOC + '/' + c, { headers: OW })).json()).documents || [];
  const hr = await lee('help_requests'), rid = hr[0] && hr[0].name.split('/').pop(), todo = JSON.stringify([hr, await lee('users'), await lee('status_by_code'), await lee(`help_requests/${rid}/private`)]);
  ver('un pedido, un perfil y un código guardados', hr.length === 1 && (await lee('users')).length === 1 && (await lee('status_by_code')).length === 1, todo.slice(0, 300)); ver('el código no está en el servidor', !todo.includes(cod.slice(3)));
  ver('pedido sin nombre, teléfono ni documento', !/Ana Demo|595981000111|1234567|plaza/.test(JSON.stringify(hr)), JSON.stringify(hr).slice(0, 500));

  { const c = (await priv1(`help_requests/${rid}/private`)).find(x => /contact$/.test(x.name)).fields; ver('21 con GPS: punto, precisión y hora', c.locationSource.stringValue === 'gps' && !!c.location.mapValue.fields.at.timestampValue && !!c.location.mapValue.fields.acc && !!c.shareConsentAt.timestampValue, c); }
  // cuenta con correo y contraseña
  const err1 = async (p, x) => { for (const [k, v] of Object.entries(x)) await p.fill('#' + k, v); await p.click('#sheet button[type=submit]'); await p.waitForTimeout(250); };
  await A.click('[data-guardar]'); ver('5 el WhatsApp del pedido ya viene puesto', await A.inputValue('#gtel') === '0981 000 111'); await foto(A, 'guardar');
  await err1(A, { co: 'no-es-correo', cl: '0981000111', cl2: 'x' }); ver('5 errores campo a campo, sin borrar', /nombre@ejemplo/.test(await T(A, '#e-co')) && /número de celular/.test(await T(A, '#e-cl')) && /no son iguales/.test(await T(A, '#e-cl2')) && await A.inputValue('#co') === 'no-es-correo', await T(A, '#sheet')); await foto(A, 'errores');
  await err1(A, { co: 'ana@prueba.test', cl: 'corta', cl2: 'corta' }); ver('5 mínimo 8 caracteres', /8 caracteres/.test(await T(A, '#e-cl')));
  await A.click('[data-ver]'); ver('5 mostrar contraseña', await A.$eval('#cl', e => e.type) === 'text');
  await err1(A, { co: ' Ana@Prueba.test ', cl: 'clave-de-prueba', cl2: 'clave-de-prueba' }); await A.waitForTimeout(1200);
  ver('5 guardar mantiene el uid', await uid(A) === u1 && /guardada/.test(await T(A, '#sheet')), [u1, await uid(A), await T(A, '#sheet')]); await A.click('#okC');
  const us = (await lee('users'))[0].fields; ver('5 perfil: correo y número, sin verificar', us.email.stringValue === 'ana@prueba.test' && us.whatsappNormalized.stringValue === '595981000111' && us.emailVerified.booleanValue === false && us.phoneVerified.booleanValue === false && !!us.accountSavedAt.timestampValue, us);
  ver('5 la contraseña no quedó en ningún lado', !JSON.stringify([await lee('users'), await A.evaluate(() => ({ ...localStorage }))]).includes('clave-de-prueba'));
  const oob = async () => ((await (await fetch(AU + '/emulator/v1/projects/resgatepy/oobCodes', { headers: OW })).json()).oobCodes || []).filter(x => !viejos.has(x.oobCode)); ver('5 no se mandó ningún correo', !(await oob()).length, await oob());
  await A.reload(); await A.waitForTimeout(1500); await A.click('[data-v=mis]'); await A.waitForTimeout(900); await foto(A, 'mis'); ver('5 y conserva el pedido', /RP-/.test(await T(A, '#mlist')), await T(A));

  const C = await abrir(); await C.goto(URL0); await C.waitForSelector('#splash', { state: 'detached' }); await C.waitForTimeout(300); await C.click('.big.pedir'); await C.waitForTimeout(500); const u2 = await uid(C); await C.click('#t-ayuda .back'); await C.click('[data-v=mis]'); await C.waitForTimeout(500);
  await C.click('[data-guardar]'); await err1(C, { gtel: '0982 333 444', co: 'ana@prueba.test', cl: 'otra-clave-1', cl2: 'otra-clave-1' }); await C.waitForTimeout(700); const y = await T(C, '#sheet'); ver('5 correo repetido: avisa, no mezcla ni cuenta nada', /Ya existe una cuenta/.test(y) && !/Ana Demo|RP-/.test(y) && await uid(C) === u2, y); await foto(C, 'existe');
  await C.click('#yaE'); await err1(C, { cl: 'otra-clave' }); await C.waitForTimeout(700); ver('6 contraseña errada no muestra nada', /no coinciden/.test(await T(C, '#e-gen')) && await uid(C) === u2, await T(C, '#sheet')); await foto(C, 'entrar');
  await C.click('#colv'); const pide = async c => { await err1(C, { co: c }); await C.waitForTimeout(600); return T(C, '#e-gen'); }; const g1 = await pide('nadie@prueba.test'); ver('6 espera entre envíos', await C.$eval('#fol button', e => e.disabled)); await foto(C, 'olvide');
  await C.evaluate(() => localStorage.removeItem('sospy.mailT')); await C.click('#ovol'); await C.click('#colv'); const g2 = await pide('ana@prueba.test'); ver('6 mismo mensaje exista o no el correo', g1 === g2 && /Si el correo está registrado/.test(g1), [g1, g2]);
  const cod2 = (await oob()).filter(x => x.requestType === 'PASSWORD_RESET').pop(); ver('6 sólo salió el correo de la cuenta real', cod2 && cod2.email === 'ana@prueba.test' && (await oob()).length === 1, await oob());
  await C.goto(URL0 + '?mode=resetPassword&oobCode=' + cod2.oobCode); await C.waitForTimeout(1000); await err1(C, { cl: 'clave-nueva-1', cl2: 'clave-nueva-1' }); await C.waitForTimeout(700); ver('6 contraseña nueva', /cambió/.test(await T(C, '#sheet')), await T(C, '#sheet')); await C.click('#okC'); await C.waitForTimeout(300);
  await err1(C, { co: 'ana@prueba.test', cl: 'clave-de-prueba' }); await C.waitForTimeout(600); ver('6 la vieja ya no sirve', /no coinciden/.test(await T(C, '#e-gen')), await T(C, '#sheet')); await err1(C, { cl: 'clave-nueva-1' }); await C.waitForTimeout(1600);
  ver('6 otro teléfono, misma cuenta y pedido', await uid(C) === u1 && /RP-/.test(await T(C, '#mlist')), await T(C)); ver('6 y el perfil', await C.evaluate(() => { const m = JSON.parse(localStorage['sospy.me']); return m.nombre === 'Ana Demo' && m.telIn === '0981000111' && m.cc === '595'; }), await C.evaluate(() => localStorage['sospy.me']));

  const D = await abrir(); await D.goto(URL0); await D.waitForSelector('#splash', { state: 'detached' }); await D.waitForTimeout(300); const cons = async c => { await D.click('[data-v=codigo]'); await D.fill('#tel', '0981 000 111'); await D.fill('#code', c); await D.click('#go'); await D.waitForTimeout(700); return T(D); };
  const m1 = await cons('PY-AAAAA-AAAA-AAAA'); await foto(D, 'codigo'); ver('3 código errado: error genérico', /No encontramos un pedido con esos datos/.test(m1), m1); await D.click('#t-ayuda .back');
  const m2 = await cons(cod.toLowerCase().replace(/-/g, ' ')); await foto(D, 'consulta'); ver('3 código correcto: sólo el estado', /RP-.*Registrado/.test(m2) && !/Ana|plaza|0981|Areguá|Mi casa/.test(m2), m2); ver('3 no crea una cuenta', !(await uid(D)));

  const P = await abrir('es', { width: 1280, height: 900 }); await P.goto('http://localhost:8099/sos/admin.html'); await P.fill('#u', 'equipo@prueba.test'); await P.fill('#p', 'prueba123'); await P.click('#f button'); await P.waitForTimeout(1500);
  ver('panel: aparece el pedido nuevo', /RP-/.test(await T(P, '#tbl')), await T(P, '#app')); await P.click('[data-ped]'); await P.waitForTimeout(900); const f0 = await T(P, '.det', 4000); ver('14 panel: el contacto está oculto', !/Ana Demo|plaza|981 000|1.234.567/.test(f0) && !!(await P.$('#verc')), f0); await foto(P, 'panel-oculto'); await P.click('#verc'); await P.waitForTimeout(1300); const f1 = await T(P, '.det', 4000); ver('panel: ficha con contacto', /Ana Demo/.test(f1) && /plaza/.test(f1), f1); ver('14 y quedó anotado', (await lee('contact_access_logs')).length === 1); await foto(P, 'panel');
  await P.click('.det [data-e=en_camino]'); await P.waitForTimeout(300); ver('22 sin confirmar nadie sale', /Primero confirmá/.test(await T(P, '#verr')), await T(P, '#verr')); await P.fill('#vint', 'Confirmó todo'); await P.click('[data-v=verified]'); await P.waitForTimeout(1500); ver('22 confirmado, con quién y cuándo', /Confirmado · vos/.test(await T(P, '#sver')), await T(P, '#sver')); await foto(P, 'panel-confirmado');
  await P.fill('#npub', 'Salió un equipo'); await P.fill('#nint', 'dato interno'); await P.click('.det [data-e=en_camino]'); await P.waitForTimeout(900); ver('panel: guardó', !(await P.$('.det')), await T(P, '#ferr'));
  await A.click('#mlist [data-i]'); await A.waitForTimeout(100); await A.click('#t-ayuda .back'); await A.waitForTimeout(700); await A.click('#mlist [data-i]'); await A.waitForTimeout(800); const a2 = await T(A); await foto(A, 'detalle');
  ver('12 el estado nuevo se ve en Mis pedidos', /en camino/.test(a2) && /Salió un equipo/.test(a2) && !/dato interno/.test(a2), a2); await D.click('#otraC'); await D.waitForTimeout(700); const d2 = await T(D); ver('12 y con el código', /En camino/.test(d2) && /Salió un equipo/.test(d2), d2);
  await A.click('#t-ayuda .back'); await A.waitForTimeout(500); await A.click('#t-ayuda .back'); await A.click('.mine'); await A.waitForTimeout(1500); await foto(A, 'pedido'); ver('12 y en la tarjeta del pedido', /La ayuda está en camino/.test(await T(A)) && (await T(A, '#t-ayuda', 2000)).includes(cod), await T(A));

  // en portugués, sin acceso al correo
  const H = await abrir('pt'); await H.goto(URL0 + '?cuenta=entrar'); await H.waitForTimeout(1200); await H.click('#colv'); await H.click('#osin'); ver('6 sin acceso al correo: código y equipo', /código/.test(await T(H, '#sheet')) && /equipe/.test(await T(H, '#sheet')), await T(H, '#sheet')); await foto(H, 'sin-pt');
  // sin señal: queda en el teléfono y sale solo
  const K = await abrir(); await K.goto(URL0); await K.waitForSelector('#splash', { state: 'detached' }); await K.waitForTimeout(300); await K.click('.big.pedir'); await K.waitForTimeout(400); const antes = (await lee('help_requests')).length; await K.context().setOffline(true); await llenar(K);
  ver('sin señal: avisa que está guardado', /Sin conexión/.test(await T(K)), await T(K)); await K.context().setOffline(false); await K.waitForTimeout(2500); ver('al volver la señal se envía solo, una vez', (await lee('help_requests')).length === antes + 1 && /quedó registrado/.test(await T(K)), await T(K));
  ver('sin errores en las pantallas', !err.length, err); console.log(mal ? mal + ' MAL' : 'TODO BIEN'); await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.log('ERR', e.message.slice(0, 700)); process.exit(1); });
