"""
Gör webbversioner av ÖSKG:s logotyp och app-ikonerna.

  python scripts/make_brand_assets.py <logga.jpg>

Loggan (boll + ordbild på vit botten) får genomskinlig bakgrund och sparas i en
variant med svart text och en med vit text för mörkt läge.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/brand"
YELLOW, RED = (254, 237, 0), (227, 7, 19)


def cutout(src):
    a = np.asarray(Image.open(src).convert("RGB")).astype(np.float32) / 255
    alpha = 1 - a.min(axis=2)
    safe = np.clip(alpha, 1e-3, 1)[..., None]
    rgb = np.clip((a - (1 - alpha[..., None])) / safe, 0, 1)
    return rgb, alpha


def save(rgb, alpha, name, height):
    im = Image.fromarray((np.dstack([rgb, alpha]) * 255).round().astype(np.uint8), "RGBA")
    bbox = im.getbbox()
    im = im.crop(bbox)
    w = round(im.width * height / im.height)
    im.resize((w, height), Image.LANCZOS).save(OUT / name, optimize=True)
    return w, height


def icon(size, name, pad=0.2):
    s = size * 4
    im = Image.new("RGB", (s, s), (255, 255, 255))
    d = ImageDraw.Draw(im)
    r = s * (1 - 2 * pad) / 2
    c = s / 2
    d.pieslice([c - r, c - r, c + r, c + r], 90, 270, fill=YELLOW)
    d.pieslice([c - r, c - r, c + r, c + r], 270, 90, fill=RED)
    im.resize((size, size), Image.LANCZOS).save(ROOT / "public" / name, optimize=True)


def main(src):
    OUT.mkdir(parents=True, exist_ok=True)
    rgb, alpha = cutout(src)
    print("logo", save(rgb, alpha, "oskg-logo.png", 120))
    white = rgb.copy()
    white[rgb.max(axis=2) < 0.25] = (0.98, 0.97, 0.96)
    print("logo dark", save(white, alpha, "oskg-logo-dark.png", 120))
    icon(192, "icon-192.png")
    icon(512, "icon-512.png")
    icon(180, "apple-touch-icon.png", pad=0.16)
    icon(64, "favicon-64.png", pad=0.06)


if __name__ == "__main__":
    main(sys.argv[1])
