"""
Bygger 2027 års data för ÖSKG-kartan.

  python scripts/import_oskg_2027.py <konstnarlista.xlsx> <bildmapp>

Läser ÖSKG:s Excel-lista och bildmapp, lägger på rättelserna i
data/oskg-2027/overrides.json och skriver:
  - src/data/artists.ts
  - public/images/artists/<nr>.webp  (max 1400 px) och <nr>-t.webp (320 px)

Excel-listan gäller före allt annat. Koordinater och teknik som inte finns i
listan hämtas från overrides.json och från 2026 års data (data/oskg-2027/base-2026.json).
"""
import json, os, re, sys, unicodedata, difflib
from pathlib import Path

import openpyxl
from PIL import Image, ImageOps

try:
    import pillow_heif
    pillow_heif.register_heif_opener()
except ImportError:  # HEIC-filer hoppas då över med en varning
    pillow_heif = None

ROOT = Path(__file__).resolve().parent.parent
OVR = json.loads((ROOT / "data/oskg-2027/overrides.json").read_text(encoding="utf-8"))
BASE = {int(k): v for k, v in json.loads((ROOT / "data/oskg-2027/base-2026.json").read_text(encoding="utf-8")).items()}
IMG_OUT = ROOT / "public/images/artists"
COLS = ["nr", "namn", "adress", "tel", "mail", "webb", "ig", "hkp", "buss"]


def nfc(s):
    return unicodedata.normalize("NFC", s)


def key(s):
    s = unicodedata.normalize("NFKD", nfc(s).lower())
    return re.sub(r"[^a-z]", "", "".join(c for c in s if not unicodedata.combining(c)))


def clean(v):
    if v is None:
        return ""
    return re.sub(r"\s+", " ", str(v)).strip()


def ovr(field, nr, default):
    d = OVR.get(field, {})
    return d[str(nr)] if str(nr) in d else default


def website(v):
    v = clean(v)
    if not v:
        return ""
    v = re.sub(r"^https?://", "", v, flags=re.I).rstrip("/")
    host, _, path = v.partition("/")
    return host.lower() + ("/" + path if path else "")


def instagram(v):
    v = clean(v).lstrip("@").rstrip("/")
    return v if v and re.fullmatch(r"[A-Za-z0-9._]+", v) else ""


def location(adr):
    a = re.sub(r"\(.*?\)", "", adr).strip(" ,")
    parts = [p.strip() for p in a.split(",") if p.strip()]
    if len(parts) > 1 and not re.search(r"\d", parts[-1]):
        return parts[-1]
    return ""


def technique(nr):
    t = ovr("technique", nr, None)
    if t is None and nr in BASE:
        t = BASE[nr].get("technique")
    if not t:
        return ""
    parts = [p.strip() for p in t.split(",") if p.strip()]
    parts = [p.lower() if p.isupper() else p for p in parts]
    s = ", ".join(parts)
    return s[0].upper() + s[1:]


def coords(nr, seen=()):
    c = OVR["coords"].get(str(nr))
    if isinstance(c, str) and c.startswith("="):
        return coords(int(c[1:]), seen + (nr,))
    if c:
        return c[0], c[1]
    if nr in BASE:
        return BASE[nr]["lat"], BASE[nr]["lng"]
    raise SystemExit(f"Koordinat saknas för nr {nr}")


def find_image(nr, name, files):
    forced = ovr("image", nr, None)
    if forced:
        return next((f for f in files if nfc(f.name) == forced), None)
    k = key(name)
    best, score = None, 0
    for f in files:
        stem = re.sub(r"(konstkartan|konstkarta|origo|entity|miranda|och)", "", key(f.stem))
        s = difflib.SequenceMatcher(None, stem, k).ratio()
        if s > score:
            best, score = f, s
    return best if score >= 0.72 else None


def process_image(src, nr):
    im = Image.open(src)
    im.load()
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGB", im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[-1])
        im = bg
    elif im.mode != "RGB":
        im = im.convert("RGB")
    big = im.copy()
    big.thumbnail((1400, 1400), Image.LANCZOS)
    big.save(IMG_OUT / f"{nr}.webp", "WEBP", quality=80, method=6)
    th = im.copy()
    th.thumbnail((320, 320), Image.LANCZOS)
    th.save(IMG_OUT / f"{nr}-t.webp", "WEBP", quality=72, method=6)
    return big.size


def main(xlsx, img_dir):
    ws = openpyxl.load_workbook(xlsx).worksheets[0]
    rows = [dict(zip(COLS, [c.value for c in r])) for r in ws.iter_rows(min_row=2)]
    rows = [r for r in rows if r["nr"] not in (None, "")]
    files = [f for f in Path(img_dir).iterdir() if f.is_file() and not f.name.startswith(".")]
    IMG_OUT.mkdir(parents=True, exist_ok=True)
    for old in IMG_OUT.iterdir():
        old.unlink()

    out, used, warn = [], set(), []
    for r in sorted(rows, key=lambda r: int(r["nr"])):
        nr = int(r["nr"])
        name = ovr("name", nr, clean(r["namn"]).strip(" _"))
        adr = clean(r["adress"])
        lat, lng = coords(nr)
        a = {"id": nr, "name": name, "address": adr, "location": ovr("location", nr, location(adr)),
             "phone": clean(r["tel"])}
        email = ovr("email", nr, clean(r["mail"]))
        web = ovr("website", nr, website(r["webb"]))
        ig_raw = clean(r["ig"])
        ig = ovr("instagram", nr, instagram(ig_raw))
        if ig_raw and not ig:
            warn.append(f"nr {nr} {name}: Instagram '{ig_raw}' är inget kontonamn, utelämnad")
        if email: a["email"] = email
        if web: a["website"] = web
        if ig: a["instagram"] = ig
        a["lat"], a["lng"] = round(lat, 6), round(lng, 6)
        if nr in OVR.get("approx", []): a["approx"] = True
        if nr == 1: a["isHall"] = True
        if clean(r["hkp"]): a["accessible"] = True
        if clean(r["buss"]): a["bus"] = True
        t = technique(nr)
        if t: a["technique"] = t
        slug = ovr("oskgSlug", nr, None)
        if slug: a["oskgUrl"] = f"https://oskg.se/{slug}/"
        if nr != 1:
            f = find_image(nr, name, files)
            if f is None:
                warn.append(f"nr {nr} {name}: ingen bild hittad")
            else:
                if f in used:
                    warn.append(f"nr {nr} {name}: bilden {f.name} används redan")
                used.add(f)
                try:
                    w, h = process_image(f, nr)
                    a["image"] = {"w": w, "h": h}
                except Exception as e:  # noqa: BLE001
                    warn.append(f"nr {nr} {name}: bilden {f.name} gick inte att läsa ({e})")
        if not a["location"]:
            warn.append(f"nr {nr} {name}: ort saknas")
        out.append(a)

    for f in files:
        if f not in used:
            warn.append(f"bildfil utan konstnär: {f.name}")

    body = json.dumps(out, ensure_ascii=False, indent=2)
    body = re.sub(r'"(\w+)":', r"\1:", body)
    (ROOT / "src/data/artists.ts").write_text(
        "// Genererad av scripts/import_oskg_2027.py – ändra inte för hand.\n"
        "// Rättelser görs i data/oskg-2027/overrides.json eller i ÖSKG:s Excel-lista.\n"
        'import type { Artist } from "@/lib/types";\n\n'
        f"export const artists: Artist[] = {body};\n",
        encoding="utf-8",
    )
    print(f"{len(out)} poster, {len(used)} bilder")
    for w in warn:
        print("VARNING:", w)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
