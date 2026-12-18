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
