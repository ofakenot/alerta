/* Prueba los scripts del administrador SÓLO contra los emuladores, con datos inventados.
   Necesita npm install en scripts/equipo. */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8085'; process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'; delete process.env.GOOGLE_APPLICATION_CREDENTIALS;
const { auth, db, emulador, diasRetencion } = await import('../../scripts/equipo/comun.mjs'); if (!emulador) throw new Error('sólo emuladores');
let mal = 0; const ver = (n, x, d) => { if (!x) mal++; console.log(x ? 'ok  ' : 'MAL ', n, x ? '' : JSON.stringify(d)); };
const corre = (s, ...a) => { const r = spawnSync(process.execPath, [new URL('../../scripts/equipo/' + s, import.meta.url).pathname, ...a], { encoding: 'utf8', env: process.env }); return { t: r.stdout + r.stderr, ok: r.status === 0 }; };
const hace = d => new Date(Date.now() - d * 864e5), hay = async p => (await db.doc(p).get()).exists;
const dias = diasRetencion(), sufijo = Date.now().toString(36), A = 'personaprueba' + sufijo, B = 'otrapersona' + sufijo, J = 'jefaprueba' + sufijo;
const pedido = async (id, uid, status, cerrado) => { const r = db.doc('help_requests/' + id), h = 'h' + id; await r.set({ userId: uid, protocol: 'RP-' + id.slice(0, 6), status, closedAt: cerrado, description: 'Vive con su mamá', city: 'Luque', statusAccessHash: h }); await r.collection('private').doc('contact').set({ name: 'Ana Demo', phone: '595981000111' }); await r.collection('private').doc('identity').set({ docNumber: '1234567' }); await r.collection('internal_notes').doc('n').set({ note: 'Habló Ana' }); await db.doc('status_by_code/' + h).set({ protocol: 'x' }); await db.doc('request_checks/' + id).set({ userId: uid }); };
await pedido('VIEJO1' + sufijo, A, 'cerrado', hace(dias + 5)); await pedido('NUEVO1' + sufijo, A, 'resuelto', hace(dias - 5)); await pedido('ABIER1' + sufijo, B, 'en_camino', null);
await auth.createUser({ uid: A }); await auth.createUser({ uid: J }); await auth.setCustomUserClaims(J, { role: 'admin' }); await db.doc('users/' + A).set({ name: 'Ana Demo' }); await db.doc('helpers/' + A).set({ displayName: 'Ana' }); await db.doc(`helpers/${A}/private/identity`).set({ docNumber: '1' });
await db.doc('push/' + sufijo).set({ uid: A }); await db.doc('donation_ledger/' + sufijo).set({ helperUid: A, helperName: 'Ana Demo', amount: 5 }); for (const u of [A, B, J]) await db.doc('deletion_requests/' + u).set({ uid: u, status: 'pending' });
const con = id => hay(`help_requests/${id + sufijo}/private/contact`);

let r = corre('retencion.mjs'); ver('retención sin confirmar no borra', r.ok && /No se borró nada/.test(r.t) && await con('VIEJO1'), r.t); ver('y no muestra nombres ni teléfonos', !/Ana|595981/.test(r.t), r.t);
r = corre('retencion.mjs', '--borrar'); ver('retención exige decir quién autoriza', !r.ok && await con('VIEJO1'), r.t);
r = corre('retencion.mjs', '--borrar', 'admin@prueba.test'); const v = (await db.doc('help_requests/VIEJO1' + sufijo).get()).data(); ver('retención borra lo vencido', r.ok && !(await con('VIEJO1')) && !(await hay(`help_requests/VIEJO1${sufijo}/private/identity`)) && v.description === '' && v.userId === 'eliminado' && v.city === 'Luque' && !(await hay('status_by_code/hVIEJO1' + sufijo)) && !(await hay(`help_requests/VIEJO1${sufijo}/internal_notes/n`)), [r.t, v]);
ver('y deja lo que está en plazo y lo abierto', await con('NUEVO1') && await con('ABIER1')); r = corre('retencion.mjs'); ver('no vuelve a contar lo ya borrado', /: 0 pedidos/.test(r.t), r.t);

r = corre('eliminar.mjs', 'nadiepidioesto1'); ver('no borra a quien no lo pidió', !r.ok && /no pidió/.test(r.t), r.t); r = corre('eliminar.mjs', J, '--borrar', 'admin@prueba.test'); ver('no borra al equipo', !r.ok && /del equipo/.test(r.t) && !!(await auth.getUser(J)), r.t); r = corre('eliminar.mjs', B, '--borrar', 'admin@prueba.test'); ver('no borra con un pedido abierto', !r.ok && /pedidos abiertos/.test(r.t) && await con('ABIER1'), r.t);
r = corre('eliminar.mjs', A); ver('eliminar sin confirmar no toca nada', r.ok && /No se borró nada/.test(r.t) && await hay('users/' + A), r.t);
r = corre('eliminar.mjs', A, '--borrar', 'admin@prueba.test'); const l = (await db.doc('donation_ledger/' + sufijo).get()).data(); ver('eliminar borra cuenta y datos', r.ok && !(await hay('users/' + A)) && !(await hay('helpers/' + A)) && !(await hay(`helpers/${A}/private/identity`)) && !(await hay('push/' + sufijo)) && !(await con('NUEVO1')) && l.helperName === 'Donante' && l.amount === 5 && await auth.getUser(A).then(() => false, () => true), r.t);
ver('queda anotado y marcado como hecho', (await db.doc('deletion_requests/' + A).get()).get('status') === 'done' && (await db.collection('audit_logs').where('uid', '==', A).get()).size === 1);

r = corre('respaldo.mjs', new URL('../', import.meta.url).pathname + 'copia'); ver('respaldo no se guarda dentro del repositorio', !r.ok && /repositorio/.test(r.t), r.t);
const dir = mkdtempSync(join(tmpdir(), 'respaldo-')); r = corre('respaldo.mjs', dir); const sub = readdirSync(dir)[0], hr = sub && JSON.parse(readFileSync(join(dir, sub, 'help_requests.json'), 'utf8')); ver('respaldo completo, con lo privado', r.ok && hr['ABIER1' + sufijo].colecciones.private.contact.datos.name === 'Ana Demo', r.t);
console.log(mal ? mal + ' MAL' : 'TODO BIEN'); process.exit(mal ? 1 : 0);
