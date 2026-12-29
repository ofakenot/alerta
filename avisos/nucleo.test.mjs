import test from 'node:test';
import assert from 'node:assert/strict';
import { crearNucleo } from './nucleo.mjs';
import { subValida } from './textos.mjs';

const sub = h => ({ endpoint: `https://${h || 'fcm.googleapis.com'}/x`, keys: { p256dh: 'a', auth: 'b' } });
function armar() {
  const env = []; let t = 1e6;
  const N = crearNucleo({ desde: 1000, reloj: () => t, enviar: async (id, s, a) => { env.push([id, a.title]); } });
  N.sub('ana', { uid: 'ana', tema: 'pedido', sub: sub() });
  N.sub('vera', { uid: 'vera', tema: 'voluntario', dep: 'Central', sub: sub() });
  N.sub('otro', { uid: 'otro', tema: 'voluntario', dep: 'Itapúa', sub: sub() });
  return { N, env, pasar: m => { t += m; } };
}
const E = (por, a = 'x', estado = 'en_atencion') => ({ uid: 'ana', estado, por, actualizado: a });
const P = (o = {}) => ({ uid: 'ana', dep: 'Central', ciu: 'Areguá', estado: 'recibido', actualizado: 'a', ...o });

test('a quien pidió ayuda le llega una sola vez', async () => {
  const { N, env } = armar();
  await N.estado('k', E('voy'), 2000); await N.estado('k', E('voy'), 2000);
  assert.deepEqual(env, [['ana', 'Un voluntario va en camino']]);
});
test('no avisa lo anterior al arranque ni lo que hizo la propia persona', async () => {
  const { N, env } = armar();
  await N.estado('k', E('voy'), 900); await N.estado('k2', E('persona', 'x', 'ayudado'), 2000);
  assert.deepEqual(env, []);
});
test('pedido nuevo: sólo voluntarios de ese departamento, no quien lo pidió', async () => {
  const { N, env } = armar();
  N.sub('ana2', { uid: 'ana', tema: 'voluntario', dep: 'Central', sub: sub() });
  N.publico('PY-1', P(), 2000); await N.repartir();
  assert.deepEqual(env, [['vera', 'Pedido de ayuda en Central']]);
});
test('junta los pedidos y espera diez minutos entre avisos', async () => {
  const { N, env, pasar } = armar();
  N.publico('PY-1', P(), 2000); await N.repartir();
  N.publico('PY-2', P(), 2000); N.publico('PY-3', P(), 2000); await N.repartir();
  assert.equal(env.length, 1);
  pasar(10 * 60e3); await N.repartir();
  assert.deepEqual(env[1], ['vera', '2 pedidos de ayuda en Central']);
});
test('si alguien lo toma antes, no se avisa; si lo suelta, sí', async () => {
  const { N, env } = armar();
  N.publico('PY-1', P(), 2000); N.publico('PY-1', P({ estado: 'en_atencion', por: 'voy', actualizado: 'b' }), 2001); await N.repartir();
  assert.equal(env.length, 0);
  N.publico('PY-1', P({ estado: 'en_atencion', por: 'libre', actualizado: 'c' }), 2002); await N.repartir();
  assert.equal(env.length, 1);
});
test('aviso del tiempo: uno por emisión y nada al arrancar por primera vez', async () => {
  const { N, env } = armar(), A = (h, r) => ({ id: h + r, desde: `2026-12-28T${h}:00:00-03:00`, region: r, hazard: 'tormenta', texto: 'x' });
  N.sub('c', { uid: 'c', tema: 'clima', sub: sub() });
  await N.clima([A('10', 'Central')]); assert.equal(env.length, 0);
  await N.clima([A('10', 'Central')]); await N.clima([]); assert.equal(env.length, 0);
  assert.equal(await N.clima([A('19', 'Central'), A('19', 'Itapúa'), A('19', 'Guairá')]), '2026-12-28T19:00:00-03:00');
  await N.clima([A('19', 'Central')]);
  assert.deepEqual(env, [['c', 'Tormenta · 3 departamentos']]);
});
test('sólo se envía a servicios de notificaciones conocidos', () => {
  assert.ok(subValida(sub('web.push.apple.com')));
  for (const h of ['127.0.0.1', 'ejemplo.com', 'fcm.googleapis.com.ejemplo.com']) assert.ok(!subValida(sub(h)));
  assert.ok(!subValida({ endpoint: 'http://fcm.googleapis.com/x', keys: { p256dh: 'a', auth: 'b' } }));
  assert.ok(!subValida(null));
});
