"""
Gör delningsbilden (public/brand/og.png, 1200 × 630) som visas när länken till kartan
klistras in i Facebook, sms, mejl och liknande.

Kör efter ett bygge, eftersom typsnittet hämtas från .next:

    npm run build
    python scripts/make_og.py

Kräver: playwright (pip install playwright && playwright install chromium).
Datum och antal läses från src/lib/site.ts och src/data/artists.ts.
"""
import asyncio, base64, re, sys
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
site = (ROOT / "src/lib/site.ts").read_text(encoding="utf-8")
title = re.search(r'title: "([^"]+)"', site).group(1)
dates = re.search(r'dates: "([^"]+)"', site).group(1)
count = len(re.findall(r"\n\s+id: \d+,", (ROOT / "src/data/artists.ts").read_text(encoding="utf-8"))) - 1

fonts = sorted((ROOT / ".next/static/media").glob("*-s.p.*.woff2"))
if not fonts:
    sys.exit("Hittar inget typsnitt i .next/static/media. Kör npm run build först.")
font = base64.b64encode(fonts[0].read_bytes()).decode()
logo = base64.b64encode((ROOT / "public/brand/oskg-logo.png").read_bytes()).decode()

HTML = f"""<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family: G; src: url(data:font/woff2;base64,{font}) format("woff2"); font-weight: 400 700; }}
* {{ margin: 0; box-sizing: border-box; }}
body {{ width: 1200px; height: 630px; background: #fff; color: #000; font-family: G, sans-serif; overflow: hidden; position: relative; }}
.ball {{ position: absolute; right: -150px; top: 15px; width: 600px; height: 600px; border-radius: 50%;
  background: linear-gradient(90deg, #FEED00 50%, #E30713 50%); }}
.text {{ position: absolute; left: 80px; top: 72px; bottom: 72px; width: 700px; display: flex; flex-direction: column; }}
img {{ height: 68px; width: auto; align-self: flex-start; }}
h1 {{ margin-top: auto; font-size: 112px; line-height: 0.98; font-weight: 700; letter-spacing: -0.025em; }}
.dates {{ margin-top: 26px; font-size: 54px; line-height: 1.1; font-weight: 700; }}
.sub {{ margin-top: 14px; font-size: 32px; line-height: 1.25; color: #5c5c5a; }}
</style>
<div class="ball"></div>
<div class="text">
  <img src="data:image/png;base64,{logo}" alt="">
  <h1>{title.replace(" ", "<br>")}</h1>
  <p class="dates">{dates}</p>
  <p class="sub">Karta över {count} öppna ateljéer i östra Skåne</p>
</div>"""


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1200, "height": 630})
        await page.set_content(HTML)
        await page.evaluate("document.fonts.ready")
        await page.screenshot(path=str(ROOT / "public/brand/og.png"))
        await browser.close()
    print("public/brand/og.png")


asyncio.run(main())
