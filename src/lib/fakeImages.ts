/**
 * Demo image catalogue. These are public Unsplash photos used only to make the
 * UI look complete. Every URL has a locally generated SVG fallback so the app
 * still looks fine offline or if the photo host is blocked.
 */

export const WORKER_PHOTOS = [
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
];

export const BANNER_PHOTOS = [
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
];

/** Deterministic photo selection from a worker name/id. */
export function workerPhoto(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return WORKER_PHOTOS[hash % WORKER_PHOTOS.length];
}

export function bannerPhoto(seed: number | string): string {
  if (typeof seed === "number") return BANNER_PHOTOS[seed % BANNER_PHOTOS.length];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return BANNER_PHOTOS[hash % BANNER_PHOTOS.length];
}

const PALETTE = [
  ["#159f63", "#0a5738"],
  ["#2fbf7f", "#0c6f46"],
  ["#e6007e", "#7a0044"],
  ["#f5b400", "#8a5a00"],
  ["#3b82f6", "#1e3a8a"],
];

/** Data-URL SVG placeholder — works with no network at all. */
export function svgPlaceholder(label: string, seed = label): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const [from, to] = PALETTE[hash % PALETTE.length];
  const initials = label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "BD";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><circle cx="200" cy="150" r="56" fill="#ffffff" opacity="0.18"/><text x="200" y="175" font-size="64" font-family="Arial,sans-serif" font-weight="700" fill="#ffffff" text-anchor="middle">${initials}</text><text x="200" y="340" font-size="20" font-family="Arial,sans-serif" fill="#ffffff" opacity="0.85" text-anchor="middle">BD Fixer</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
