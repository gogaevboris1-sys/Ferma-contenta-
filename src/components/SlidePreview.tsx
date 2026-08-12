import type { CSSProperties } from "react";
import { Kit, LayoutId, splitAccent } from "@/lib/kits";

export interface SlideProps {
  kit: Kit;
  layout: LayoutId;
  kicker: string;
  text: string;
  accentWord?: string;
  index: number;
  total: number;
  photo?: string; // data URL or http URL
  theme?: string;
  plain?: boolean; // satori-safe: no inline accent spans
}

export const SLIDE_W = 1080;
export const SLIDE_H = 1350;

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgba(hex: string, a: number) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

type Cfg = {
  scrim: string;
  blockStyle: CSSProperties;
  align: "left" | "center" | "right";
  scale: number;
  card?: boolean;
  bar?: boolean;
};

function configFor(layout: LayoutId, p: Kit["palette"]): Cfg {
  const dark = luminance(p.bg) < 0.5;
  const scrimDark = dark ? p.bg : "#000000";
  const column = { display: "flex", flexDirection: "column" as const };
  switch (layout) {
    case "lower-third":
      return {
        scrim: `linear-gradient(to top, ${rgba(scrimDark, 0.94)} 0%, ${rgba(scrimDark, 0.62)} 36%, ${rgba(scrimDark, 0)} 72%)`,
        blockStyle: { ...column, position: "absolute", left: 84, right: 120, bottom: 120, alignItems: "flex-start" },
        align: "left",
        scale: 1,
      };
    case "upper-sky":
      return {
        scrim: `linear-gradient(to bottom, ${rgba(scrimDark, 0.78)} 0%, ${rgba(scrimDark, 0.32)} 42%, ${rgba(scrimDark, 0)} 70%)`,
        blockStyle: { ...column, position: "absolute", left: 84, right: 120, top: 132, alignItems: "flex-start" },
        align: "left",
        scale: 1,
      };
    case "center":
      return {
        scrim: `linear-gradient(to bottom, ${rgba(scrimDark, 0.55)} 0%, ${rgba(scrimDark, 0)} 26%, ${rgba(scrimDark, 0)} 72%, ${rgba(scrimDark, 0.62)} 100%)`,
        blockStyle: { ...column, position: "absolute", left: 96, right: 96, top: 0, bottom: 0, justifyContent: "center", alignItems: "center" },
        align: "center",
        scale: 1.14,
      };
    case "card-right":
      return {
        scrim: `linear-gradient(to top, ${rgba(scrimDark, 0.45)} 0%, ${rgba(scrimDark, 0)} 40%)`,
        blockStyle: { ...column, position: "absolute", right: 72, bottom: 96, width: 520, backgroundColor: p.bg, padding: "56px 52px", alignItems: "flex-start" },
        align: "left",
        scale: 0.92,
        card: true,
      };
    case "left-column":
      return {
        scrim: `linear-gradient(to right, ${rgba(scrimDark, 0.9)} 0%, ${rgba(scrimDark, 0.5)} 46%, ${rgba(scrimDark, 0)} 82%)`,
        blockStyle: { ...column, position: "absolute", left: 88, right: 360, top: 0, bottom: 0, justifyContent: "center", alignItems: "flex-start" },
        align: "left",
        scale: 0.98,
        bar: true,
      };
    case "airy-bottom":
      return {
        scrim: `linear-gradient(to top, ${rgba(scrimDark, 0.82)} 0%, ${rgba(scrimDark, 0.34)} 30%, ${rgba(scrimDark, 0)} 56%)`,
        blockStyle: { ...column, position: "absolute", left: 84, right: 150, bottom: 168, alignItems: "flex-start" },
        align: "left",
        scale: 0.78,
      };
  }
}

export default function SlidePreview({ kit, layout, kicker, text, accentWord, index, total, photo, theme, plain }: SlideProps) {
  const p = kit.palette;
  const f = kit.fonts;
  const cfg = configFor(layout, p);
  const ink = cfg.card ? p.onLight : luminance(p.bg) < 0.5 ? p.text : p.onLight;

  const len = (text || "").length;
  const lenFactor = len > 46 ? 0.82 : len > 28 ? 0.92 : 1;
  const base = (index === 1 ? 96 : 70) * cfg.scale * lenFactor;
  const num = `${String(index).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  const textStyle: CSSProperties = {
    fontFamily: `${f.display.family}, ${f.display.fallback}`,
    fontWeight: index === 1 ? 700 : 400,
    fontSize: base,
    lineHeight: 1.04,
    color: ink,
    letterSpacing: layout === "center" ? "-0.01em" : "0em",
    ...(cfg.align === "center" ? { maxWidth: 820 } : {}),
  };

  const bgLayer = photo
    ? { backgroundImage: `url(${photo})`, backgroundSize: "cover", backgroundPosition: "center" }
    : { background: `linear-gradient(150deg, ${p.bg}, ${p.accent2})` };

  return (
    <div
      style={{
        display: "flex",
        width: SLIDE_W,
        height: SLIDE_H,
        position: "relative",
        overflow: "hidden",
        backgroundColor: p.bg,
        ...bgLayer,
        fontFamily: `${f.display.family}, ${f.display.fallback}`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, backgroundImage: cfg.scrim }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(255,255,255,0.06), rgba(0,0,0,0.05))" }} />

      <div style={{ ...cfg.blockStyle, textAlign: cfg.align }}>
        {cfg.bar ? <div style={{ width: 4, height: 96, backgroundColor: p.accent, marginBottom: 28 }} /> : null}

        {kicker ? (
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center", marginBottom: 26 }}>
            <div style={{ width: 34, height: 2, backgroundColor: p.accent, marginRight: 16 }} />
            <span
              style={{
                fontFamily: `${f.body.family}, ${f.body.fallback}`,
                fontWeight: 600,
                fontSize: 24,
                letterSpacing: "0.34em",
                textTransform: "uppercase",
                color: p.accent,
              }}
            >
              {kicker}
            </span>
          </div>
        ) : null}

        {plain || !accentWord ? (
          <div style={textStyle}>{text}</div>
        ) : (
          <div style={textStyle}>
            {splitAccent(text || "", accentWord).parts.map((part, i) =>
              part.accent ? (
                <span key={i} style={{ fontStyle: "italic", color: p.accent, fontWeight: 700 }}>
                  {part.value}
                </span>
              ) : (
                <span key={i}>{part.value}</span>
              )
            )}
          </div>
        )}
      </div>

      <div style={{ position: "absolute", left: 84, bottom: 64, display: "flex", flexDirection: "row", alignItems: "center" }}>
        <div style={{ width: 40, height: 1, backgroundColor: cfg.card ? p.onLight : ink, opacity: 0.5, marginRight: 16 }} />
        <span style={{ fontFamily: `${f.body.family}, ${f.body.fallback}`, fontWeight: 500, fontSize: 24, letterSpacing: "0.18em", color: cfg.card ? p.onLight : ink, opacity: 0.82 }}>
          {num}
        </span>
      </div>

      <div style={{ position: "absolute", top: 64, right: 72, display: "flex", flexDirection: "row", alignItems: "center" }}>
        <div style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: p.accent, marginRight: 12 }} />
        <span style={{ fontFamily: `${f.body.family}, ${f.body.fallback}`, fontWeight: 600, fontSize: 20, letterSpacing: "0.24em", textTransform: "uppercase", color: cfg.card ? p.onLight : ink, opacity: 0.7 }}>
          {theme || kit.name}
        </span>
      </div>

      <div style={{ position: "absolute", inset: 30, border: `1px solid ${rgba(cfg.card ? p.onLight : "#FFFFFF", 0.16)}` }} />
    </div>
  );
}
