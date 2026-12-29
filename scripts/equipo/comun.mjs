/* Lo que comparten los scripts del administrador. */
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';

export const emulador = !!(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST);
initializeApp({ projectId: 'resgatepy', ...(emulador ? {} : { credential: applicationDefault() }) });
export const auth = getAuth(), db = getFirestore(), ahora = FieldValue.serverTimestamp();
/* el prazo está en un solo lugar: sos/config.js */
export const diasRetencion = () => { const m = readFileSync(new URL('../../sos/config.js', import.meta.url), 'utf8').match(/retencionDias\s*:\s*(\d+)/); if (!m) throw new Error('No encontré retencionDias en sos/config.js'); return +m[1]; };
export const anotar = d => db.collection('audit_logs').add({ ...d, createdAt: ahora });
/* escribe en tandas: Firestore acepta hasta 500 por lote */
export async function enTandas(lista, f) { for (let i = 0; i < lista.length; i += 200) { const b = db.batch(); lista.slice(i, i + 200).forEach(x => f(b, x)); await b.commit(); } }
export const CERRADOS = ['resuelto', 'cerrado'];
/* deja el pedido sin datos de la persona: queda fecha, ciudad, tipo y resultado, para la estadística */
export function vaciarPedido(b, ref, d) {
  b.delete(ref.collection('private').doc('contact')); b.delete(ref.collection('private').doc('identity')); b.delete(db.doc('request_checks/' + ref.id));
  if (d.statusAccessHash) b.delete(db.doc('status_by_code/' + d.statusAccessHash));
  b.update(ref, { userId: 'eliminado', description: '', statusAccessHash: '', anonymizedAt: ahora });
}
export async function notasDe(ref) { return (await ref.collection('internal_notes').get()).docs.concat((await ref.collection('status_history').get()).docs.filter(x => x.get('publicNote'))); }
export const vaciarNota = (b, n) => n.ref.parent.id === 'internal_notes' ? b.delete(n.ref) : b.update(n.ref, { publicNote: '' });
