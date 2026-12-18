/* Rescate Paraguay — configuración. La comparten la página y el service worker. */
self.CONFIG = {
  alertsEndpoint : 'alerts.json', // avisos de la DMH; lo actualiza .github/workflows/dmh-avisos.yml
  apiUrl         : '',  // servidor (Supabase): https://<proyecto>.supabase.co — vacío = sólo este teléfono
  apiKey         : '',  // clave pública (anon) del servidor; nunca la clave de servicio
  vapidKey       : '',  // clave pública VAPID para Web Push
  googleClientId : '',  // ID de cliente OAuth de Google (origen autorizado: el dominio del sitio)
  emergencyTel   : '911'
};
