/* Recupera una cuenta cuando la persona no tiene acceso a su correo. Lo corre el administrador, después de que un operador
   llamó al WhatsApp registrado y confirmó quién es. Genera un enlace para crear una contraseña nueva: se manda a mano a ese WhatsApp.
   Uso:  node recuperar.mjs correo@de-la-cuenta.com RP-XXXXXX operador@equipo.com admin@equipo.com */
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

const [correo, protocolo, operador, admin] = process.argv.slice(2);
if (!correo || !/^RP-[A-Z0-9]{6}$/.test(protocolo || '') || !operador || !admin) {
  console.error('Uso: node recuperar.mjs correo@cuenta.com RP-XXXXXX operador@equipo.com admin@equipo.com'); process.exit(1);
}
initializeApp({ projectId: 'resgatepy', ...(process.env.FIREBASE_AUTH_EMULATOR_HOST ? {} : { credential: applicationDefault() }) });
const auth = getAuth(), db = getFirestore(), u = await auth.getUserByEmail(correo);
const suyo = await db.collection('help_requests').where('protocol', '==', protocolo).where('userId', '==', u.uid).limit(1).get();
if (suyo.empty) { console.error('Ese pedido no es de esa cuenta. No se generó ningún enlace.'); process.exit(1); }
const perfil = await db.doc('users/' + u.uid).get(), contacto = await suyo.docs[0].ref.collection('private').doc('contact').get();
// primero queda anotado quién verificó y quién autorizó; sin ese registro no hay enlace
await db.collection('audit_logs').add({ action: 'password_recovery', uid: u.uid, protocol: protocolo, verifiedBy: operador, authorizedBy: admin, createdAt: FieldValue.serverTimestamp() });
const enlace = await auth.generatePasswordResetLink(correo, { url: 'https://opro.ac/rescate/?cuenta=entrar' });
const w = contacto.get('whatsapp'), w2 = perfil.get('whatsapp');
console.log('Mandá este enlace SÓLO al WhatsApp del pedido: +' + w);
if (w2 && w2 !== w) console.log('ATENCIÓN: el WhatsApp de la cuenta (+' + w2 + ') es distinto. Confirmá los dos antes de mandar nada.');
console.log(enlace);
