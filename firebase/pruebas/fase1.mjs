/* Reglas de la fase 1 contra los emuladores (auth 9099, firestore 8085). Nunca toca datos reales.
   firebase emulators:start --only auth,firestore --project resgatepy   y en otra terminal:   node firebase/pruebas/fase1.mjs */
import { createHash } from 'node:crypto';
import { pedido as armar } from './pedido.mjs';
const AU = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1', FS = 'http://127.0.0.1:8085', RAIZ = 'projects/resgatepy/databases/(default)/documents', DOC = `${FS}/v1/${RAIZ}`;
let ok = 0, mal = 0;
const J = { 'Content-Type': 'application/json' }, espera = async (n, quiero, r) => { const x = await r, si = x.status < 300; if (si === quiero) ok++; else { mal++; console.log('MAL ', n, x.status, (await x.text()).slice(0, 200)); return; } console.log('ok  ', n); };
const post = (u, b, h) => fetch(u, { method: 'POST', headers: { ...J, ...h }, body: JSON.stringify(b) });
const anonima = async () => (await post(`${AU}/accounts:signUp?key=x`, { returnSecureToken: true })).json();
const google = async n => (await post(`${AU}/accounts:signInWithIdp?key=x`, { postBody: `id_token=${encodeURIComponent(JSON.stringify({ sub: n, email: n + '@prueba.test', email_verified: true }))}&providerId=google.com`, requestUri: 'http://localhost', returnSecureToken: true })).json();
const papel = async (u, role) => { if (process.env.PAPEL === 'ficha') { await post('http://127.0.0.1:8085/v1/projects/resgatepy/databases/(default)/documents:commit', { writes: [{ update: { name: 'projects/resgatepy/databases/(default)/documents/staff/' + u.localId, fields: { role: { stringValue: role } } } }] }, { Authorization: 'Bearer owner' }); return u; } await post(`${AU}/projects/resgatepy/accounts:update`, { localId: u.localId, customAttributes: JSON.stringify({ role }) }, { Authorization: 'Bearer owner' });
  const r = await (await post('http://127.0.0.1:9099/securetoken.googleapis.com/v1/token?key=x', { grant_type: 'refresh_token', refresh_token: u.refreshToken })).json(); u.idToken = r.id_token; return u; };
const S = x => ({ stringValue: x }), N = { nullValue: null }, I = x => ({ integerValue: String(x) }), L = a => ({ arrayValue: { values: a.map(S) } }), B = x => ({ booleanValue: x });
const auth = u => u ? { Authorization: 'Bearer ' + (u.idToken || u) } : {};
const leer = (u, p) => fetch(`${DOC}/${p}`, { headers: auth(u) });
const lote = async (u, w) => { const r = await post(`${DOC}:commit`, { writes: w }, auth(u)), c = w.find(x => x.update && /request_limits.[A-Za-z0-9]+$/.test(x.update.name)); if (r.ok && c) usados[c.update.name.split('/').pop()] = +c.update.fields.count.integerValue; return r; };
const hora = (w, ...c) => ({ ...w, updateTransforms: c.map(fieldPath => ({ fieldPath, setToServerValue: 'REQUEST_TIME' })) });
const crear = (p, f) => ({ update: { name: `${RAIZ}/${p}`, fields: f }, currentDocument: { exists: false } });
const cambiar = (p, f) => ({ update: { name: `${RAIZ}/${p}`, fields: f }, updateMask: { fieldPaths: Object.keys(f) }, currentDocument: { exists: true } });
const buscar = (u, col, filtro, lim, padre = '') => post(`${DOC}${padre}:runQuery`, { structuredQuery: { from: [{ collectionId: col }], where: filtro && { fieldFilter: { field: { fieldPath: filtro[0] }, op: 'EQUAL', value: S(filtro[1]) } }, limit: lim } }, auth(u));
const hash = (t, c) => createHash('sha256').update(t + ':' + c).digest('hex');
const usados = {}; let k = 0; const id = () => String(++k).padStart(20, 'r');
const pedido = (u, rid, h, o) => armar(u, rid, h, (usados[u.localId] || 0) + 1, o);

await fetch(`${FS}/emulator/v1/projects/resgatepy/databases/(default)/documents`, { method: 'DELETE' });
const [A, B2, op, adm, falsa, g] = await Promise.all([anonima(), anonima(), google('operador'), google('admin'), anonima(), google('cualquiera')]);
await papel(op, 'operator'); await papel(adm, 'admin'); await papel(falsa, 'admin');
const r1 = id(), h1 = hash('595981000111', 'PY-7VUPK-K9QX-4M2D');
await espera('A guarda su perfil', true, lote(A, [hora(crear('users/' + A.localId, { name: S('Ana Demo'), phone: S('595981000111') }), 'createdAt', 'updatedAt')]));
await espera('A crea pedido, contacto y código en un lote', true, lote(A, pedido(A, r1, h1)));
console.log('— 1. cuenta A y cuenta B');
for (const [n, p] of [['perfil', 'users/' + A.localId], ['pedido', 'help_requests/' + r1], ['contacto', `help_requests/${r1}/private/contact`]]) { await espera('A lee su ' + n, true, leer(A, p)); await espera(`B no lee ${n} de A`, false, leer(B2, p)); await espera(`Google sin papel no lee ${n} de A`, false, leer(g, p));
  console.log('— 2.'); await espera(`visitante no lee ${n}`, false, leer(null, p)); await espera(`anónima con claim de admin no lee ${n}`, false, leer(falsa, p)); }
await espera('B no lista pedidos de A', false, buscar(B2, 'help_requests', ['userId', A.localId], 20)); await espera('A lista los suyos', true, buscar(A, 'help_requests', ['userId', A.localId], 20));
await espera('visitante no lista users', false, leer(null, 'users'));
console.log('— 3. consulta por código');
await espera('visitante no lista status_by_code', false, leer(null, 'status_by_code')); await espera('cuenta anónima tampoco', false, leer(B2, 'status_by_code'));
await espera('con el código correcto lee', true, leer(null, 'status_by_code/' + h1));
const d = await (await leer(null, 'status_by_code/' + h1)).json(); await espera('sólo ve protocolo, estado, nota y fecha', true, { status: Object.keys(d.fields).sort().join() === 'protocol,publicNote,status,updatedAt' ? 200 : 400, text: async () => Object.keys(d.fields).join() });
await espera('con código errado: no encontrado', false, leer(null, 'status_by_code/' + hash('595981000111', 'PY-AAAAA-AAAA-AAAA')));
console.log('— 4. el dueño no cambia lo que no debe');
for (const [n, f] of [['estado', { status: S('resuelto') }], ['userId', { userId: S(B2.localId) }], ['prioridad', { priority: I(1) }], ['responsable', { assignedTo: S('x') }], ['verificación', { verificationStatus: S('verified') }], ['descripción vacía', { description: S(' ') }]]) await espera('A no cambia ' + n, false, lote(A, [hora(cambiar('help_requests/' + r1, f), 'updatedAt')]));
await espera('A corrige la descripción', true, lote(A, [hora(cambiar('help_requests/' + r1, { description: S('Entró más agua') }), 'updatedAt')]));
await espera('A no cambia el contacto ya enviado', false, lote(A, [cambiar(`help_requests/${r1}/private/contact`, { phone: S('595999999999') })])); await espera('A no cambia status_by_code', false, lote(A, [hora(cambiar('status_by_code/' + h1, { status: S('resuelto') }), 'updatedAt')]));
await espera('A no borra el pedido', false, lote(A, [{ delete: `${RAIZ}/help_requests/${r1}` }])); await espera('A no borra su perfil', false, lote(A, [{ delete: `${RAIZ}/users/${A.localId}` }]));
console.log('— crear mal');
{ const r = id(); await espera('el mismo pedido, bien hecho, sí entra', true, lote(B2, pedido(B2, r, hash('1', r)))); }
const no = async (n, u, ...x) => { const r = id(); await espera(n, false, lote(u, pedido(...x.length && x[0].localId ? [x.shift()] : [u], r, hash('1', r), ...x))); };
await no('pedido a nombre de otro', B2, A); await no('pedido que nace resuelto', B2, { x: { status: 'resuelto' } }); await no('pedido con responsable', B2, { x: { assignedTo: 'x' } }); await no('campo de más', B2, { x: { nombre: 'x' } });
await no('descripción enorme', B2, { x: { description: 'x'.repeat(501) } }); await no('contacto de otro', B2, { c: { ownerId: A.localId } }); await no('nota pública inventada', B2, { st: { publicNote: 'ya vamos' } });
console.log('— 20. nada en blanco ni inventado');
for (const [n, o] of [['descripción corta', { x: { description: 'x' } }], ['descripción de espacios', { x: { description: ' '.repeat(30) } }], ['sin situación', { x: { situations: [] } }], ['sin necesidades', { x: { needs: [] } }], ['sin decir quiénes están', { x: { vulnerable: [] } }], ['sin altura del agua', { x: { waterLevel: null } }], ['sin desde cuándo', { x: { since: null } }], ['sin dónde están', { x: { where: null } }],
  ['cero personas', { x: { people: 0 } }], ['más vulnerables que personas', { x: { people: 2, vulnerableCount: 3 } }], ['sin decir si acepta voluntarios', { x: { volunteersOk: undefined } }], ['ciudad vacía', { c: { city: '' } }], ['departamento vacío', { c: { department: '  ' } }], ['dirección vacía', { c: { address: '       x ' } }], ['referencia vacía', { c: { reference: '' } }],
  ['nombre sin apellido', { c: { name: 'Ana' } }], ['teléfono con letras', { c: { phone: 'abc' } }], ['teléfono corto', { c: { phone: '59598' } }], ['cédula con letras', { i: { docNumber: '12A4567' } }], ['CPF corto', { i: { docType: 'cpf', docNumber: '123' } }], ['sin documento', { i: { docNumber: '' } }], ['sin nacionalidad', { i: { nationality: null } }], ['sin país', { i: { country: '' } }],
  ['sin aceptar que es verdad', { c: { acceptedAt: null } }], ['sin aceptar que lo contacten', { c: { contactConsentAt: null } }], ['sin aceptar compartir', { c: { shareConsentAt: 'sí' } }], ['falta alguien y no dice quién', { x: { situations: ['desaparecido'] } }], ['persona que falta sin edad', { x: { situations: ['desaparecido'] }, i: { missing: { name: 'Juan', age: null, seen: 'hoy' } } }]]) await no(n, B2, o);
await espera('con la persona que falta completa sí', true, lote(B2, pedido(B2, id(), hash('3', 'x'), { x: { situations: ['desaparecido'] }, i: { missing: { name: 'Juan Paz', age: 'adulto', seen: 'hoy' } } })));
await espera('pasaporte extranjero sí', true, lote(B2, pedido(B2, id(), hash('4', 'x'), { c: { phone: '5511987654321' }, i: { nationality: 'extranjera', country: 'BR', docType: 'pas', docNumber: 'AB123456' } })));
console.log('— 21. ubicación');
const lug = { lat: -25.31, lon: -57.38, acc: 20, adjusted: false, outside: false, at: new Date() };
for (const [n, o] of [['GPS sin punto', { location: null }], ['GPS impreciso', { location: { ...lug, acc: 900 } }], ['GPS fuera de Paraguay', { location: { ...lug, lat: -34.6, lon: -58.4 } }], ['coordenadas imposibles', { location: { ...lug, lat: 200 } }], ['GPS sin hora', { location: { ...lug, at: null } }], ['GPS sin precisión', { location: { ...lug, acc: null } }], ['ya nace confirmada', { locationVerified: true }], ['a mano con referencia corta', { location: null, locationSource: 'manual', reference: 'Al lado' }], ['origen inventado', { locationSource: 'otro' }]]) await no(n, B2, { c: o });
await no('dice GPS en el pedido y a mano en el contacto', B2, { c: { location: null, locationSource: 'manual' }, x: { locationSource: 'gps' } });
await espera('sin GPS, con dirección y referencia completas, sí', true, lote(B2, pedido(B2, id(), hash('5', 'x'), { c: { location: null, locationSource: 'manual' } })));
await espera('GPS impreciso con el punto marcado en el mapa, sí', true, lote(B2, pedido(B2, id(), hash('6', 'x'), { c: { location: { ...lug, acc: 900, adjusted: true } } })));
console.log('— 22. verificación'); await no('nace confirmado', B2, { x: { verificationStatus: 'verified' } }); await no('nace con quién lo confirmó', B2, { x: { verifiedBy: B2.localId } });
{ const r = id(), w = pedido(B2, r, hash('2', r)); await espera('pedido sin contacto', false, lote(B2, w.filter((_, n) => n !== 1))); await espera('pedido sin identidad', false, lote(B2, w.filter((_, n) => n !== 2))); await espera('contacto sin pedido', false, lote(B2, [w[1]])); await espera('visitante no crea', false, lote(null, w)); await espera('no pisa el código de otro', false, lote(B2, pedido(B2, r, h1))); }
console.log('— 12. el equipo cambia el estado');
const veri = (u, e, por) => [hora(cambiar('help_requests/' + r1, { verificationStatus: S(e), verifiedBy: S(por || u.localId) }), 'verifiedAt', 'updatedAt', 'firstReviewedAt'), cambiar(`help_requests/${r1}/private/contact`, { locationVerified: B(e === 'verified') })];
const ev = (u, e, por) => [hora(cambiar('help_requests/' + r1, { status: S(e) }), 'updatedAt', 'firstReviewedAt'), hora(crear(`help_requests/${r1}/status_history/${'e' + (++k)}`, { status: S(e), publicNote: S('Vamos'), createdBy: S(por || u.localId) }), 'createdAt'), hora(cambiar('status_by_code/' + h1, { status: S(e), publicNote: S('Vamos') }), 'updatedAt')];
await espera('B no cambia el estado', false, lote(B2, ev(B2, 'en_camino'))); await espera('Google sin papel no cambia el estado', false, lote(g, ev(g, 'en_camino'))); await espera('anónima con claim no cambia el estado', false, lote(falsa, ev(falsa, 'en_camino')));
await espera('operador no firma por otro', false, lote(op, ev(op, 'en_camino', adm.localId))); await espera('operador no inventa estados', false, lote(op, ev(op, 'cualquiera'))); await espera('sin confirmar nadie sale', false, lote(op, ev(op, 'en_camino')));
for (const [n, u] of [['el dueño', A], ['otra persona', B2], ['Google sin papel', g]]) await espera(`22 ${n} no confirma`, false, lote(u, veri(u, 'verified'))); await espera('22 operador no firma por otro', false, lote(op, veri(op, 'verified', adm.localId))); await espera('22 resultado inventado', false, lote(op, veri(op, 'cualquiera'))); await espera('22 operador confirma', true, lote(op, veri(op, 'verified')));
await espera('el equipo no cambia el contacto', false, lote(op, [cambiar(`help_requests/${r1}/private/contact`, { phone: S('595999999999') })])); await espera('operador cambia el estado', true, lote(op, ev(op, 'en_camino').map((w, n) => n ? w : hora({ ...w, updateTransforms: undefined }, 'updatedAt'))));
const v = async (n, p, u) => { const x = await (await leer(u, p)).json(); await espera(n, true, { status: x.fields?.status?.stringValue === 'en_camino' ? 200 : 400, text: async () => JSON.stringify(x) }); };
await v('el dueño lo ve', 'help_requests/' + r1, A); await v('por código también', 'status_by_code/' + h1, null);
await espera('el dueño lee el historial', true, leer(A, `help_requests/${r1}/status_history`)); await espera('B no', false, leer(B2, `help_requests/${r1}/status_history`)); await espera('el dueño no escribe historial', false, lote(A, [hora(crear(`help_requests/${r1}/status_history/x`, { status: S('resuelto'), publicNote: S(''), createdBy: S(A.localId) }), 'createdAt')]));
await espera('operador guarda nota interna', true, lote(op, [hora(crear(`help_requests/${r1}/internal_notes/n`, { note: S('x'), createdBy: S(op.localId) }), 'createdAt')])); await espera('el dueño no lee notas internas', false, leer(A, `help_requests/${r1}/internal_notes/n`));
await espera('el operador no borra el código', false, lote(op, [{ delete: `${RAIZ}/status_by_code/${h1}` }])); await espera('el operador no lee perfiles', false, leer(op, 'users/' + A.localId)); await espera('el admin sí', true, leer(adm, 'users/' + A.localId));
console.log('— lista pública');
const pub = x => [hora({ update: { name: `${RAIZ}/public_requests/${r1}`, fields: { type: S('inundada'), status: S('en_camino'), city: S('Areguá'), department: S('Central'), ...x } } }, 'createdAt', 'updatedAt')];
await espera('el dueño no publica', false, lote(A, pub())); await espera('el equipo publica', true, lote(op, pub())); await espera('no entra un teléfono', false, lote(op, pub({ phone: S('595') })));
await espera('visitante lee con límite', true, buscar(null, 'public_requests', null, 50)); await espera('sin límite no', false, buscar(null, 'public_requests'));
console.log('— eliminación y resto');
const del = u => [hora(crear('deletion_requests/' + u.localId, { uid: S(u.localId), status: S('pending') }), 'createdAt')];
await espera('A pide eliminar', true, lote(A, del(A))); await espera('B no pide por otro', false, lote(B2, [hora(crear('deletion_requests/zzz', { uid: S('zzz'), status: S('pending') }), 'createdAt')])); await espera('B no lee el de A', false, leer(B2, 'deletion_requests/' + A.localId)); await espera('A no lo da por hecho', false, lote(A, [cambiar('deletion_requests/' + A.localId, { status: S('done') })])); await espera('admin lo procesa', true, lote(adm, [cambiar('deletion_requests/' + A.localId, { status: S('done') })]));
await espera('colección desconocida: no se lee', false, leer(A, 'otra/x')); await espera('ni se escribe', false, lote(A, [crear('otra/x', { a: S('b') })]));
console.log(`\n${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
