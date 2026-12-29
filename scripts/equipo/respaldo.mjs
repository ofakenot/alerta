/* Copia toda la base en tu computadora. Sólo lee, no cambia nada.
   Uso:  node respaldo.mjs [carpeta]     sin carpeta usa rescate-respaldos en tu carpeta personal, fuera del repositorio.
   Tiene nombres, teléfonos y documentos reales: no la subas a GitHub ni la mandes por chat. Guardala en un disco cifrado.
   Cada documento es una lectura de la cuota diaria gratuita (50.000). */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { db } from './comun.mjs';
import { DocumentReference, GeoPoint, Timestamp } from 'firebase-admin/firestore';

const base = resolve(process.argv[2] || join(homedir(), 'rescate-respaldos'));
for (let p = base; ; p = dirname(p)) { if (existsSync(join(p, '.git'))) { console.error('Esa carpeta está dentro de un repositorio de Git. Elegí otra, para no publicar datos por error.'); process.exit(1); } if (p === dirname(p)) break; }
const plano = v => v instanceof Timestamp ? { $fecha: v.toDate().toISOString() } : v instanceof GeoPoint ? { $punto: [v.latitude, v.longitude] } : v instanceof DocumentReference ? { $ref: v.path } : Array.isArray(v) ? v.map(plano) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plano(x)])) : v;
const dir = join(base, new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')); mkdirSync(dir, { recursive: true, mode: 0o700 });
let total = 0;
async function coleccion(c) {
  const sale = {};
  for (let ult = null; ;) {   // de a 300, para no cargar todo en memoria de una vez
    let q = c.orderBy('__name__').limit(300); if (ult) q = q.startAfter(ult);
    const s = await q.get(); if (s.empty) break;
    for (const d of s.docs) { const sub = {}; for (const h of await d.ref.listCollections()) sub[h.id] = await coleccion(h); sale[d.id] = { datos: plano(d.data()), ...(Object.keys(sub).length ? { colecciones: sub } : {}) }; total++; }
    ult = s.docs[s.docs.length - 1]; if (s.size < 300) break;
  }
  return sale;
}
for (const c of await db.listCollections()) { const x = await coleccion(c); writeFileSync(join(dir, c.id + '.json'), JSON.stringify(x, null, 1), { mode: 0o600 }); console.log(c.id + ': ' + Object.keys(x).length); }
console.log(`Listo: ${total} documentos en ${dir}`);
process.exit(0);
