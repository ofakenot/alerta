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
  /* Colecta. La app no recibe dinero: sólo muestra adónde donar, sin pedir cuenta.
     Mientras no haya cuentas ni enlaces, #donar muestra la pantalla de prueba (no se puede donar) y la
     opción no aparece en el inicio. Con el primer enlace o cuenta completa, la prueba desaparece sola. */
  donacion : {
    titulo      : 'Ayudá a las familias afectadas por las inundaciones',
    destino     : 'Muchas familias pierden todo cuando sube el agua. Tu aporte ayuda a que vuelvan a empezar.',
    foto        : 'img/colecta.jpg',
    enlaces     : [],   // [{ nombre:'Donar con tarjeta', url:'https://…' }]
    cuentas     : [],   // [{ nombre:'Transferencia en Paraguay', titular:'…', datos:[['Banco','…'],['Alias','…']], copiar:'…' }]
    responsable : '',   // quién administra el dinero
    rendicion   : ''    // enlace https a las cuentas: cuánto entró y en qué se gastó
  }
};
