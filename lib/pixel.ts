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

/**
 * حدث اختيار باقة/خدمة (SelectPackage) — حدث مخصص لقياس اهتمام الزائر
 * بباقة معينة قبل ما يطلب. أي صفحة أو كومبوننت يقدر يستخدمه:
 * trackSelectPackage({ contentName: "متجر إلكتروني", value: 5500 })
 */
export function trackSelectPackage(
  params: {
    contentName?: string;
    contentIds?: string[];
    value?: number;
    currency?: string;
  } = {},
  eventId?: string
) {
  trackPixelCustom(
    "SelectPackage",
    {
      ...(params.contentName ? { content_name: params.contentName } : {}),
      ...(params.contentIds?.length ? { content_ids: params.contentIds } : {}),
      ...(params.value != null ? { value: params.value } : {}),
      currency: params.currency ?? "EGP",
      content_type: "product",
    },
    eventId
  );
}

/**
 * حدث عميل محتمل (Lead) — بيتبعت بعد نجاح إرسال فورم الاستشارة.
 * eventId اختياري للمطابقة مع أي إرسال سيرفر لنفس الحدث.
 */
export function trackLead(
  params: { contentName?: string; value?: number; currency?: string } = {},
  eventId?: string
) {
  trackPixel(
    "Lead",
    {
      ...(params.contentName ? { content_name: params.contentName } : {}),
      ...(params.value != null ? { value: params.value } : {}),
      currency: params.currency ?? "EGP",
    },
    eventId
  );
}
