/* Arma un pedido completo y válido, como lo manda la app, para las pruebas de reglas. */
import { createHash } from 'node:crypto';
export const RAIZ = 'projects/resgatepy/databases/(default)/documents';
export const sha = x => createHash('sha256').update(x).digest('hex');
const V = x => x === null ? { nullValue: null } : x instanceof Date ? { timestampValue: x.toISOString() } : typeof x === 'string' ? { stringValue: x } : typeof x === 'boolean' ? { booleanValue: x } : typeof x === 'number' ? (Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x }) : Array.isArray(x) ? { arrayValue: { values: x.map(V) } } : { mapValue: { fields: Fs(x) } };
export const Fs = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, V(v)]));
const hora = (w, ...c) => ({ ...w, updateTransforms: c.map(fieldPath => ({ fieldPath, setToServerValue: 'REQUEST_TIME' })) });
const crear = (p, f) => ({ update: { name: `${RAIZ}/${p}`, fields: Fs(f) }, currentDocument: { exists: false } });
export const huellas = (tel = '595981000111', tipo = 'ci', doc = '1234567') => ({ w: sha('w:' + tel), d: sha(`i:${tipo}:${doc}`) });
/* n: número de pedido de la cuenta (1 abre la ventana de 24 h). x, c, i, k, st: cambios en pedido, contacto, identidad, huellas y código.
   Un valor undefined quita el campo. */
export function pedido(u, rid, h, n = 1, { x = {}, c = {}, i = {}, k = {}, st = {} } = {}) {
  const con = { ownerId: u.localId, name: 'Ana Demo', phone: '595981000111', department: 'Central', city: 'Areguá', address: 'Calle 1 casi Calle 2', reference: 'Frente a la capilla', locationSource: 'gps', locationVerified: false,
      location: { lat: -25.31, lon: -57.38, acc: 20, adjusted: false, outside: false, at: new Date() }, consent: 'hoy', acceptedAt: new Date(), contactConsentAt: new Date(), shareConsentAt: new Date(), ...c, whatsapp: c.whatsapp || c.phone || '595981000111' },
    ide = { ownerId: u.localId, nationality: 'paraguaya', country: 'PY', docType: 'ci', docNumber: '1234567', missing: 'no_aplica', network: null, ...i }, z = huellas(con.phone, ide.docType, ide.docNumber), dia = Math.floor(Date.now() / 864e5);
  const suma = q => ({ update: { name: `${RAIZ}/request_limits/${q}_${dia}`, fields: Fs({ lastRequest: rid }) }, updateMask: { fieldPaths: ['lastRequest'] }, updateTransforms: [{ fieldPath: 'count', increment: { integerValue: '1' } }] });
  const cupo = n === 1 ? hora({ update: { name: `${RAIZ}/request_limits/${u.localId}`, fields: Fs({ count: 1, lastRequest: rid }) } }, 'windowStart')
    : { update: { name: `${RAIZ}/request_limits/${u.localId}`, fields: Fs({ count: n, lastRequest: rid }) }, updateMask: { fieldPaths: ['count', 'lastRequest'] } };
  return [
    hora(crear('help_requests/' + rid, { userId: u.localId, protocol: 'RP-AAAA11', type: 'inundada', description: 'Entró agua a la casa', status: 'recibido', city: con.city, department: con.department, priority: 2, urgency: 'alta', assignedTo: null, statusAccessHash: h, closedAt: null,
      situations: ['inundada'], needs: ['agua'], waterLevel: 'rodilla', since: 'hoy', where: 'casa', people: 2, vulnerable: ['no_aplica'], vulnerableCount: 0, sector: 'sen', sectors: ['sen'], volunteersOk: true, verificationStatus: 'pending', verifiedBy: null, verifiedAt: null, locationSource: con.locationSource, ...x }), 'createdAt', 'updatedAt'),
    hora(crear(`help_requests/${rid}/private/contact`, con), 'createdAt'),
    crear(`help_requests/${rid}/private/identity`, ide),
    hora(crear('status_by_code/' + h, { protocol: 'RP-AAAA11', status: 'recibido', publicNote: '', ...st }), 'updatedAt'),
    hora(crear('request_checks/' + rid, { userId: u.localId, whatsappHash: z.w, documentHash: z.d, locationHash: sha('g:' + rid), ...k }), 'createdAt'),
    cupo, suma(z.w), suma(z.d)];
}
