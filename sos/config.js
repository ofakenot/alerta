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
  emergencyTel   : '911',
  /* Colecta. La app no recibe dinero: sólo muestra adónde donar. La opción "Ayudar con dinero"
     aparece cuando hay un enlace https o un alias con titular; si están vacíos no se ve nada. */
  donacion : {
    titulo      : '',   // nombre de la campaña
    enlaces     : [],   // [{ nombre:'Donar con tarjeta o QR', url:'https://…' }]
    alias       : '',   // alias para transferencias bancarias en Paraguay
    titular     : '',   // a nombre de quién está la cuenta: la persona lo tiene que ver igual en su banco
    responsable : '',   // quién administra el dinero
    destino     : '',   // en qué se usa
    rendicion   : ''    // enlace https a las cuentas: cuánto entró y en qué se gastó
  }
};
