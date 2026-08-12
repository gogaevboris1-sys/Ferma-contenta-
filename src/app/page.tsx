"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { toPng } from "html-to-image";
import SlidePreview from "@/components/SlidePreview";
import { KITS, LAYOUTS, getKit, type LayoutId } from "@/lib/kits";

type PlanSlide = { kicker?: string; text?: string; accentWord?: string };
type Plan = { theme?: string; hook?: string; slides?: PlanSlide[]; caption?: string; hashtags?: string[] | string };

const SCALE = 0.32;

function parsePlan(text: string): Plan | null {
  try {
    let s = text.trim();
    const a = s.indexOf("{");
    const b = s.lastIndexOf("}");
    if (a >= 0 && b > a) s = s.slice(a, b + 1);
    return JSON.parse(s) as Plan;
  } catch {
    return null;
  }
}

export default function Page() {
  const [kitId, setKitId] = useState(KITS[0].id);
  const [layout, setLayout] = useState<LayoutId>("lower-third");
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [urlInput, setUrlInput] = useState("");
  const [kicker, setKicker] = useState("Дача в горах");
  const [text, setText] = useState("Гостья попросила будильник на пять утра");
  const [accentWord, setAccentWord] = useState("будильник");
  const [theme, setTheme] = useState("Тишина в горах");
  const [index, setIndex] = useState(1);
  const [total, setTotal] = useState(6);

  const [planText, setPlanText] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [planError, setPlanError] = useState("");

  const [busy, setBusy] = useState(false);

  const singleRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const kit = getKit(kitId);

  const slides = useMemo<PlanSlide[]>(() => {
    if (plan?.slides?.length) return plan.slides;
    return [];
  }, [plan]);

  async function ensureFonts() {
    try {
      await (document as unknown as { fonts: { ready: Promise<unknown> } }).fonts.ready;
    } catch {
      /* ignore */
    }
  }

  async function grab(node: HTMLElement | null): Promise<string> {
    if (!node) throw new Error("нет узла");
    await ensureFonts();
    return toPng(node, { pixelRatio: 1, width: 1080, height: 1350, cacheBust: true });
  }

  function trigger(dataUrl: string, name: string) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = name;
    a.click();
  }

  async function downloadSingle() {
    setBusy(true);
    try {
      const d = await grab(singleRef.current);
      trigger(d, `slide-${index}.png`);
    } finally {
      setBusy(false);
    }
  }

  async function downloadAll() {
    setBusy(true);
    try {
      for (let i = 0; i < slides.length; i++) {
        const d = await grab(slideRefs.current[i]);
        trigger(d, `slide-${String(i + 1).padStart(2, "0")}.png`);
        await new Promise((r) => setTimeout(r, 250));
      }
    } finally {
      setBusy(false);
    }
  }

  function onUpload(file: File) {
    const r = new FileReader();
    r.onload = () => setPhoto(r.result as string);
    r.readAsDataURL(file);
  }

  function applyPlan() {
    const p = parsePlan(planText);
    if (!p || !p.slides?.length) {
      setPlanError("Не нашёл массив slides. Вставь JSON из ноды «Придумать карусель».");
      setPlan(null);
      return;
    }
    setPlanError("");
    setPlan(p);
    if (p.theme) setTheme(p.theme);
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Carousel Studio</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Gemini — арт-директор (выбирает кит и пишет текст), этот движок — руки: рендерит слайды HTML/CSS с
          настоящими шрифтами Google. Бесплатно, без каракулей, уровень дизайнера.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
        {/* controls */}
        <div className="space-y-5">
          <Field label="Дизайн-кит (набор)">
            <div className="flex flex-wrap gap-2">
              {KITS.map((k) => (
                <button
                  key={k.id}
                  onClick={() => setKitId(k.id)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                    k.id === kitId ? "border-amber-500 bg-amber-500/10" : "border-neutral-800 hover:border-neutral-600"
                  }`}
                  title={k.mood}
                >
                  <div className="font-semibold">{k.letter} · {k.name}</div>
                  <div className="mt-1 flex gap-1">
                    {[k.palette.bg, k.palette.text, k.palette.accent, k.palette.accent2].map((c, i) => (
                      <span key={i} className="h-3 w-3 rounded-full ring-1 ring-white/10" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </Field>

          <Field label="Раскладка">
            <div className="grid grid-cols-3 gap-2">
              {LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLayout(l.id)}
                  className={`rounded-md border px-2 py-2 text-xs transition ${
                    l.id === layout ? "border-amber-500 bg-amber-500/10" : "border-neutral-800 hover:border-neutral-600"
                  }`}
                  title={l.hint}
                >
                  {l.name}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Фотография">
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
                className="block w-full text-xs text-neutral-400 file:mr-3 file:rounded-md file:border-0 file:bg-neutral-800 file:px-3 file:py-2 file:text-xs file:text-neutral-100"
              />
              <div className="flex gap-2">
                <input
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="или вставь URL фото"
                  className="flex-1 rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-xs"
                />
                <button
                  onClick={() => urlInput && setPhoto(`/api/proxy-image?url=${encodeURIComponent(urlInput)}`)}
                  className="rounded-md border border-neutral-700 px-3 text-xs hover:border-neutral-500"
                >
                  Взять
                </button>
                {photo && (
                  <button onClick={() => setPhoto(undefined)} className="rounded-md border border-neutral-800 px-2 text-xs text-neutral-400">
                    ✕
                  </button>
                )}
              </div>
            </div>
          </Field>

          <Field label="Надзаголовок (kicker)">
            <input value={kicker} onChange={(e) => setKicker(e.target.value)} className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm" />
          </Field>
          <Field label="Текст слайда">
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm" />
          </Field>
          <Field label="Акцентное слово (выделить)">
            <input value={accentWord} onChange={(e) => setAccentWord(e.target.value)} className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm" />
          </Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Тема">
              <input value={theme} onChange={(e) => setTheme(e.target.value)} className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm" />
            </Field>
            <Field label="№ слайда">
              <input type="number" value={index} min={1} onChange={(e) => setIndex(Number(e.target.value))} className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm" />
            </Field>
            <Field label="Всего">
              <input type="number" value={total} min={1} onChange={(e) => setTotal(Number(e.target.value))} className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm" />
            </Field>
          </div>
        </div>

        {/* preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-neutral-300">Превью</h2>
            <button
              onClick={downloadSingle}
              disabled={busy}
              className="rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-neutral-950 disabled:opacity-50"
            >
              {busy ? "…" : "Скачать PNG"}
            </button>
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
            <Scaler>
              <div ref={singleRef} style={{ width: 1080, height: 1350 }}>
                <SlidePreview kit={kit} layout={layout} kicker={kicker} text={text} accentWord={accentWord} index={index} total={total} photo={photo} theme={theme} />
              </div>
            </Scaler>
          </div>
        </div>
      </section>

      {/* carousel from plan */}
      <section className="mt-12">
        <h2 className="text-lg font-semibold">Карусель из плана Gemini</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Вставь JSON, который отдаёт нода «Придумать карусель» (<code className="text-neutral-300">{"{ theme, hook, slides:[{kicker,text,accentWord}], caption }"}</code>).
          Раскладки раздадутся по слайдам автоматически.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[420px_1fr]">
          <div>
            <textarea
              value={planText}
              onChange={(e) => setPlanText(e.target.value)}
              rows={12}
              placeholder='{ "theme": "...", "slides": [ { "kicker": "...", "text": "...", "accentWord": "..." } ] }'
              className="w-full rounded-md border border-neutral-800 bg-neutral-900 p-3 font-mono text-xs"
            />
            <div className="mt-2 flex items-center gap-3">
              <button onClick={applyPlan} className="rounded-md bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-950">
                Собрать карусель
              </button>
              {slides.length > 0 && (
                <button onClick={downloadAll} disabled={busy} className="rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-neutral-950 disabled:opacity-50">
                  {busy ? "…" : `Скачать все (${slides.length})`}
                </button>
              )}
            </div>
            {planError && <p className="mt-2 text-xs text-red-400">{planError}</p>}
            {plan?.caption && (
              <div className="mt-4 rounded-md border border-neutral-800 bg-neutral-900 p-3 text-xs text-neutral-300">
                <div className="mb-1 font-semibold text-neutral-200">Подпись</div>
                {plan.caption}
              </div>
            )}
          </div>

          {slides.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {slides.map((s, i) => (
                <div key={i} className="rounded-lg border border-neutral-800 bg-neutral-900 p-2">
                  <Scaler scale={0.24}>
                    <div ref={(el) => { slideRefs.current[i] = el; }} style={{ width: 1080, height: 1350 }}>
                      <SlidePreview
                        kit={kit}
                        layout={LAYOUTS[i % LAYOUTS.length].id}
                        kicker={s.kicker || ""}
                        text={s.text || ""}
                        accentWord={s.accentWord}
                        index={i + 1}
                        total={slides.length}
                        photo={photo}
                        theme={plan?.theme || theme}
                      />
                    </div>
                  </Scaler>
                  <div className="mt-1 text-center text-[10px] text-neutral-500">{i + 1} · {LAYOUTS[i % LAYOUTS.length].name}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* API for n8n */}
      <section className="mt-12 rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
        <h2 className="text-base font-semibold">Интеграция с n8n</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Вместо «Оформить кадр + Нарисовать текст» поставь один <b>HTTP Request</b> на этот эндпоинт — он вернёт готовый PNG.
          Gemini отдаёт кит/текст/акцентное слово, этот сервис рисует слайд.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-md border border-neutral-800 bg-neutral-950 p-3 text-[11px] leading-relaxed text-neutral-300">{`POST  /api/render-slide
Content-Type: application/json

{
  "kitId": "editorial-dark",        // A..E: editorial-dark | cream-paper | olive-editorial | cold-haze | ochre-sand
  "layoutId": "lower-third",        // lower-third | upper-sky | center | card-right | left-column | airy-bottom
  "kicker": "ДАЧА В ГОРАХ",
  "text": "Гостья попросила будильник на пять утра",
  "accentWord": "будильник",
  "index": 1,
  "total": 6,
  "theme": "Тишина",
  "photoUrl": "https://...фото.jpg"
}

→ ответ: image/png (готовый слайд 1080×1350)`}</pre>
        <p className="mt-2 text-xs text-neutral-500">
          В n8n: HTTP Request → Response Format: <b>File</b> → дальше в Telegram <b>sendPhoto</b> (binary). Цикл по слайдам — через
          Item Lists / Split Out.
        </p>
      </section>
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-neutral-400">{label}</span>
      {children}
    </label>
  );
}

function Scaler({ children, scale = SCALE }: { children: ReactNode; scale?: number }) {
  return (
    <div style={{ width: 1080 * scale, height: 1350 * scale, overflow: "hidden" }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}
