#!/usr/bin/env python3
"""Lee el nivel de los ríos de la DMH (estaciones automáticas y convencionales)
y escribe sos/rios.json con el contrato de la app.

La DMH no publica un feed (JSON/XML): esto lee las dos páginas HTML.
Si no se puede leer nada, sale con código 1 y no pisa el archivo anterior.
"""
import html, json, re, sys, urllib.request
from datetime import datetime, timedelta, timezone

PAGES = [
    ("automatica", "https://www.meteorologia.gov.py/nivel-rio/indexautomatica.php"),
    ("convencional", "https://www.meteorologia.gov.py/nivel-rio/indexconvencional.php"),
]
OUT = sys.argv[1] if len(sys.argv) > 1 else "sos/rios.json"
PY = timezone(timedelta(hours=-3))
UA = {"User-Agent": "Mozilla/5.0 (compatible; rescate-py-bot/1.0)"}


def text(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def hist(cell):
    """'4.24m --> 18-07-2023' -> {'nivel': '4.24 m', 'fecha': '18-07-2023'}"""
    t = text(cell)
    m = re.match(r"(-?[\d.]+)\s*m\s*-+>\s*([\d/-]+)", t)
    if not m:
        return None
    return {"nivel": m.group(1) + " m", "fecha": m.group(2)}


NOMBRES = {
    "Rio": "Río", "Parana": "Paraná", "Ypacarai": "Ypacaraí", "Yukyrymi": "Yukyry Mí",
    "Jejui": "Jejuí", "Ypane": "Ypané", "Yhaguy": "Yhaguy",
}


def bonito(s):
    return " ".join(NOMBRES.get(w, w) for w in s.title().split())


def direccion(cell):
    if "arrow-up" in cell:
        return "sube"
    if "arrow-down" in cell:
        return "baja"
    return "igual"


def parse(page, tipo):
    grupos = []
    for m in re.finditer(r"<table[^>]*>(.*?)</table>", page, re.S):
        pre = page[max(0, m.start() - 1500):m.start()]
        heads = re.findall(r"<h[1-5][^>]*>(.*?)</h[1-5]>", pre, re.S)
        rio = text(heads[-1]) if heads else ""
        if not rio or rio.upper().startswith("ESTACIONES"):
            rio = "Otras estaciones"
        estaciones = []
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", m.group(1), re.S):
            tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
            if len(tds) < 4:
                continue
            nombre = text(tds[0])
            nivel = text(tds[2])
            if not nombre or not re.search(r"\d", nivel):
                continue
            est = {
                "nombre": nombre,
                "fecha": text(tds[1]),
                "nivel": nivel,
                "var": text(tds[3]),
                "dir": direccion(tds[3]),
            }
            if len(tds) >= 6:
                est["min"] = hist(tds[4])
                est["max"] = hist(tds[5])
            estaciones.append(est)
        if estaciones:
            grupos.append({"tipo": tipo, "rio": bonito(rio), "estaciones": estaciones})
    return grupos


def main():
    grupos = []
    for tipo, url in PAGES:
        try:
            req = urllib.request.Request(url, headers=UA)
            page = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
        except Exception as e:  # noqa: BLE001 - una página caída no debe romper la otra
            print(f"{tipo}: {e}", file=sys.stderr)
            continue
        grupos += parse(page, tipo)
    if not grupos:
        print("no se pudo leer el nivel de los ríos", file=sys.stderr)
        return 1
    data = {
        "fuente": "Dirección de Meteorología e Hidrología (DINAC)",
        "url": "https://www.meteorologia.gov.py/nivel-rio/indexautomatica.php",
        "leido": datetime.now(PY).isoformat(timespec="seconds"),
        "grupos": grupos,
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    n = sum(len(g["estaciones"]) for g in grupos)
    print(f"{len(grupos)} grupos, {n} estaciones -> {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
