# Monitor de Lluvias y Vientos — Paraguay

Mapa interactivo de lluvia y viento por departamento, con alertas para las
próximas 12 horas.

- **Datos:** [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), modelos globales
  ECMWF / GFS / ICON. Sin API key.
- **Malla:** 306 puntos (~0,35° ≈ 35 km) recortados a la frontera, interpolados
  por IDW.
- **Capas:** lluvia (mm/h), ráfagas (km/h), flechas de viento, slider de 24 h.
- **Umbrales de alerta:** lluvia 10 / 20 / 35 mm/h — ráfagas 50 / 70 / 90 km/h.
  Se configuran en `RAIN_TH` y `GUST_TH` dentro del archivo.

Archivo único, sin dependencias ni build.

> Referencia operativa, no oficial. Los avisos válidos son los de la
> [DMH / DINAC](https://www.meteorologia.gov.py/avisos/).

---

# Rescate Paraguay (`/sos`)

PWA ciudadana para la emergencia climática. **Intermediario**: registra, clasifica y
deriva al organismo responsable (SEN, ANDE, ESSAP, 911). No responde pedidos, no
despacha rescates y no reemplaza al 911.

- **Mapa:** el mismo motor de este monitor (Mercator, zoom, satélite GOES, lluvia y
  ráfagas) con una capa de avisos agregados por departamento. Nunca muestra
  coordenadas individuales. En 2G / ahorro de datos arranca sin pronóstico.
- **Pestañas:** Ayuda (inicio; flujo estilo typebot, una pregunta por pantalla:
  "Pedir ayuda", "Estoy bien", "Quiero ayudar") · Mapa · Alertas · Guía.
- **Navegación:** `sos/tabbar.js`, port en JS puro del componente React
  Liquid Glass Tab Bar (misma física y capas, sin build).
- **Situación:** admite varias opciones. El pedido va al organismo de la de mayor
  prioridad (`sector`); todas van en `sits` / `sitLabels`.
- **Offline:** service worker + fila en IndexedDB + Background Sync.

## Servidor — Firebase (proyecto `resgatepy`)

La app habla con Firestore y Firebase Auth **por REST** (`sos/api.js`), sin el SDK: el SDK
pesa unos 180 KB comprimidos y esto pesa unos pocos KB, que es lo que importa en 2G.
`sos/config.js` sólo lleva claves públicas; lo que protege los datos son las reglas
(`firebase/firestore.rules`, publicadas en la consola).

| Clave de `config.js` | Uso |
|---|---|
| `alertsEndpoint` | avisos de la DMH (`alerts.json`) |
| `firebase` | `apiKey`, `projectId`, `senderId`, `appId` del app web |
| `googleClientId` | cliente OAuth que crea Firebase al activar el acceso con Google |
| `vapidKey` | certificado push web (Cloud Messaging) |

**Sesión:** anónima apenas se envía algo, y si la persona entra con Google se vincula
esa misma cuenta, así no pierde lo ya enviado.

### Colecciones

| Colección | Qué guarda | Quién lee |
|---|---|---|
| `pedidos/{id}` | el pedido completo, con ubicación y documento | la persona y el equipo |
| `activos/{uid}` | el pedido abierto de cada cuenta; las reglas no dejan tener dos | la persona y el equipo |
| `estados/{sha256(id:tel)}` | estado del pedido | quien tenga el código y el número |
| `publico/{id}` | nombre de pila, ciudad, personas y necesidades | voluntarios registrados |
| `contacto/{id}` | teléfono de la persona | voluntarios, y queda registro en `accesos/` |
| `busqueda/{sha256}/casos/{id}` | para "Localizar a un conocido" | quien sepa el nombre o el número |
| `voluntarios/{uid}`, `perfiles/{uid}` | registro y perfil | su dueño y el equipo |
| `seguridad/{id}` | reportes; se publican sólo los aprobados | todos, una vez aprobados |
| `push/{id}` | suscripciones de alertas | el robot, con la cuenta de servicio |
| `staff/{uid}` | quién entra al panel | — |

La ubicación exacta y el documento **nunca** salen de `pedidos/`.

**Cierre:** cuando la persona toca "Ya me ayudaron", en una sola escritura el pedido pasa a
`ayudado`, se borran `publico/` y `contacto/` y se libera `activos/`. Queda en el panel como
historial. Si quien avisa es un voluntario, sale de la lista pero la persona tiene que
confirmarlo; si dice que no, vuelve a aparecer.

Cada pedido y cada voluntario llevan además `_ficha`, un mapa con los datos ya
formateados (Persona, Contacto, Lugar…), que queda primero en la consola de Firestore.
Lo arma `sos/ficha.js`, el mismo código que usa el panel.

`red` guarda la IP de quien envió y la zona aproximada del proveedor. La da
[GeoJS](https://www.geojs.io/) (datos GeoLite de MaxMind), sólo para quien aceptó los
términos que lo explican (`terminos`). Es mejor esfuerzo: si no responde en 1,5 s el
pedido sale igual, con `red: null`. **No sirve para ubicar a una persona.**

### Ubicación

Es obligatoria para pedir ayuda: sin permiso no se puede seguir. Si el teléfono no logra
ubicarse (`gpsFalla`) se elige de la lista. La persona confirma el punto en un dibujo de
Paraguay (`geo.js`, sin red) y, si quiere, lo corrige sobre las calles de OpenStreetMap, que
se cargan sólo cuando lo pide. `sectores` lista todos los servicios que corresponden al pedido.

### Registro de personas y eliminar cuenta

`opro.database/{uid}` guarda una ficha corta por cuenta que aceptó los términos: nombre, número,
dirección, ciudad, departamento y si pidió ayuda o es voluntaria. Sólo la leen la propia persona y
el equipo. "Eliminar mi cuenta" (Mi perfil) borra esa ficha, el perfil, el registro de voluntario,
los reportes y el usuario de Firebase Auth; los pedidos quedan sin datos personales.

### Publicar una versión

Subir `VERSION` en `sos/sw.js`. El teléfono baja todos los archivos juntos y la página se recarga sola.

### Panel del equipo — `sos/admin.html`

**Piden ayuda** (por urgencia y estado, con ficha y cambio de estado) y **Quieren ayudar**
(voluntarios, qué ofrecen y a quién contactaron) van separados; aparte, los reportes de
seguridad con moderación. Se actualiza solo cada minuto y trae sólo lo que cambió. Entra con usuario y contraseña (Firebase Auth; el usuario
`opro` es `opro@rescate.py`).

Para habilitar a alguien: crear el usuario en **Authentication > Users > Add user**,
entrar una vez en el panel —que muestra su `uid`— y crear a mano en Firestore el
documento `staff/{uid}` con el campo `nombre`.

## Datos de la Dirección de Meteorología (DMH)

La DMH no publica ningún feed (RSS/CAP/JSON), por eso tres scripts leen el HTML y
dejan el resultado en archivos estáticos que la app consume. El workflow
`.github/workflows/dmh-avisos.yml` los corre cada 10 minutos y hace commit si algo
cambia (requiere Actions habilitado; se puede correr a mano con *Run workflow*).

| script | lee | escribe | se ve en |
|---|---|---|---|
| `scripts/dmh_avisos.py` | `/avisos/` | `sos/alerts.json` | mapa, badge, "Avisos vigentes" |
| `scripts/dmh_clima.py` | portada | `sos/clima.json` | tarjeta del tiempo y próximos días |
| `scripts/dmh_rios.py` | `/nivel-rio/index{automatica,convencional}.php` | `sos/rios.json` | "Nivel de los ríos" |

Los dos últimos corren con `continue-on-error`: si la DMH cambia el HTML el archivo
anterior queda como está y la app sigue mostrando el último dato bueno. Si el parser
deja de encontrar datos, revisar el log del workflow. La app guarda la última copia
en `localStorage`, así que sin señal igual muestra el último tiempo y nivel leídos.

**Notificaciones:** la app avisa al abrirse y, en Android con la app instalada, con
Periodic Background Sync (Chrome decide la frecuencia). Para avisar con la app
cerrada en todos los dispositivos (incluido iPhone con la app instalada) hace falta
Web Push: un servidor con claves VAPID que envíe el push cuando cambie `alerts.json`.

## Localizar a un conocido

La pantalla usa `busqueda/`. Sin backend muestra que la búsqueda se activa
cuando la app esté conectada al sistema de los organismos. El público sólo ve estado
(bien / pidió ayuda), hora y departamento.

## Términos, contactos y guía

- Términos y privacidad en `sos/data.js` (`TERMS`). **Deben pasar por revisión
  legal** antes del lanzamiento.
- Contactos (`CONTACTS`): `logo` apunta a `sos/icons/org/`; el origen de cada archivo está en
  `sos/icons/org/FUENTES.md`. **Conviene pedir autorización** a cada organismo: el logo no debe
  aparentar que la app es un canal oficial.
- Guía: tarjetas plegables; cada item admite `img`, `alt` y `credit` (licencia).
  PDF descargable en `sos/guia-rescate-paraguay.pdf`.

Al cambiar archivos, subí `VERSION` en `sos/sw.js`.

Las frases de apoyo en guaraní (`sos/data.js`, `SITS[].gn`) deben revisarse con un
hablante nativo antes del lanzamiento.
