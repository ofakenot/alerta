# Papeles del equipo

El panel muestra los pedidos nuevos sólo a cuentas con el papel `admin` u `operator`. El papel se da desde tu computadora, con este script.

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
