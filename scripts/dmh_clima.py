#!/usr/bin/env python3
"""Lee el estado del tiempo de la portada de la DMH (meteorologia.gov.py) y escribe
sos/clima.json con el contrato de la app.

La DMH no publica un feed (JSON/XML) del tiempo: esto lee el HTML de la portada.
Si la página cambia de estructura, el script sale con código 1 y no pisa el archivo
anterior, para que la app siga mostrando el último dato bueno.
"""
import html, json, re, sys, unicodedata, urllib.request
from datetime import datetime, timedelta, timezone

URL = "https://www.meteorologia.gov.py/"
PRON = "https://www.meteorologia.gov.py/pronostico/"
OUT = sys.argv[1] if len(sys.argv) > 1 else "sos/clima.json"
PY = timezone(timedelta(hours=-3))
UA = {"User-Agent": "Mozilla/5.0 (compatible; rescate-py-bot/1.0)"}


def text(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def fold(s):
    return unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()


def icon_of(src):
    """Nombre del png de la DMH -> icono propio de la app."""
    f = fold(src)
    if "tsra" in f or "trueno" in f or "tormenta" in f:
        return "tormenta"
    if "chaparron" in f or "lluvia" in f or "llovizna" in f:
        return "lluvia"
    if "niebla" in f or "neblina" in f or "bruma" in f:
        return "niebla"
    if "viento" in f:
        return "viento"
    if "parcial" in f:
        return "parcial"
    if "nublado" in f or "cubierto" in f:
        return "nublado"
    if "sol" in f or "despejado" in f or "claro" in f:
        return "sol"
    return "nublado"


def one(pat, s, g=1, flags=re.S):
    m = re.search(pat, s, flags)
    return text(m.group(g)) if m else ""


def raw(pat, s, g=1, flags=re.S):
    m = re.search(pat, s, flags)
    return m.group(g) if m else ""


def periodos(block):
    out = []
    for d in re.findall(r'<div class="w-33">(.*?)</div>', block, re.S):
        nombre = one(r'class="day-name">(.*?)</span>', d)
        if not nombre:
            continue
        out.append({
            "nombre": nombre,
            "rango": one(r'class="day-low">(.*?)</span>\s*</span>', d) or one(r'class="day-low">(.*?)</span>', d),
            "texto": one(r'</span>\s*<span>([^<]*)</span>\s*$', d) or text(re.findall(r"<span>([^<]*)</span>", d)[-1] if re.findall(r"<span>([^<]*)</span>", d) else ""),
            "icono": icon_of(one(r"weather-icons/([a-z0-9_.-]+)", d)),
        })
    return out


def dias(block):
    out = []
    for d in re.findall(r'<div class="day-\d">(.*?)<!-- day-1 end -->', block, re.S):
        nombre = one(r'class="day-name">(.*?)</span>', d)
        if not nombre:
            continue
        spans = [text(x) for x in re.findall(r"<span[^>]*>([^<]*)</span>", d)]
        desc = [x for x in spans if len(x) > 20]
        out.append({
            "nombre": nombre,
            "fecha": one(r'class="day-date">(.*?)</span>', d),
            "max": one(r'class="day-high">\s*<span>(.*?)</span>', d),
            "min": one(r'class="day-low">\s*<span>(.*?)</span>', d),
            "texto": desc[-1] if desc else "",
            "icono": icon_of(one(r"weather-icons/([a-z0-9_.-]+)", d)),
        })
    return out


def parse_pron(page):
    """17 ciudades con pronóstico de 3 días (una por departamento y puntos clave)."""
    out = []
    bloques = re.split(r'<div id="([a-z0-9_-]+)" class="row">', page)
    for i in range(1, len(bloques), 2):
        slug, b = bloques[i], bloques[i + 1]
        nombre = one(r'class="pronostico--title">\s*([^<]*)<', b)
        if not nombre:
            continue
        dd = []
        for col in b.split('<div class="col-md-4">')[1:]:
            fecha = one(r"<h5>(.*?)</h5>", col)
            if not fecha:
                continue
            partes = fecha.split()
            dd.append({
                "nombre": partes[0] if partes else fecha,
                "fecha": partes[1] if len(partes) > 1 else "",
                "min": (one(r"Mínima\s*</strong>\s*<br\s*/?>\s*([^<]*)", col) or "").replace("℃", "º").strip(),
                "max": (one(r"Máxima\s*</strong>\s*<br\s*/?>\s*([^<]*)", col) or "").replace("℃", "º").strip(),
                "texto": one(r'class="pronostico--content">(.*?)</div>', col),
                "icono": icon_of(one(r"weather-icons/([a-z0-9_.-]+)", col)),
            })
        if dd:
            out.append({"ciudad": nombre, "slug": slug, "actualizado": one(r"<small>(.*?)</small>", b), "dias": dd})
    return out


def parse(page):
    items = re.findall(r'<div class="forecast-owl-item">(.*?)<!-- days end -->', page, re.S)
    ciudades, pron = [], None
    for it in items:
        ciudad = one(r'class="city"[^>]*>(.*?)</span>', it)
        if not ciudad:
            continue
        if fold(ciudad).startswith("pronostico"):
            d = dias(it)
            if d:
                pron = {"ciudad": re.sub(r"(?i)^pron[oó]stico\s+", "", ciudad), "dias": d}
            continue
        temp = one(r'class="temp-max">(.*?)</span>', it)
        if not temp:
            continue
        today = raw(r'class="forecast-today">(.*?)<!-- forecast-today end -->', it) or it
        ciudades.append({
            "ciudad": ciudad,
            "temp": temp.replace("º", "").strip(),
            "estado": one(r'class="short-description">\s*<span>(.*?)</span>', it),
            "presion": one(r'class="precip col-forecast-today">.*?<span>([^<]*)</span>', today),
            "sensacion": one(r'class="high-low col-forecast-today">.*?class="high">\s*<span>([^<]*)</span>', today),
            "humedad": one(r'class="humidity col-forecast-today">.*?<span>([^<]*)</span>', today),
            "viento": {
                "vel": one(r'class="speed">\s*<span>([^<]*)</span>', today),
                "unidad": one(r'class="speed">.*?<small>([^<]*)</small>', today) or "Km/h",
                "dir": one(r'class="dir">([^<]*)</span>', today),
            },
            "periodos": periodos(it),
            "dias": dias(it),
        })
    if pron:
        for c in ciudades:
            if fold(c["ciudad"]) == fold(pron["ciudad"]) and not c["dias"]:
                c["dias"] = pron["dias"]
    if not ciudades:
        return None
    m = re.search(r"Actualizado al\s*<span class=\"date\">(.*?)</span>\s*(?:<span class=\"hour\">(.*?)</span>)?", page, re.S)
    act = ""
    if m:
        act = (text(m.group(1)) + " " + text(m.group(2) or "")).strip().strip(",").strip()
    return {
        "fuente": "Dirección de Meteorología e Hidrología (DINAC)",
        "url": URL,
        "actualizado": act,
        "leido": datetime.now(PY).isoformat(timespec="seconds"),
        "ciudades": ciudades,
    }


def main():
    req = urllib.request.Request(URL, headers=UA)
    page = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
    data = parse(page)
    if data:
        try:
            pr = urllib.request.urlopen(urllib.request.Request(PRON, headers=UA), timeout=60).read().decode("utf-8", "replace")
            otras = parse_pron(pr)
        except Exception as e:  # noqa: BLE001 - la portada ya alcanza para la app
            print(f"pronostico: {e}", file=sys.stderr)
            otras = []
        tengo = {fold(c["ciudad"]) for c in data["ciudades"]}
        for c in data["ciudades"]:
            for o in otras:
                if fold(o["ciudad"]) == fold(c["ciudad"]):
                    c["dias"] = c["dias"] or o["dias"]
        for o in otras:
            if fold(o["ciudad"]) not in tengo:
                data["ciudades"].append({
                    "ciudad": o["ciudad"], "temp": "", "estado": "",
                    "presion": "", "sensacion": "", "humedad": "",
                    "viento": {"vel": "", "unidad": "Km/h", "dir": ""},
                    "periodos": [], "dias": o["dias"],
                })
    if not data:
        print("no se pudo leer el tiempo de la portada de la DMH", file=sys.stderr)
        return 1
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"{len(data['ciudades'])} ciudades, actualizado {data['actualizado']!r} -> {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
