/* Rescate Paraguay — configuración. La comparten la página y el service worker. */
self.CONFIG = {
  alertsEndpoint : 'alerts.json', // avisos de la DMH; lo actualiza .github/workflows/dmh-avisos.yml
  firebase : {                    // proyecto resgatepy (claves públicas; las reglas protegen los datos)
    apiKey    : 'AIzaSyDYTjsNAVV0nGrTZsVBCqLKtYgYvA4iHZE',
    projectId : 'resgatepy',
    senderId  : '586284054528',
    appId     : '1:586284054528:web:f4b9ec91750a5b897ec0e5'
  },
  googleClientId : '586284054528-eqj93v7tee39b88g8cephqsme7afb68m.apps.googleusercontent.com',
  googleOrigins  : ['https://ofakenot.github.io'], // deben figurar en Google Cloud > Clientes > Orígenes de JavaScript
  vapidKey       : 'BN9YcgvRL8u1KVuHMKjA4QiijDqk8J8cmQz1SjgreZkzWBxyB5KS5a5orcyJiyBkE8BDZEM6HCOBZRvAsjori3E',
  emergencyTel   : '911'
};
