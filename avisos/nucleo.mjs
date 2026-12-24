/* Decide los envíos a partir de los cambios. No sabe de Firestore ni de la red: así se puede probar. */
import { avisoPersona, avisoVoluntario, libre, subValida } from './textos.mjs';

export function crearNucleo({ enviar, desde, espera = 10 * 60e3, reloj = Date.now }) {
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
    publico(id, d, ms) {
      const n = nuevo('p:' + id, d, ms);
      if (!libre(d)) { for (const q of cola.values()) q.delete(id); return; }   // ya lo tomó alguien
      if (!n) return;
      for (const [k, s] of subs) if (s.tema === 'voluntario' && s.dep === d.dep && s.uid !== d.uid) {
        if (!cola.has(k)) cola.set(k, new Map());
        cola.get(k).set(id, d);
      }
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
