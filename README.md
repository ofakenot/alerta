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
| `alertsEndpoint` | GET → `[{ region, hazard, level, desde, texto }]` |
| `endpoint` | POST JSON de cada registro (`type`: `pedido` · `estoy_bien` · `voluntario`) |
| `vapidKey` | clave pública VAPID para Web Push |
| `subscribeEndpoint` | opcional: POST `{ dep, subscription }` al activar alertas |
| `demoMode` | `true` sin `alertsEndpoint` = datos de ejemplo con banner amarillo |

> **No divulgar con `demoMode: true`.** Un aviso falso en una emergencia destruye la
> confianza en la primera hora.

`region` acepta el nombre o la clave del departamento (`asuncion`, `alto-parana`,
`presidente-hayes`, `neembucu`…). Al cambiar archivos, subí `VERSION` en `sos/sw.js`.

Las frases de apoyo en guaraní (`sos/data.js`, `SITS[].gn`) deben revisarse con un
hablante nativo antes del lanzamiento.
