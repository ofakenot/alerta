/* Decide los envíos a partir de los cambios. No sabe de Firestore ni de la red: así se puede probar. */
import { avisoEstado, avisoClima, avisoPersona, avisoVecinos, avisoVoluntario, libre, subValida, VECINOS, DISCRETO } from './textos.mjs';

export function crearNucleo({ enviar, desde, clima = '', espera = 10 * 60e3, minimo = 3, ventana = 6 * 3600e3, reloj = Date.now }) {
  /* pedidos por situación: id -> { uid, dep, ciu, tipos, ms } con la hora en que se vio por primera vez */
  const casos = new Map(), avisado = new Map();
  const subs = new Map(), vistos = new Map(), cola = new Map(), ultimo = new Map();
  /* true sólo la primera vez que se ve ese cambio, y sólo si es posterior al último arranque */
  const nuevo = (id, d, ms) => {
    const k = [d.estado, d.por || '', d.actualizado].join('|');
    if (vistos.get(id) === k) return false;
    vistos.set(id, k);
    return ms > desde;
  };
  return {
    sub(id, d) { if (d && subValida(d.sub)) subs.set(id, d); else { subs.delete(id); cola.delete(id); ultimo.delete(id); } },
    async estado(id, d, ms) {
      if (!nuevo('e:' + id, d, ms)) return;
      const a = avisoPersona(d); if (!a) return;
      await Promise.all([...subs].filter(([, s]) => s.tema === 'pedido' && s.uid === d.uid).map(([k, s]) => enviar(k, s.sub, a)));
    },
    /* pedidos de la fase 1: el teléfono guardó el hash de su pedido y se escucha sólo ese estado */
    async codigo(hash, d, ms) {
      if (!nuevo('c:' + hash, { estado: d.status, por: d.publicNote, actualizado: ms }, ms)) return;
      const a = avisoEstado(d); if (!a) return;
      await Promise.all([...subs].filter(([, s]) => s.tema === 'pedido' && s.hash === hash).map(([k, s]) => enviar(k, s.sub, s.discreto ? DISCRETO : a)));
    },
    get hashes() { return new Set([...subs.values()].filter(s => s.tema === 'pedido' && /^[0-9a-f]{64}$/.test(s.hash || '')).map(s => s.hash)); },
    publico(id, d, ms) {
      const n = nuevo('p:' + id, d, ms), sits = Array.isArray(d.sits) ? d.sits : [];
      const tipos = Object.keys(VECINOS).filter(k => VECINOS[k].sits.some(s => sits.includes(s)));
      if (tipos.length && typeof d.dep === 'string' && !casos.has(id)) casos.set(id, { uid: d.uid, dep: d.dep, ciu: d.ciu, tipos, ms });
      if (!libre(d)) { for (const q of cola.values()) q.delete(id); return; }   // ya lo tomó alguien
      if (!n) return;
      for (const [k, s] of subs) if (s.tema === 'voluntario' && s.dep === d.dep && s.uid !== d.uid) {
        if (!cola.has(k)) cola.set(k, new Map());
        cola.get(k).set(id, d);
      }
    },
    /* lista = sos/alerts.json. Devuelve la emisión ya avisada, para recordarla en el próximo turno.
       La primera vez (sin marca) sólo se anota: no se avisa algo que ya estaba. */
    async clima(lista) {
      if (!Array.isArray(lista)) return clima;
      const l = lista.filter(a => a && a.desde && a.region), ms = x => Date.parse(x) || 0;
      if (!l.length) return clima;
      const max = l.reduce((m, a) => ms(a.desde) > ms(m) ? a.desde : m, l[0].desde), nuevos = l.filter(a => ms(a.desde) > ms(clima));
      const primera = !clima; if (ms(max) > ms(clima)) clima = max;
      if (primera || !nuevos.length) return clima;
      // cada teléfono recibe sólo lo de su departamento; si no se sabe cuál es, todo
      const emision = nuevos.filter(x => x.desde === max);
      await Promise.all([...subs].filter(([, s]) => s.tema === 'clima').map(([k, s]) => {
        const suyos = s.dep ? emision.filter(x => x.region === s.dep) : emision;
        return suyos.length && enviar(k, s.sub, avisoClima(suyos));
      }));
      return clima;
    },
    /* corte o inundación: varias personas distintas del mismo departamento en pocas horas.
       Uno por tipo y departamento en cada ventana. Tras un reinicio no se repite lo que ya se había juntado. */
    async vecinos() {
      const t = reloj(), g = new Map(), l = [];
      for (const [id, c] of casos) {
        if (t - c.ms > ventana) { casos.delete(id); continue; }
        for (const k of c.tipos) { const q = k + '|' + c.dep; if (!g.has(q)) g.set(q, []); g.get(q).push(c); }
      }
      for (const [q, cs] of g) {
        const cuantos = x => new Set(x.map(c => c.uid)).size;
        if (cuantos(cs) < minimo || t - (avisado.get(q) ?? -Infinity) < ventana) continue;
        avisado.set(q, t);
        if (cuantos(cs.filter(c => c.ms <= desde)) >= minimo) continue;   // ya se avisó en el turno anterior
        const i = q.indexOf('|'), dep = q.slice(i + 1), a = avisoVecinos(q.slice(0, i), dep, [...new Set(cs.map(c => c.ciu).filter(Boolean))]);
        for (const [k, s] of subs) if (s.tema === 'clima' && s.dep === dep) l.push(enviar(k, s.sub, a));
      }
      await Promise.all(l);
    },
    quitar(id) { for (const q of cola.values()) q.delete(id); },
    /* a cada voluntario, como mucho un aviso cada diez minutos, con todo lo que se juntó */
    async repartir() {
      const t = reloj(), l = [];
      for (const [k, q] of cola) {
        if (!q.size) { cola.delete(k); continue; }
        if (t - (ultimo.get(k) || 0) < espera) continue;
        const s = subs.get(k); cola.delete(k); if (!s) continue;
        ultimo.set(k, t); l.push(enviar(k, s.sub, avisoVoluntario(s.dep, [...q.values()])));
      }
      await Promise.all(l);
    },
    get suscripciones() { return subs.size; }
  };
}
