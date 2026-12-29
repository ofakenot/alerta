# Papeles del equipo

El panel muestra los pedidos nuevos sólo a cuentas con un papel. El papel se da desde tu computadora, con este script.

- `admin`: todo. Aprueba a quienes ayudan, revisa denuncias, bloquea y publica el resumen del dinero.
- `operator`: atiende pedidos, confirma por teléfono, asigna y firma movimientos de dinero.
- `auditor`: sólo mira. No abre contactos ni cambia nada.

Usá una cuenta de Google con **verificación en dos pasos** activada (myaccount.google.com > Seguridad). El panel tiene un botón para entrar con Google. La app no puede comprobar si los dos pasos están activados: revisalo vos en cada cuenta del equipo antes de darle un papel.

1. En la consola de Firebase, abrí Configuración del proyecto > Cuentas de servicio y tocá **Generar nueva clave privada**.
2. Guardá el archivo **fuera** de esta carpeta, por ejemplo en `C:\claves\rescate.json`. No lo subas a GitHub ni lo mandes por chat.
3. En esta carpeta, instalá la dependencia una sola vez: `npm install`
4. Indicá dónde está la clave.
   - PowerShell: `$env:GOOGLE_APPLICATION_CREDENTIALS="C:\claves\rescate.json"`
   - Mac o Linux: `export GOOGLE_APPLICATION_CREDENTIALS=~/claves/rescate.json`
5. Dá el papel: `node rol.mjs correo@ejemplo.com admin`
6. Cerrá la sesión del panel y volvé a entrar.

Para quitar el papel: `node rol.mjs correo@ejemplo.com ninguno`

# Recuperar una cuenta sin acceso al correo

1. Un operador llama al WhatsApp registrado en el pedido y confirma el número de pedido (`RP-XXXXXX`) y datos que sólo sabe quien lo hizo. Nunca se pide la contraseña ni el código de acceso.
2. El administrador corre: `node recuperar.mjs correo@de-la-cuenta.com RP-XXXXXX operador@equipo.com admin@equipo.com`
3. El script anota la autorización en `audit_logs` y muestra un enlace para crear una contraseña nueva.
4. El enlace se manda a mano, sólo al WhatsApp del pedido.

# Respaldo

`node respaldo.mjs` copia toda la base en `rescate-respaldos`, en tu carpeta personal. Sólo lee. La copia tiene datos reales: no la subas a GitHub ni la mandes por chat. Hacé una por semana y siempre antes de borrar algo.

# Plazo para guardar contactos

`node retencion.mjs` muestra cuántos pedidos cerrados pasaron el plazo (`retencionDias` en `sos/config.js`). No toca nada. Para borrar sus datos personales: `node retencion.mjs --borrar admin@equipo.com`. No se puede deshacer.

# Borrar la cuenta de alguien que lo pidió

1. En el panel, pestaña **Borrar datos**, copiá el código de la cuenta.
2. `node eliminar.mjs CODIGO` muestra qué se borraría.
3. `node eliminar.mjs CODIGO --borrar admin@equipo.com` lo borra y lo anota en `audit_logs`.

No borra cuentas del equipo, ni a quien no lo pidió, ni a quien tiene un pedido abierto.
