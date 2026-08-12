import type { Kit, FontSpec } from "./kits";

const cache = new Map<string, Buffer>();

async function fetchFontBuffer(family: string, weight: number, italic: boolean): Promise<Buffer | null> {
  const key = `${family}|${weight}|${italic ? "i" : "n"}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const api =
    `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:` +
    `ital,wght@${italic ? 1 : 0},${weight}&display=swap`;
  try {
    const css = await fetch(api, {
      // old Android UA -> Google Fonts serves raw .ttf (satori can't read woff2)
      headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 4.1.1)" },
    }).then((r) => r.text());
    const m = css.match(/src:\s*url\((https:\/\/[^)]+\.ttf)\)/);
    if (!m) return null;
    const ab = await fetch(m[1]).then((r) => r.arrayBuffer());
    const buf = Buffer.from(new Uint8Array(ab));
    cache.set(key, buf);
    return buf;
  } catch {
    return null;
  }
}

export async function satoriFontsFor(kit: Kit) {
  const out: { name: string; data: Buffer; weight: number; style: "normal" | "italic" }[] = [];
  const add = async (spec: FontSpec) => {
    for (const w of spec.weights) {
      const buf = await fetchFontBuffer(spec.family, w, false);
      if (buf) out.push({ name: spec.family, data: buf, weight: w, style: "normal" });
    }
    if (spec.italic) {
      const ib = await fetchFontBuffer(spec.family, 400, true);
      if (ib) out.push({ name: spec.family, data: ib, weight: 400, style: "italic" });
    }
  };
  await add(kit.fonts.display);
  await add(kit.fonts.body);
  return out;
}
