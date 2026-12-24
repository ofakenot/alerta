/* Qué se avisa y a quién. Sin datos personales: el texto se ve con el teléfono bloqueado.
   Nunca promete que alguien llega: sólo cuenta lo que se marcó en la app. */
export function avisoPersona(d) {
  const k = d.estado + '/' + (d.por || '');
  const T = {
    'en_atencion/voy': ['Un voluntario va en camino', 'Tiene tu número: atendé si te llama. Si la situación empeora, llamá al 911.'],
    'en_atencion/libre': ['El voluntario no puede ir', 'Tu pedido volvió a la lista para que lo tome otra persona. Si es urgente, llamá al 911.'],
    'en_atencion/voluntario': ['Un voluntario vio tu pedido', 'Tiene tu número y te puede llamar o escribir.'],
    'en_atencion/organismo': ['Alguien ya se ocupa de tu pedido', 'Abrí la app para ver el estado.'],
    'derivado/organismo': ['Ya avisamos a un organismo', 'Mantené el teléfono libre y con batería: te pueden llamar.'],
    'ayudado/voluntario': ['Ya te ayudaron?', 'Un voluntario avisó que ya te ayudó. Abrí la app y confirmalo.'],
    'ayudado/organismo': ['Tu pedido se cerró', 'Si todavía necesitás ayuda, abrí la app o llamá al 911.']
  }[k];
  return T ? { title: T[0], body: T[1], url: '#pedido', tag: 'pedido' } : null;
}
/* un pedido está libre si es nuevo, si la persona lo reabrió o si el voluntario avisó que no puede ir */
export const libre = d => d.estado === 'recibido' || (d.estado === 'en_atencion' && d.por === 'libre');
export function avisoVoluntario(dep, casos) {
  const n = casos.length, ciu = [...new Set(casos.map(c => c.ciu).filter(Boolean))].slice(0, 3).join(', ');
  return { title: n > 1 ? `${n} pedidos de ayuda en ${dep}` : `Pedido de ayuda en ${dep}`,
    body: (ciu ? ciu + '. ' : '') + 'Abrí la app para verlo.', url: '#voluntario', tag: 'voluntario' };
}
/* sólo servicios de notificaciones conocidos: la dirección la escribe el teléfono y no se da por buena */
const HOSTS = [/^fcm\.googleapis\.com$/, /\.push\.apple\.com$/, /^updates\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
export function subValida(s) {
  try {
    const u = new URL(s.endpoint);
    return u.protocol === 'https:' && !u.port && !u.username && HOSTS.some(h => h.test(u.hostname))
      && typeof s.keys.p256dh === 'string' && typeof s.keys.auth === 'string';
  } catch (_) { return false; }
}
