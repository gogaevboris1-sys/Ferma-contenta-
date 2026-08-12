// Design system for the carousel renderer.
// "Gemini = art director (picks a kit), HTML/CSS = hands (renders deterministically)."

export type Weight = 400 | 500 | 600 | 700;

export interface FontSpec {
  family: string; // real Google Fonts family
  weights: Weight[];
  italic?: boolean;
  fallback: string; // generic fallback
}

export interface Palette {
  bg: string; // solid surface (cards / solid slides)
  text: string; // primary text over dark
  accent: string; // brand accent
  accent2: string; // secondary accent
  muted: string; // slide number / meta
  onLight: string; // text on light surfaces
}

export interface Kit {
  id: string;
  letter: string; // A..E (matches Сварить стиль-гайд наборы)
  name: string;
  fonts: { display: FontSpec; body: FontSpec };
  palette: Palette;
  mood: string;
}

export const KITS: Kit[] = [
  {
    id: "editorial-dark",
    letter: "A",
    name: "Журнальный тёмный",
    fonts: {
      display: { family: "Playfair Display", weights: [400, 700], italic: true, fallback: "Georgia, serif" },
      body: { family: "Inter", weights: [400, 500, 600], fallback: "system-ui, sans-serif" },
    },
    palette: { bg: "#14150F", text: "#E8E2D2", accent: "#B8863F", accent2: "#5C6247", muted: "#9A9384", onLight: "#14150F" },
    mood: "Сдержанный журнальный, тёплое золото на тёмном.",
  },
  {
    id: "cream-paper",
    letter: "B",
    name: "Кремовая бумага",
    fonts: {
      display: { family: "Cormorant Garamond", weights: [400, 600], italic: true, fallback: "Georgia, serif" },
      body: { family: "Mulish", weights: [400, 600], fallback: "system-ui, sans-serif" },
    },
    palette: { bg: "#E9E3D5", text: "#2A2B24", accent: "#8A6A3B", accent2: "#6B7355", muted: "#7C7565", onLight: "#2A2B24" },
    mood: "Светлая бумага, изящная антиква, тепло.",
  },
  {
    id: "olive-editorial",
    letter: "C",
    name: "Оливковый редакционный",
    fonts: {
      display: { family: "Bodoni Moda", weights: [400, 700], italic: true, fallback: "Georgia, serif" },
      body: { family: "Work Sans", weights: [400, 600], fallback: "system-ui, sans-serif" },
    },
    palette: { bg: "#3D442F", text: "#F2EEE3", accent: "#D6A756", accent2: "#A8A08C", muted: "#A8A08C", onLight: "#3D442F" },
    mood: "Глубокий оливковый, золото, модная антиква с контрастом.",
  },
  {
    id: "cold-haze",
    letter: "D",
    name: "Холодная дымка",
    fonts: {
      display: { family: "Spectral", weights: [400, 600], italic: true, fallback: "Georgia, serif" },
      body: { family: "IBM Plex Sans", weights: [400, 500], fallback: "system-ui, sans-serif" },
    },
    palette: { bg: "#1C2229", text: "#EDEDE6", accent: "#C98F52", accent2: "#7E8B92", muted: "#8A949C", onLight: "#1C2229" },
    mood: "Холодный сине-серый, медь, спокойствие.",
  },
  {
    id: "ochre-sand",
    letter: "E",
    name: "Охра и песок",
    fonts: {
      display: { family: "Lora", weights: [400, 600], italic: true, fallback: "Georgia, serif" },
      body: { family: "Manrope", weights: [400, 600], fallback: "system-ui, sans-serif" },
    },
    palette: { bg: "#2B241C", text: "#F0E6D6", accent: "#C4914A", accent2: "#8C7B62", muted: "#A89A82", onLight: "#2B241C" },
    mood: "Землистая охра, тёплый песок, мягкая антиква.",
  },
];

export type LayoutId =
  | "lower-third"
  | "upper-sky"
  | "center"
  | "card-right"
  | "left-column"
  | "airy-bottom";

export interface LayoutDef {
  id: LayoutId;
  name: string;
  hint: string; // where the text sits
}

export const LAYOUTS: LayoutDef[] = [
  { id: "lower-third", name: "Низ", hint: "текст в нижней трети поверх тёмного градиента" },
  { id: "upper-sky", name: "Верх · небо", hint: "текст сверху, градиент сверху вниз" },
  { id: "center", name: "Центр", hint: "крупно по центру, мягкая виньетка" },
  { id: "card-right", name: "Карточка", hint: "плашка-карточка справа снизу" },
  { id: "left-column", name: "Колонка", hint: "узкая колонка у левого края" },
  { id: "airy-bottom", name: "Воздух", hint: "мелко, много воздуха внизу" },
];

export const DEFAULT_KIT = KITS[0];

export function getKit(id: string): Kit {
  return KITS.find((k) => k.id === id) ?? DEFAULT_KIT;
}

// Split text around the accent word so we can style it differently.
export function splitAccent(text: string, accentWord: string): { parts: { value: string; accent: boolean }[] } {
  const aw = (accentWord || "").trim();
  if (!aw) return { parts: [{ value: text, accent: false }] };
  const re = new RegExp(`(${aw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
  const tokens = text.split(re);
  return {
    parts: tokens
      .filter((t) => t.length > 0)
      .map((t) => ({ value: t, accent: t.toLowerCase() === aw.toLowerCase() })),
  };
}
