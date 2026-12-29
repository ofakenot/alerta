import test from 'node:test';
import assert from 'node:assert/strict';
import { crearNucleo } from './nucleo.mjs';
import { subValida, casoPublico } from './textos.mjs';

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

test('aviso del tiempo: cada teléfono recibe sólo su departamento', async () => {
  const { N, env } = armar(), A = (h, r) => ({ id: h + r, desde: `2026-12-28T${h}:00:00-03:00`, region: r, hazard: 'lluvia', texto: 'x' });
  N.sub('c1', { uid: 'c1', tema: 'clima', dep: 'Central', sub: sub() }); N.sub('c2', { uid: 'c2', tema: 'clima', dep: 'Amambay', sub: sub() });
  N.sub('c3', { uid: 'c3', tema: 'clima', dep: null, sub: sub() });
  await N.clima([A('10', 'Central')]); await N.clima([A('19', 'Central'), A('19', 'Itapúa')]);
  assert.deepEqual(env, [['c1', 'Lluvia intensa · Central'], ['c3', 'Lluvia intensa · Central e Itapúa']]);
});
const L = (N, id, uid, sits, ms, dep = 'Central') => N.publico(id, P({ uid, sits, dep }), ms);
test('falta de luz: tres personas distintas, una vez, sólo a ese departamento', async () => {
  const { N, env, pasar } = armar();
  N.sub('c1', { uid: 'c1', tema: 'clima', dep: 'Central', sub: sub() }); N.sub('c2', { uid: 'c2', tema: 'clima', dep: 'Amambay', sub: sub() });
  N.sub('c3', { uid: 'c3', tema: 'clima', dep: null, sub: sub() });
  L(N, '1', 'a', ['sinluz'], 1e6); L(N, '2', 'a', ['sinluz'], 1e6); L(N, '3', 'b', ['sinluz'], 1e6); L(N, '4', 'z', ['sinluz'], 1e6, 'Itapúa');
  await N.vecinos(); assert.equal(env.length, 0);
  L(N, '5', 'c', ['sinluz', 'sinagua'], 1e6); await N.vecinos(); await N.vecinos();
  L(N, '6', 'd', ['sinluz'], 1e6); await N.vecinos();
  assert.deepEqual(env, [['c1', 'Falta de luz en Central']]);
  pasar(7 * 3600e3); await N.vecinos(); assert.equal(env.length, 1);
});
test('tras un reinicio no repite el corte ya avisado, pero completa el que faltaba', async () => {
  const { N, env } = armar(); N.sub('c1', { uid: 'c1', tema: 'clima', dep: 'Central', sub: sub() });
  for (const u of ['a', 'b', 'c']) L(N, u, u, ['sinluz'], 900);
  L(N, 'd', 'd', ['sinluz'], 2000);
  for (const u of ['e', 'f']) L(N, u, u, ['inundada'], 900); L(N, 'g', 'g', ['aislado'], 2000);
  await N.vecinos(); assert.deepEqual(env, [['c1', 'Inundación en Central']]);
});

test('pedido con código: avisa sólo al teléfono que guardó ese hash, una vez por cambio', async () => {
  const { N, env } = armar(), h = 'a'.repeat(64);
  N.sub('p1', { uid: 'x', tema: 'pedido', hash: h, sub: sub() }); N.sub('p2', { uid: 'y', tema: 'pedido', hash: 'b'.repeat(64), sub: sub() });
  assert.deepEqual([...N.hashes].length, 2);
  await N.codigo(h, { status: 'recibido', publicNote: '' }, 2000); await N.codigo(h, { status: 'en_camino', publicNote: '' }, 900);
  assert.equal(env.length, 0);
  await N.codigo(h, { status: 'en_camino', publicNote: 'x' }, 3000); await N.codigo(h, { status: 'en_camino', publicNote: 'x' }, 3000);
  assert.deepEqual(env, [['p1', 'La ayuda está en camino']]);
});
test('pedido nuevo ya revisado: avisa una vez, y no si ya tiene equipo', async () => {
  const { N, env, pasar } = armar(), d = (status, x = {}) => casoPublico({ status, city: 'Areguá', department: 'Central', ...x });
  N.publico('r1', d('en_revision'), 2000); await N.repartir(); pasar(20 * 60e3);
  N.publico('r1', d('en_revision'), 2000); await N.repartir();
  N.publico('r2', d('equipo_asignado'), 2000); await N.repartir();
  assert.deepEqual(env, [['vera', 'Pedido de ayuda en Central']]);
});
test('modo discreto: el aviso no dice que hubo un pedido', async () => {
  const { N, env } = armar(), h = 'd'.repeat(64);
  N.sub('dis', { uid: 'd', tema: 'pedido', hash: h, discreto: true, sub: sub() }); await N.codigo(h, { status: 'en_camino', publicNote: '' }, 2000);
  assert.deepEqual(env, [['dis', 'Tenés una novedad']]);
});
