/* Borra la cuenta y los datos de una persona que lo pidió desde la app (deletion_requests).
   Uso:  node eliminar.mjs UID                                  sólo muestra qué se borraría, no toca nada
         node eliminar.mjs UID --borrar admin@equipo.com        borra. No se puede deshacer. */
import { anotar, ahora, auth, CERRADOS, db, enTandas, notasDe, vaciarNota, vaciarPedido } from './comun.mjs';

const [uid, modo, quien] = process.argv.slice(2), borrar = modo === '--borrar', fuera = x => { console.error(x); process.exit(1); };
if (!/^[A-Za-z0-9]{10,128}$/.test(uid || '') || (modo && !borrar) || (borrar && !/@/.test(quien || ''))) fuera('Uso: node eliminar.mjs UID   o   node eliminar.mjs UID --borrar admin@equipo.com');
const pide = await db.doc('deletion_requests/' + uid).get(); if (!pide.exists) fuera('Esa cuenta no pidió que la borren. No se hace nada.');
const cuenta = await auth.getUser(uid).catch(e => { if (e.code === 'auth/user-not-found') return null; throw e; });
const [staff, robot] = await Promise.all([db.doc('staff/' + uid).get(), db.doc('robots/' + uid).get()]);
if (staff.exists || robot.exists || (cuenta && (cuenta.customClaims || {}).role)) fuera('Es una cuenta del equipo o del robot. No se borra con este script.');

const de = async (col, campo) => (await db.collection(col).where(campo, '==', uid).limit(500).get()).docs;
const [pedidos, busquedas, denuncias, avisos, dinero, acuerdos] = await Promise.all([de('help_requests', 'userId'), de('locate_requests', 'uid'), de('reports', 'uid'), de('push', 'uid'), de('donation_ledger', 'helperUid'), de('ally_agreements', 'helperUid')]);
const abiertos = pedidos.filter(x => !CERRADOS.includes(x.get('status')));
if (abiertos.length) fuera('Tiene pedidos abiertos: ' + abiertos.map(x => x.get('protocol')).join(', ') + '. Primero atendelos y cerralos en el panel.');
const ayudante = await db.doc('helpers/' + uid).get();
console.log([`Cuenta: ${cuenta ? 'sí' : 'ya no existe'}`, `Pedidos que quedan sin sus datos: ${pedidos.length}`, `Búsquedas que hizo: ${busquedas.length}`, `Avisos en el teléfono: ${avisos.length}`, `Registro para ayudar: ${ayudante.exists ? 'sí' : 'no'}`,
  `Denuncias que hizo (quedan sin su nombre ni el texto): ${denuncias.length}`, `Donaciones anotadas (queda el monto, sin su nombre): ${dinero.length}`, `Publicaciones como aliado (se borran): ${acuerdos.length}`].join('\n'));
if (!borrar) { console.log('No se borró nada. Para borrar: node eliminar.mjs ' + uid + ' --borrar admin@equipo.com'); process.exit(0); }
await anotar({ action: 'account_deletion', uid, authorizedBy: quien, requests: pedidos.length });
await pide.ref.update({ status: 'in_progress', updatedAt: ahora });
for (const x of pedidos) { await enTandas(await notasDe(x.ref), vaciarNota); const f = await db.doc('feedback/' + x.id).get(); if (f.exists) await f.ref.update({ ownerId: 'eliminado', comment: '' }); }
await enTandas(pedidos, (b, x) => vaciarPedido(b, x.ref, x.data()));
await enTandas([...busquedas, ...avisos], (b, x) => b.delete(x.ref));
await enTandas(denuncias, (b, x) => b.update(x.ref, { uid: 'eliminado', text: '' }));
await enTandas(dinero, (b, x) => b.update(x.ref, { helperUid: 'eliminado', helperName: 'Donante' }));
await enTandas([...new Set(acuerdos.map(x => x.get('allyId')))], (b, x) => b.delete(db.doc('public_allies/' + x)));
await enTandas(acuerdos, (b, x) => b.delete(x.ref));
if (ayudante.exists) await db.recursiveDelete(ayudante.ref);   // con su identidad y su historial
await Promise.all(['users/', 'request_limits/', 'activos/'].map(p => db.doc(p + uid).delete()));
if (cuenta) await auth.deleteUser(uid);
await pide.ref.update({ status: 'done', updatedAt: ahora });
console.log('Listo. La cuenta y sus datos se borraron.');
process.exit(0);
