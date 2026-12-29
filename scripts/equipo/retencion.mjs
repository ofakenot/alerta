/* Borra los datos personales de pedidos cerrados hace más del plazo (retencionDias en sos/config.js).
   Uso:  node retencion.mjs                                     sólo muestra cuántos serían, no toca nada
         node retencion.mjs --borrar admin@equipo.com           borra. No se puede deshacer: hacé antes un respaldo. */
import { anotar, CERRADOS, db, diasRetencion, enTandas, notasDe, vaciarNota, vaciarPedido } from './comun.mjs';

const [modo, quien] = process.argv.slice(2), borrar = modo === '--borrar';
if ((modo && !borrar) || (borrar && !/@/.test(quien || ''))) { console.error('Uso: node retencion.mjs   o   node retencion.mjs --borrar admin@equipo.com'); process.exit(1); }
const dias = diasRetencion(), limite = new Date(Date.now() - dias * 864e5);
const viejos = (await db.collection('help_requests').where('closedAt', '<', limite).orderBy('closedAt').limit(1000).get()).docs.filter(x => CERRADOS.includes(x.get('status')) && !x.get('anonymizedAt'));
const busquedas = (await db.collection('locate_requests').where('updatedAt', '<', limite).orderBy('updatedAt').limit(1000).get()).docs.filter(x => x.get('status') === 'closed');
console.log(`Plazo: ${dias} días. Cerrados antes del ${limite.toISOString().slice(0, 10)}: ${viejos.length} pedidos y ${busquedas.length} búsquedas de personas.`);
viejos.slice(0, 20).forEach(x => console.log('  ' + x.get('protocol'), x.get('closedAt').toDate().toISOString().slice(0, 10)));
if (viejos.length > 20) console.log('  y otros ' + (viejos.length - 20));
if (!borrar) { console.log('No se borró nada. Para borrar: node retencion.mjs --borrar admin@equipo.com'); process.exit(0); }
await anotar({ action: 'retention', days: dias, requests: viejos.length, locates: busquedas.length, authorizedBy: quien });   // primero el registro
for (const x of viejos) { await enTandas(await notasDe(x.ref), vaciarNota); const f = await db.doc('feedback/' + x.id).get(); if (f.exists) await f.ref.update({ ownerId: 'eliminado', comment: '' }); }
await enTandas(viejos, (b, x) => vaciarPedido(b, x.ref, x.data()));
await enTandas(busquedas, (b, x) => b.delete(x.ref));
console.log('Listo. Queda sólo la estadística, sin datos de las personas.' + (viejos.length === 1000 ? ' Puede haber más: corré el script de nuevo.' : ''));
process.exit(0);
