import { BRAND, SITE } from "./site";

export interface PinIcon {
  url: string;
  w: number;
  h: number;
  /** Punkten i bilden som ska ligga på koordinaten. */
  ax: number;
  ay: number;
}

interface PinState {
  favorite?: boolean;
  selected?: boolean;
  hall?: boolean;
  /** Besökt: nålen tonas ned och får en bock. */
  visited?: boolean;
}

const FONT = "system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif";

function toIcon(svg: string, w: number, h: number, ax: number, ay: number): PinIcon {
  return { url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg), w, h, ax, ay };
}

/** ÖSKG-bollen: vänster halva gul, höger halva röd. */
function ball(cx: number, cy: number, r: number, outline: string, outlineWidth: number) {
  return (
    `<circle cx="${cx}" cy="${cy + 1.2}" r="${r + outlineWidth}" fill="#000" opacity=".22"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r + outlineWidth}" fill="${outline}"/>` +
    `<path d="M${cx},${cy - r} A${r},${r} 0 0 0 ${cx},${cy + r} Z" fill="${BRAND.yellow}"/>` +
    `<path d="M${cx},${cy - r} A${r},${r} 0 0 1 ${cx},${cy + r} Z" fill="${BRAND.red}"/>`
  );
}

/** Boll med nummerskylt under. */
function platePin(label: string, s: PinState): PinIcon {
  const k = s.selected ? 1.22 : 1;
  const r = (s.hall ? 15 : 12) * k;
  const ow = s.selected ? 3 : 2;
  const text = (s.visited ? "✓ " : s.favorite ? "♥ " : "") + label;
  // En besökt nål tonas ned, utom när den är vald.
  const dim = s.visited && !s.selected ? 0.5 : 1;
  const fs = 10.5 * k;
  const pw = Math.max(18, text.length * fs * 0.62 + 10) * (k > 1 ? 1.02 : 1);
  const ph = 14 * k;
  const pad = 3;
  const w = Math.ceil(Math.max(2 * (r + ow), pw) + pad * 2);
  const cx = w / 2;
  const cy = r + ow + pad;
  const py = cy + r + ow - 1;
  const h = Math.ceil(py + ph + pad);
  const plateFill = s.favorite ? BRAND.red : s.hall ? BRAND.yellow : BRAND.ink;
  const plateText = s.hall && !s.favorite ? BRAND.ink : "#fff";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<g opacity="${dim}">` +
    ball(cx, cy, r, s.selected ? BRAND.ink : "#fff", ow) +
    `<rect x="${cx - pw / 2}" y="${py}" width="${pw}" height="${ph}" rx="${ph / 2}" fill="${plateFill}" stroke="#fff" stroke-width="1.2"/>` +
    `<text x="${cx}" y="${py + ph / 2}" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" font-weight="700" font-size="${fs}" fill="${plateText}">${text}</text>` +
    `</g></svg>`;
  return toIcon(svg, w, h, cx, cy);
}

/** Boll med numret i en vit mitt. */
function ringPin(label: string, s: PinState): PinIcon {
  const k = s.selected ? 1.22 : 1;
  const r = (s.hall ? 18 : 15) * k;
  const ow = s.selected ? 3 : 2;
  const pad = 3;
  const w = Math.ceil(2 * (r + ow) + pad * 2);
  const c = w / 2;
  const fs = (label.length > 2 ? 9.5 : 11) * k;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 ${w} ${w}">` +
    `<g opacity="${s.visited && !s.selected ? 0.5 : 1}">` +
    ball(c, c, r, s.selected ? BRAND.ink : "#fff", ow) +
    `<circle cx="${c}" cy="${c}" r="${r * 0.66}" fill="${s.favorite ? BRAND.ink : "#fff"}"/>` +
    `<text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" font-weight="700" font-size="${fs}" fill="${s.favorite ? "#fff" : BRAND.ink}">${s.favorite ? "♥" : label}</text>` +
    `</g></svg>`;
  return toIcon(svg, w, w, c, c);
}

const pinCache = new Map<string, PinIcon>();

/** Samma nål ritas bara en gång: bilden sparas per nummer och läge. */
export function pinIcon(id: number, state: PinState = {}, style: "plate" | "ring" = SITE.pinStyle): PinIcon {
  const key = `${style}:${id}:${state.hall ? "h" : ""}${state.favorite ? "f" : ""}${state.selected ? "s" : ""}${state.visited ? "v" : ""}`;
  let icon = pinCache.get(key);
  if (!icon) {
    icon = style === "ring" ? ringPin(String(id), state) : platePin(String(id), state);
    pinCache.set(key, icon);
  }
  return icon;
}

/** Flera nålar nära varandra: bollen som ring med antalet i mitten. */
export function clusterIcon(count: number): PinIcon {
  const r = Math.min(26, 17 + Math.log2(count) * 2.2);
  const pad = 3;
  const w = Math.ceil(2 * (r + 2) + pad * 2);
  const c = w / 2;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 ${w} ${w}">` +
    ball(c, c, r, "#fff", 2) +
    `<circle cx="${c}" cy="${c}" r="${r * 0.68}" fill="#fff"/>` +
    `<text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" font-weight="700" font-size="${r > 21 ? 14 : 12.5}" fill="${BRAND.ink}">${count}</text>` +
    `</svg>`;
  return toIcon(svg, w, w, c, c);
}
