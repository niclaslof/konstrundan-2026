"""
Bygger src/data/drive.ts av data/oskg-2027/drive.json: körsträcka och körtid mellan alla
adresser, hämtade från Google Maps med scripts/drive_matrix.js.

    python scripts/import_drive.py

Körs också automatiskt sist i scripts/import_oskg_2027.py. Konstnärer vars adress inte finns
i drive.json (nya eller flyttade sedan tabellen hämtades) får en varning. För dem visar appen
en uppskattning tills tabellen har hämtats om.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data/oskg-2027/drive.json"
OUT = ROOT / "src/data/drive.ts"


def key(lat, lng):
    return f"{float(lat):.6f},{float(lng):.6f}"


def main():
    artists = (ROOT / "src/data/artists.ts").read_text(encoding="utf-8")
    places = [(int(i), key(la, ln)) for i, la, ln in re.findall(r"id: (\d+),.*?lat: ([\d.]+),\s*lng: ([\d.]+)", artists, re.S)]
    if not SRC.exists():
        data = {"coords": [], "dist": [], "dur": []}
        print("VARNING: data/oskg-2027/drive.json saknas, appen uppskattar alla körsträckor")
    else:
        data = json.loads(SRC.read_text(encoding="utf-8"))
    rows = {key(c["lat"], c["lng"]): n for n, c in enumerate(data["coords"])}
    n = len(data["coords"])

    index = {i: rows[k] for i, k in places if k in rows}
    missing = [i for i, k in places if k not in rows]
    # Hundratal meter och hela minuter räcker gott och håller filen liten.
    hm = [-1 if v is None else round(v / 100) for row in data["dist"] for v in row]
    mins = [-1 if v is None else round(v / 60) for row in data["dur"] for v in row]
    assert len(hm) == n * n and len(mins) == n * n, "drive.json är inte komplett"

    OUT.write_text(
        "// Genererad av scripts/import_drive.py – ändra inte för hand.\n"
        "// Körsträcka och körtid med bil mellan alla adresser, från Google Maps (Routes API).\n\n"
        "/** Konstnärsnummer → rad och kolumn i tabellerna. Saknas numret finns ingen uppgift. */\n"
        f"export const DRIVE_INDEX: Record<number, number> = {json.dumps(index, separators=(',', ':'))};\n\n".replace('"', "")
        + f"export const DRIVE_SIZE = {n};\n\n"
        "/** Körsträcka i hundratal meter, rad för rad (från rad, till kolumn). -1: ingen väg hittades. */\n"
        f"export const DRIVE_HM: number[] = {json.dumps(hm, separators=(',', ':'))};\n\n"
        "/** Körtid i minuter, utan hänsyn till trafik. */\n"
        f"export const DRIVE_MIN: number[] = {json.dumps(mins, separators=(',', ':'))};\n",
        encoding="utf-8",
    )
    print(f"körsträckor: {n} adresser, {len(index)} av {len(places)} konstnärer har uppgift")
    if missing:
        print("VARNING: körsträckor saknas för nr " + ", ".join(map(str, missing)) + ". Hämta om tabellen med scripts/drive_matrix.js")


if __name__ == "__main__":
    main()
