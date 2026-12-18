/* Rescate Paraguay — configuración. La comparten la página y el service worker. */
self.CONFIG = {
  alertsEndpoint  : 'alerts.json', // avisos de la DMH; lo actualiza .github/workflows/dmh-avisos.yml
  endpoint        : '',    // POST de pedidos, "estoy bien" y voluntarios (JSON)
  searchEndpoint  : '',    // GET ?q=<nombre o 595...> -> [{ nombre, estado, ts, dep, organismo?, situacion? }]
  vapidKey        : '',    // clave pública VAPID para Web Push (opcional)
  subscribeEndpoint: '',   // opcional: POST { subscription } al activar alertas
  emergencyTel    : '911'
};
