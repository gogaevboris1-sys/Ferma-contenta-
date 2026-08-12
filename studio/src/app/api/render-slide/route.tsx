import { NextRequest, NextResponse } from "next/server";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import React from "react";
import SlidePreview from "@/components/SlidePreview";
import { getKit, type LayoutId } from "@/lib/kits";
import { satoriFontsFor } from "@/lib/fonts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function toDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  const ct = res.headers.get("content-type") || "image/jpeg";
  const buf = Buffer.from(new Uint8Array(await res.arrayBuffer()));
  return `data:${ct};base64,${buf.toString("base64")}`;
}

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Ожидался JSON" }, { status: 400 });
  }

  const kit = getKit(body?.kitId);
  const layout = (body?.layoutId as LayoutId) || "lower-third";

  let photo: string | undefined = body?.photoDataUrl;
  if (body?.photoUrl) {
    try {
      photo = await toDataUrl(String(body.photoUrl));
    } catch {
      /* keep data url / none */
    }
  }

  let fonts;
  try {
    fonts = await satoriFontsFor(kit);
  } catch (e: any) {
    return NextResponse.json({ error: "Не удалось загрузить шрифты: " + e?.message }, { status: 502 });
  }
  if (!fonts.length) {
    return NextResponse.json({ error: "Шрифты не загрузились (нет сети к Google Fonts)" }, { status: 502 });
  }

  let svg: string;
  try {
    svg = await satori(
      <SlidePreview
        kit={kit}
        layout={layout}
        kicker={String(body?.kicker ?? "")}
        text={String(body?.text ?? "")}
        accentWord={body?.accentWord ? String(body.accentWord) : undefined}
        index={Number(body?.index) || 1}
        total={Number(body?.total) || 1}
        photo={photo}
        theme={body?.theme ? String(body.theme) : undefined}
        plain
      />,
      { width: 1080, height: 1350, fonts: fonts as unknown as any[] }
    );
  } catch (e: any) {
    return NextResponse.json({ error: "Satori: " + e?.message }, { status: 500 });
  }

  const png = new Resvg(svg, { background: kit.palette.bg }).render().asPng();
  return new NextResponse(Buffer.from(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": "no-store" },
  });
}
