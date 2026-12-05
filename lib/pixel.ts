// Meta Pixel (Pixo) — the Pixel ID is public by design: it appears in the
// page source of every site that runs the Pixel, so it is kept here as a
// constant rather than an env var. Pixel created 2026-11-26 in the
// "خدمات التل الكبير" business portfolio, owner of the Pixo Page.
export const META_PIXEL_ID = "1837194463983879";

type Fbq = (
  action: "track" | "trackCustom",
  event: string,
  params?: Record<string, unknown>,
  options?: { eventID?: string }
) => void;

declare global {
  interface Window {
    fbq?: Fbq;
  }
}

/** Fire a Meta Pixel standard event. Safe to call before the Pixel loads — it no-ops. */
export function trackPixel(event: string, params?: Record<string, unknown>, eventId?: string) {
  if (typeof window === "undefined") return;
  if (typeof window.fbq === "function") {
    window.fbq("track", event, params, eventId ? { eventID: eventId } : undefined);
  }
}

/**
 * Fire a Meta Pixel custom event (e.g. OrderSubmitted).
 * `eventId` must match the server-side Conversions API event with the same
 * name so Meta deduplicates the browser + server copies.
 */
export function trackPixelCustom(event: string, params?: Record<string, unknown>, eventId?: string) {
  if (typeof window === "undefined") return;
  if (typeof window.fbq === "function") {
    window.fbq("trackCustom", event, params, eventId ? { eventID: eventId } : undefined);
  }
}
