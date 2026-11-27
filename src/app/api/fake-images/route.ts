import { NextResponse } from "next/server";
import {
  BANNER_PHOTOS,
  WORKER_PHOTOS,
  bannerPhoto,
  svgPlaceholder,
  workerPhoto,
} from "@/lib/fakeImages";

/**
 * Demo-only image API. Returns curated placeholder photos plus a local SVG
 * fallback for every image, so the UI always has something to render.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? "banner";
  const count = Math.min(Math.max(Number(searchParams.get("count") ?? 1), 1), 20);
  const index = Math.max(Number(searchParams.get("index") ?? 0), 0);
  const label = searchParams.get("label") ?? "BD Fixer";

  if (type === "workers") {
    const images = Array.from({ length: count }, (_, i) => ({
      url: workerPhoto(`${label}-${i}`),
      fallback: svgPlaceholder(label, `worker-${i}`),
    }));
    return NextResponse.json({ type, images });
  }

  if (type === "banners") {
    const images = Array.from({ length: count }, (_, i) => ({
      url: bannerPhoto(index + i),
      fallback: svgPlaceholder("BD Fixer", `banner-${index + i}`),
    }));
    return NextResponse.json({ type, images });
  }

  if (type === "banner") {
    return NextResponse.json({
      type,
      url: bannerPhoto(index),
      fallback: svgPlaceholder("BD Fixer", `banner-${index}`),
    });
  }

  if (type === "catalogue") {
    return NextResponse.json({
      type,
      workers: WORKER_PHOTOS,
      banners: BANNER_PHOTOS,
    });
  }

  return NextResponse.json({ error: "Unknown image type" }, { status: 400 });
}
