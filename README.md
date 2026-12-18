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

## Configuración — `sos/config.js`

| Clave | Uso |
|---|---|
| `alertsEndpoint` | avisos `[{ id, region, hazard, level, desde, texto, fuente }]`. Por defecto `alerts.json` (DMH). |
| `apiUrl` / `apiKey` | servidor (pensado para Supabase: `POST {apiUrl}/rest/v1/rpc/<función>`, clave pública). Vacío = la app guarda todo sólo en el teléfono. |
| `vapidKey` | clave pública VAPID para Web Push |

### Funciones que la app espera del servidor (`sos/api.js`)

| Función | Recibe | Devuelve |
|---|---|---|
| `submit_record` | `{ p }` pedido (`type:'pedido'`) | `{ token }` |
| `case_login` | `{ id, tel }` | `{ token, estado, situacion, ts, actualizado }` |
| `case_status` | `{ id, tel, token }` | `{ estado: recibido·derivado·en_atencion·ayudado, actualizado, sector }` |
| `mark_helped` | `{ id, tel, token, por: persona·voluntario }` | `{ ok }` |
| `register_volunteer` | `{ p }` voluntario con documento | `{ token }` |
| `region_cases` | `{ dep }` | pedidos con `visibleVoluntarios` y prioridad > 1: `[{ id, nombre (sólo nombre de pila), ciu, dep, ppl, needs, sits, ts, estado }]` |
| `volunteer_contact` | `{ id, vol, token }` | `{ tel }` (registrar quién lo pidió) |
| `search_people` | `{ q }` | `[{ nombre, estado, ts, dep, organismo?, situacion? }]` — nunca ubicación ni documento |
| `push_subscribe` | `{ sub }` | — |

Documento por país: `nacionalidad`, `pais`, `docTipo` (`ci`, `cpf`, `rg`, `dni`, `pas`…), `doc`.

## Avisos de la Dirección de Meteorología (DMH)

La DMH no publica un feed (RSS/CAP/JSON) de avisos, por eso
`scripts/dmh_avisos.py` lee https://www.meteorologia.gov.py/avisos/ y genera
`sos/alerts.json`. El workflow `.github/workflows/dmh-avisos.yml` lo corre cada 10
minutos y hace commit si cambia (requiere Actions habilitado; se puede correr a mano
con *Run workflow*). Si la DMH cambia el HTML, el parser deja de encontrar avisos:
revisar el log del workflow.

**Notificaciones:** la app avisa al abrirse y, en Android con la app instalada, con
Periodic Background Sync (Chrome decide la frecuencia). Para avisar con la app
cerrada en todos los dispositivos (incluido iPhone con la app instalada) hace falta
Web Push: un servidor con claves VAPID que envíe el push cuando cambie `alerts.json`.

## Localizar a un conocido

La pantalla consulta `search_people`. Sin backend muestra que la búsqueda se activa
cuando la app esté conectada al sistema de los organismos. El público sólo ve estado
(bien / pidió ayuda), hora y departamento.

## Términos, contactos y guía

- Términos y privacidad en `sos/data.js` (`TERMS`). **Deben pasar por revisión
  legal** antes del lanzamiento.
- Contactos (`CONTACTS`): se muestran con sigla de color. Para usar el logo de un
  organismo, agregá `logo: 'icons/org/xxx.png'` **sólo con autorización** del
  organismo, para no aparentar ser un canal oficial.
- Guía: tarjetas plegables; cada item admite `img`, `alt` y `credit` (licencia).
  PDF descargable en `sos/guia-rescate-paraguay.pdf`.

Al cambiar archivos, subí `VERSION` en `sos/sw.js`.

Las frases de apoyo en guaraní (`sos/data.js`, `SITS[].gn`) deben revisarse con un
hablante nativo antes del lanzamiento.
