/* Rescate Paraguay — configuración. La comparten la página y el service worker. */
self.CONFIG = {
  alertsEndpoint  : '',    // GET -> [{ region, hazard, level, desde, texto }]
  endpoint        : '',    // POST de pedidos, "estoy bien" y voluntarios (JSON)
  vapidKey        : '',    // clave pública VAPID (base64url) para Web Push
  subscribeEndpoint: '',   // opcional: POST { dep, subscription } al activar alertas
  emergencyTel    : '911',
  demoMode        : true   // true + sin alertsEndpoint = datos de ejemplo con banner amarillo.
                           // NUNCA divulgar la app en este estado.
};
