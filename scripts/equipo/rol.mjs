/* Da o quita un papel a una cuenta del equipo. Se corre a mano, en la computadora del administrador.
   Uso:  node rol.mjs correo@ejemplo.com admin | operator | auditor | ninguno
   Necesita la clave de la cuenta de servicio en GOOGLE_APPLICATION_CREDENTIALS. Nunca subir esa clave al repositorio. */
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const [correo, papel] = process.argv.slice(2);
if (!correo || !['admin', 'operator', 'auditor', 'ninguno'].includes(papel)) {
  console.error('Uso: node rol.mjs correo@ejemplo.com admin|operator|auditor|ninguno'); process.exit(1);
}
initializeApp({ projectId: 'resgatepy', ...(process.env.FIREBASE_AUTH_EMULATOR_HOST ? {} : { credential: applicationDefault() }) });
const auth = getAuth(), u = await auth.getUserByEmail(correo), c = { ...(u.customClaims || {}) };
if (papel === 'ninguno') delete c.role; else c.role = papel;
await auth.setCustomUserClaims(u.uid, c);
await auth.revokeRefreshTokens(u.uid);   // la sesión vieja no conserva el papel anterior
console.log('Listo. La cuenta tiene que cerrar la sesión y volver a entrar. Papel:', c.role || 'ninguno');
