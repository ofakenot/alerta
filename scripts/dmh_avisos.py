#!/usr/bin/env python3
"""Lee el aviso vigente de la DMH (meteorologia.gov.py/avisos/) y escribe sos/alerts.json
con el contrato de la app: [{region, hazard, level, desde, texto, fuente, id}].

La DMH no publica un feed (RSS/CAP/JSON) de avisos: esto lee la página HTML.
El nivel de color es una estimación a partir del texto; la DMH no lo publica.
"""
import json, re, sys, unicodedata, urllib.request, html
from datetime import datetime, timedelta, timezone

URL = "https://www.meteorologia.gov.py/avisos/"
OUT = sys.argv[1] if len(sys.argv) > 1 else "sos/alerts.json"
VIGENCIA_H = 12          # un aviso sin reemplazo se descarta a las 12 h
PY = timezone(timedelta(hours=-3))

DEPS = ['Asunción','Alto Paraguay','Alto Paraná','Amambay','Boquerón','Caaguazú','Caazapá',
        'Canindeyú','Central','Concepción','Cordillera','Guairá','Itapúa','Misiones','Ñeembucú',
        'Paraguarí','Presidente Hayes','San Pedro']

def fold(s):
    return unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', fold(s)).strip('-')

def text(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

def field(body, label):
    m = re.search(r'<strong>\s*' + label + r'\s*:?\s*</strong>\s*:?(.*?)</p>', body, re.S | re.I)
    return text(m.group(1)) if m else ''

def classify(t):
    f = fold(t)
    hazards = []
    if 'tormenta' in f or 'granizo' in f: hazards.append('tormenta')
    if 'lluvia' in f and ('intensa' in f or 'abundante' in f or not hazards): hazards.append('lluvia')
    if 'viento' in f or 'rafaga' in f: hazards.append('viento')
    if 'inundac' in f or 'anegamiento' in f or 'crecida' in f: hazards.insert(0, 'inundacion')
    if not hazards: hazards = ['tormenta']
    if re.search(r'extrem|tornado|muy intensa', f): level = 'rojo'
    elif re.search(r'muy fuerte|granizo|sever|intensa', f): level = 'naranja'
    else: level = 'amarillo'
    return hazards[0], level

def parse(page):
    page = re.sub(r'<!--.*?-->|<script.*?</script>|<style.*?</style>', '', page, flags=re.S)
    m = re.search(r'<div class="entry-content">(.*?)</article>', page, re.S)
    if not m: return []
    body = m.group(1)
    h3 = re.search(r'<h3>(.*?)</h3>', body, re.S)
    if not h3: return []
    fen = re.sub(r'^Fen[oó]meno esperado:\s*', '', text(h3.group(1)), flags=re.I)
    fecha, hora = field(body, 'Fecha'), field(body, r'Hora de emisi[oó]n')
    deps_txt = field(body, 'Departamentos afectados')
    try:
        d = datetime.strptime(fecha + ' ' + re.sub(r'[^0-9:]', '', hora), '%d/%m/%Y %H:%M:%S').replace(tzinfo=PY)
    except ValueError:
        return []
    if datetime.now(PY) - d > timedelta(hours=VIGENCIA_H):
        return []
    hazard, level = classify(fen)
    fd = fold(deps_txt)
    regions = [n for n in DEPS if re.search(r'\b' + re.escape(fold(n)) + r'\b', fd)]
    aid = d.strftime('%Y%m%d%H%M%S')
    return [{'id': f'dmh-{aid}-{slug(n)}', 'region': n, 'hazard': hazard, 'level': level,
             'desde': d.isoformat(), 'texto': fen, 'fuente': 'DMH'} for n in regions]

def main():
    req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0 (compatible; RescatePY/1.0)'})
    page = urllib.request.urlopen(req, timeout=30).read().decode('utf-8', 'replace')
    alerts = parse(page)
    with open(OUT, 'w', encoding='utf-8') as fh:
        json.dump(alerts, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print(f'{len(alerts)} avisos -> {OUT}')

if __name__ == '__main__':
    main()
