/* Pasa al sitio los textos en guaraní que una persona ya revisó.
   Uso:  node scripts/guarani.mjs revision.csv
   El CSV sale de la planilla de revisión (Guardar como CSV UTF-8). Sólo entran las filas con "Sí" en Aprobado;
   si hay corrección se usa la corrección, si no, el borrador. Sin al menos una fila aprobada el idioma no aparece en el menú.
   Las filas sensibles (911, salud, consentimiento) sin aprobar frenan todo: el idioma no se publica a medias en lo que importa. */
import fs from 'node:fs';
const [,, csv, destino = new URL('../sos/i18n.js', import.meta.url).pathname] = process.argv;
if (!csv) { console.error('Falta el archivo CSV.'); process.exit(1); }
const txt = fs.readFileSync(csv, 'utf8').replace(/^\uFEFF/, ''), sep = (txt.split('\n')[0].match(/;/g) || []).length > 3 ? ';' : ',';
const filas = []; { let f = [], c = '', q = false; for (let i = 0; i < txt.length; i++) { const x = txt[i];
  if (q) { if (x === '"' && txt[i + 1] === '"') { c += '"'; i++; } else if (x === '"') q = false; else c += x; }
  else if (x === '"') q = true; else if (x === sep) { f.push(c); c = ''; } else if (x === '\n') { f.push(c.replace(/\r$/, '')); filas.push(f); f = []; c = ''; } else c += x; }
  if (c || f.length) { f.push(c); filas.push(f); } }
const h = filas.shift().map(x => x.trim().toLowerCase()), col = n => { const i = h.findIndex(x => x.startsWith(n)); if (i < 0) { console.error('Falta la columna: ' + n); process.exit(1); } return i; };
const ES = col('español'), BO = col('borrador'), CO = col('corrección'), AP = col('aprobado'), SE = col('sensible');
const si = v => /^s[ií]$/i.test((v || '').trim()), ok = [], faltan = [];
for (const f of filas) { if (!(f[ES] || '').trim()) continue; const gn = (f[CO] || '').trim() || (f[BO] || '').trim();
  if (si(f[AP]) && gn) { if (/[<>`]/.test(gn)) { console.error('Texto con símbolos no permitidos: ' + gn); process.exit(1); } ok.push([f[ES], gn]); } else if (si(f[SE])) faltan.push(f[ES]); }
if (faltan.length) { console.error(`Faltan aprobar ${faltan.length} textos sensibles. No se cambió nada.\n- ` + faltan.slice(0, 20).join('\n- ')); process.exit(1); }
const s = fs.readFileSync(destino, 'utf8'), a = s.indexOf('const GN = {'), b = s.indexOf('};', a), e = x => "'" + x.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\s*\n\s*/g, ' ') + "'";
if (a < 0) { console.error('No encontré el bloque GN en ' + destino); process.exit(1); }
fs.writeFileSync(destino, s.slice(0, a) + 'const GN = {\n' + ok.map(([k, v]) => e(k) + ':' + e(v) + ',\n').join('') + s.slice(b));
console.log(`${ok.length} textos aprobados pasaron al sitio.`);
