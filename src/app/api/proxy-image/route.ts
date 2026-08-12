import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url || !/^https?:\/\//i.test(url)) {
    return NextResponse.json({ error: "Нужен параметр ?url=" }, { status: 400 });
  }
  try {
    const res = await fetch(url, { headers: { "User-Agent": "CarouselStudio/1.0" } });
    if (!res.ok) return NextResponse.json({ error: "Не удалось скачать изображение" }, { status: 502 });
    const ct = res.headers.get("content-type") || "image/jpeg";
    const buf = Buffer.from(new Uint8Array(await res.arrayBuffer()));
    return new NextResponse(buf, {
      headers: {
        "Content-Type": ct,
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (e: any) {
    return NextResponse.json({ error: "proxy: " + e?.message }, { status: 502 });
  }
}
