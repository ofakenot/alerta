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
/* estados de los pedidos nuevos. La nota pública no se copia: el aviso se ve con el teléfono bloqueado */
export function avisoEstado(d) {
  const T = { en_revision: ['Tu pedido está en revisión', 'Si es urgente, no esperes: llamá al 911.'],
    equipo_asignado: ['Tu pedido tiene un equipo asignado', 'Mantené el teléfono libre y con batería: te pueden llamar.'],
    en_camino: ['La ayuda está en camino', 'Atendé si te llaman. Si la situación empeora, llamá al 911.'],
    resuelto: ['Tu pedido figura como resuelto', 'Si todavía necesitás ayuda, abrí la app o llamá al 911.'],
    cerrado: ['Tu pedido se cerró', 'Si todavía necesitás ayuda, abrí la app o llamá al 911.'] }[d.status];
  return T ? { title: T[0], body: T[1], url: '#pedido', tag: 'pedido' } : null;
}
/* un pedido está libre si es nuevo, si la persona lo reabrió o si el voluntario avisó que no puede ir */
export const libre = d => d.estado === 'recibido' || (d.estado === 'en_atencion' && d.por === 'libre');
export function avisoVoluntario(dep, casos) {
  const n = casos.length, ciu = [...new Set(casos.map(c => c.ciu).filter(Boolean))].slice(0, 3).join(', ');
  return { title: n > 1 ? `${n} pedidos de ayuda en ${dep}` : `Pedido de ayuda en ${dep}`,
    body: (ciu ? ciu + '. ' : '') + 'Abrí la app para verlo.', url: '#voluntario', tag: 'voluntario' };
}
/* aviso del tiempo de la DMH: uno por emisión, para todos los departamentos juntos. La etiqueta es la misma
   que usa la app abierta: si llegan los dos, el teléfono muestra uno solo. */
export function avisoClima(lista) {
  const a = lista[0], regs = [...new Set(lista.map(x => x.region))];
  const h = { inundacion: 'Inundación', lluvia: 'Lluvia intensa', viento: 'Viento fuerte', tormenta: 'Tormenta' }[a.hazard] || 'Aviso';
  return { title: `${h} · ${regs.length > 2 ? regs.length + ' departamentos' : regs.join(/^I/.test(regs[1]) ? ' e ' : ' y ')}`,
    body: String(a.texto || '').slice(0, 300), url: '#alertas', tag: 'dmh-' + a.desde, ids: lista.map(x => x.id).filter(Boolean) };
}
/* corte o inundación contados por los pedidos de la app: no es un aviso oficial y el texto lo dice */
export const VECINOS = {
  luz: { sits: ['sinluz'], t: 'Falta de luz', b: 'Vecinos avisaron en la app que están sin luz. No es un aviso oficial de la ANDE. No toques cables caídos.' },
  agua: { sits: ['sinagua'], t: 'Falta de agua', b: 'Vecinos avisaron en la app que están sin agua. No es un aviso oficial de la ESSAP. Guardá agua limpia si todavía tenés.' },
  inundacion: { sits: ['inundada', 'aislado'], t: 'Inundación', b: 'Vecinos avisaron en la app que entró agua o que están aislados. Si el agua sube donde estás, andá a un lugar alto y llamá al 911.' }
};
export function avisoVecinos(tipo, dep, ciudades) {
  const v = VECINOS[tipo], ciu = ciudades.slice(0, 3).join(', ');
  return { title: `${v.t} en ${dep}`, body: (ciu ? ciu + '. ' : '') + v.b, url: '#ahora', tag: `vecinos-${tipo}-${dep}` };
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
/* public_requests/ con la forma de publico/: libre mientras no tenga equipo */
export const casoPublico = d => ({ estado: ['recibido', 'en_revision'].includes(d.status) ? 'recibido' : 'en_atencion', actualizado: '', dep: d.department, ciu: d.city, sits: [] });
/* modo discreto: no cuenta de qué se trata */
export const DISCRETO = { title: 'Tenés una novedad', body: 'Abrí la app para verla.', url: '#pedido', tag: 'pedido' };
