/* Revisa los idiomas sin abrir el navegador: que ninguna pregunta del pedido ni consentimiento quede sin traducir,
   y que el guaraní sólo entre con textos aprobados.   node firebase/pruebas/idiomas.mjs */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const R = new URL('../../', import.meta.url).pathname; let mal = 0; const ver = (n, x, d) => { if (!x) mal++; console.log(x ? 'ok  ' : 'MAL ', n, x ? '' : JSON.stringify(d)); };
const carga = f => { const s = { }; new Function('self', 'localStorage', 'document', fs.readFileSync(f, 'utf8'))(s, { getItem: () => null, setItem() {} }, { documentElement: {} }); return s.I18N; };
const I = carga(R + 'sos/i18n.js'), app = fs.readFileSync(R + 'sos/app.js', 'utf8'), datos = {}; new Function('self', fs.readFileSync(R + 'sos/data.js', 'utf8'))(datos);
const frases = new Set(); const flujo = app.slice(app.indexOf('const FLOWS={'), app.indexOf('\n};', app.indexOf('const FLOWS={')));
for (const m of flujo.matchAll(/(?:\b(?:q|p|none):|\?|:|largo\(\d+,)'((?:[^'\\]|\\.)+)'/g)) if (/^[A-ZÁÉÍÓÚÑ].* /.test(m[1])) frases.add(m[1]);
for (const m of app.matchAll(/\['c[12]','([^']+)'\]/g)) frases.add(m[1]);
for (const k of ['VULN', 'DONDE', 'AGUA', 'DESDE', 'EDAD', 'VISTO', 'NEEDS']) for (const x of datos.SOS[k]) if (/ /.test(x[1])) frases.add(x[1]); for (const x of datos.SOS.SITS) frases.add(x.t);
for (const l of ['pt', 'en']) { I.setLang(l); const f = [...frases].filter(k => I.t(k) === k); ver(`pedido y consentimientos traducidos: ${l} (${frases.size} frases)`, frases.size > 90 && !f.length, f); }
ver('sin textos aprobados, el guaraní no aparece', I.LANGS.length === 3 || /const GN = \{\n'/.test(fs.readFileSync(R + 'sos/i18n.js', 'utf8')));
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gn-')), base = fs.readFileSync(R + 'sos/i18n.js', 'utf8').replace(/const GN = \{[^]*?\n\};/, 'const GN = {\n};');
const corre = filas => { const i = path.join(d, 'i18n.js'), c = path.join(d, 'r.csv'); fs.writeFileSync(i, base); fs.writeFileSync(c, '\uFEFFN.º,Pantalla,Español,Borrador guaraní,Corrección,Sensible,Aprobado,Comentario\r\n' + filas.map(f => f.map(x => '"' + x.replace(/"/g, '""') + '"').join(',')).join('\r\n') + '\r\n'); const r = spawnSync('node', [R + 'scripts/guarani.mjs', c, i]); return [r.status, fs.readFileSync(i, 'utf8') === base, r.status === 0 ? carga(i) : null]; };
const A = ['1', '911', 'Pedir ayuda', 'borrador uno', '', 'Sí', 'Sí', ''], B = ['2', 'x', 'Volver', 'borrador dos', "corregido 'dos'", 'No', 'Sí', ''], C = ['3', 'x', 'Seguir', 'borrador tres', '', 'No', 'No', ''];
let [st, igual, g] = corre([['1', '911', 'Pedir ayuda', 'b', '', 'Sí', 'No', ''], B]); ver('un texto sensible sin aprobar frena todo', st === 1 && igual);
[st, igual, g] = corre([A, B, C]); g && g.setLang('gn'); ver('entran sólo los aprobados, con su corrección', st === 0 && g.LANGS.length === 4 && g.t('Pedir ayuda') === 'borrador uno' && g.t('Volver') === "corregido 'dos'" && g.t('Seguir') === 'Seguir');
[st, igual] = corre([['1', 'x', 'Volver', '<img src=x>', '', 'No', 'Sí', '']]); ver('no deja pasar código', st === 1 && igual);
fs.rmSync(d, { recursive: true }); console.log(mal ? mal + ' MAL' : 'TODO BIEN'); process.exit(mal ? 1 : 0);
