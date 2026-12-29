/* Rescate Paraguay — envía las notificaciones con la app cerrada.
   Entra a Firebase con una cuenta propia que, según las reglas, sólo puede leer estados/, publico/, public_requests/ y push/:
   no ve teléfonos, documentos ni ubicaciones. Este registro es público: nunca imprimir datos de personas. */
import { createECDH } from 'node:crypto';
import { Firestore, Timestamp } from '@google-cloud/firestore';
import grpc from '@grpc/grpc-js';
import webpush from 'web-push';
import { crearNucleo } from './nucleo.mjs';
import { casoPublico } from './textos.mjs';

const E = process.env, MINUTOS = +(E.MINUTOS || 340), PROYECTO = 'resgatepy', API = E.FIREBASE_API_KEY;
const EMU = E.FIRESTORE_EMULADOR, REF = { Referer: 'https://opro.ac/', 'Content-Type': 'application/json' };
let ses = null;
async function post(url, body) {
  const r = await fetch(url, { method: 'POST', headers: REF, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Firebase Auth: ' + ((j.error && j.error.message) || r.status));
  return j;
}
async function token() {
  if (EMU) return E.ROBOT_TOKEN;
  if (ses && ses.vence > Date.now() + 300e3) return ses.id;
  if (ses) {
    const j = await post(`https://securetoken.googleapis.com/v1/token?key=${API}`, { grant_type: 'refresh_token', refresh_token: ses.ref });
    ses = { id: j.id_token, ref: j.refresh_token, uid: j.user_id, vence: Date.now() + j.expires_in * 1000 };
  } else {
    const j = await post(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API}`, { email: E.ROBOT_CORREO, password: E.ROBOT_CLAVE, returnSecureToken: true });
    ses = { id: j.idToken, ref: j.refreshToken, uid: j.localId, vence: Date.now() + j.expiresIn * 1000 };
  }
  return ses.id;
}
const uidDe = t => JSON.parse(Buffer.from(t.split('.')[1], 'base64url')).sub;

const creds = grpc.credentials.combineChannelCredentials(grpc.credentials.createSsl(),
  grpc.credentials.createFromMetadataGenerator((_, cb) => token().then(t => { const m = new grpc.Metadata(); m.set('authorization', 'Bearer ' + t); cb(null, m); }, cb)));

async function main() {
  // la clave privada tiene que ser la pareja de la pública del sitio: si no, los teléfonos rechazan todo
  const par = createECDH('prime256v1'); par.setPrivateKey(Buffer.from(E.VAPID_PRIVADA.trim(), 'base64url'));
  if (par.getPublicKey('base64url') !== E.VAPID_PUBLICA) throw new Error('VAPID_PRIVADA no es la pareja de la clave pública del sitio');
  console.log('claves de notificación: correctas');
  webpush.setVapidDetails('https://opro.ac/rescate/', E.VAPID_PUBLICA, E.VAPID_PRIVADA.trim());
  const t0 = await token(), uid = uidDe(t0);
  const db = new Firestore(EMU ? { projectId: PROYECTO, host: EMU, ssl: false, customHeaders: { Authorization: 'Bearer ' + t0 } }
    : { projectId: PROYECTO, sslCreds: creds });
  const yo = db.doc('robots/' + uid), marca = await yo.get(), hasta = marca.get('hasta');
  // sin marca, o si estuvo parado más de 2 horas, no se mandan avisos viejos
  const desde = Math.max(hasta ? hasta.toMillis() : Date.now(), Date.now() - 2 * 3600e3);
  let enviados = 0, fallas = 0;
  let clima = marca.get('clima') || '';
  const N = crearNucleo({ desde, clima, async enviar(id, sub, aviso) {
    try { await webpush.sendNotification(sub, JSON.stringify(aviso), { TTL: 3600, urgency: 'high', timeout: 15000 }); enviados++; }
    catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await db.doc('push/' + id).delete().catch(() => {});   // ese teléfono ya no recibe
      else { fallas++; console.log('envío falló, código', e.statusCode || 'red'); }
    }
  } });
  const caer = e => { console.error('escucha cortada:', e.code, e.details || ''); process.exit(1); };
  // primero las suscripciones; recién después, los cambios
  await new Promise(ok => db.collection('push').where('tema', 'in', ['pedido', 'voluntario', 'clima']).onSnapshot(s => {
    s.docChanges().forEach(c => N.sub(c.doc.id, c.type === 'removed' ? null : c.doc.data())); ok(); }, caer));
  const corte = new Date(Date.now() - 2 * 3600e3).toISOString();
  db.collection('estados').where('actualizado', '>', corte).onSnapshot(s => s.docChanges().forEach(c => {
    if (c.type !== 'removed') N.estado(c.doc.id, c.doc.data(), c.doc.updateTime.toMillis()); }), caer);
  const corte6 = new Date(Date.now() - 6 * 3600e3).toISOString();   // los cortes se juntan en seis horas
  db.collection('publico').where('actualizado', '>', corte6).onSnapshot(s => s.docChanges().forEach(c => {
    if (c.type === 'removed') N.quitar(c.doc.id); else N.publico(c.doc.id, c.doc.data(), c.doc.updateTime.toMillis()); }), caer);
  /* pedidos nuevos ya revisados por el equipo: versión pública, sin nombre ni contacto. Se avisa una sola vez por pedido */
  db.collection('public_requests').where('updatedAt', '>', Timestamp.fromMillis(Date.now() - 6 * 3600e3)).onSnapshot(s => s.docChanges().forEach(c => {
    if (c.type === 'removed') N.quitar(c.doc.id); else N.publico(c.doc.id, casoPublico(c.doc.data()), c.doc.createTime.toMillis()); }), caer);
  const oidos = new Map();   // un oído por pedido con avisos activados; se cierran cuando el teléfono se da de baja
  const oir = () => {
    const hs = N.hashes;
    for (const [h, fin] of oidos) if (!hs.has(h)) { fin(); oidos.delete(h); }
    for (const h of hs) if (!oidos.has(h)) oidos.set(h, db.doc('status_by_code/' + h).onSnapshot(d => { if (d.exists) N.codigo(h, d.data(), d.updateTime.toMillis()); }, caer));
  };
  oir();
  console.log('escuchando;', N.suscripciones, 'suscripciones');
  const vivo = () => yo.update(clima ? { hasta: Timestamp.now(), clima } : { hasta: Timestamp.now() });
  const tiempo = async () => {   // los avisos de la DMH que publica el otro robot (dmh-avisos.yml)
    try {
      const r = await fetch(E.AVISOS_URL + '?t=' + Date.now(), { signal: AbortSignal.timeout(15000) }); if (!r.ok) return;
      const antes = clima; clima = await N.clima(await r.json()); if (clima !== antes) await vivo();
    } catch (e) { console.log('no se pudieron leer los avisos del tiempo'); }
  };
  await tiempo(); await vivo();
  const fin = Date.now() + MINUTOS * 60e3; let k = 0;
  while (Date.now() < fin) {
    await new Promise(r => setTimeout(r, +(E.PASO || 10000)));
    oir(); await N.repartir(); await N.vecinos();
    if (k % 12 === 0) await tiempo();   // cada 2 minutos
    if (++k % 30 === 0) { await vivo(); console.log(new Date().toISOString(), 'suscripciones', N.suscripciones, 'enviados', enviados, 'fallas', fallas); }
  }
  await vivo();
  console.log('fin del turno; enviados', enviados, 'fallas', fallas);
  process.exit(0);
}
main().catch(e => { console.error(String(e.message || e).slice(0, 200)); process.exit(1); });
