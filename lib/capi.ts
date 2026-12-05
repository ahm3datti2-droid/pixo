import { createHash } from "crypto";
import { META_PIXEL_ID } from "./pixel";

const GRAPH_VERSION = "v21.0";

/**
 * Meta Conversions API — إرسال أحداث من السيرفر لنفس الـ Pixel.
 *
 * التوكن بيتجاب من Events Manager → الـ dataset بتاع Pixo → Settings →
 * Conversions API → Generate access token، وبيتحط في Vercel كـ env var
 * باسم META_CAPI_TOKEN (سيرفر بس — عمره ما يظهر في كود المتصفح).
 *
 * لو التوكن مش مضبوط، الدالة بترجع false من غير ما ترمي خطأ — فالطلب
 * نفسه عمره ما يفشل بسبب ميتا. ولو ميتا ردت بخطأ أو المهلة خلصت،
 * برضه بترجع false. الأحداث بتتطابق مع أحداث المتصفح بنفس
 * event_name + event_id فميتا بتلغي التكرار تلقائياً.
 */
export async function sendCapiEvent(input: {
  eventName: string;
  eventId: string;
  eventTime: number; // unix seconds
  phone?: string | null;
  email?: string | null;
  clientIp?: string | null;
  userAgent?: string | null;
  eventSourceUrl?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  value?: number;
  currency?: string;
  contentIds?: string[];
  contentName?: string;
  orderNumber?: string;
}): Promise<boolean> {
  const token = process.env.META_CAPI_TOKEN;
  if (!token) return false;
  try {
    const userData: Record<string, unknown> = {};
    if (input.phone) {
      const digits = input.phone.replace(/[^0-9]/g, "");
      const normalized = digits.startsWith("01") ? `20${digits.slice(1)}` : digits;
      userData.ph = [sha256(normalized)];
    }
    if (input.email) userData.em = [sha256(input.email.trim().toLowerCase())];
    if (input.clientIp && input.clientIp !== "unknown") userData.client_ip_address = input.clientIp;
    if (input.userAgent) userData.client_user_agent = input.userAgent;
    if (input.fbp) userData.fbp = input.fbp;
    if (input.fbc) userData.fbc = input.fbc;

    const customData: Record<string, unknown> = {};
    if (input.value != null) customData.value = input.value;
    if (input.currency) customData.currency = input.currency;
    if (input.contentIds?.length) customData.content_ids = input.contentIds;
    if (input.contentName) customData.content_name = input.contentName;
    if (input.orderNumber) customData.order_number = input.orderNumber;

    const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${META_PIXEL_ID}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: [
          {
            event_name: input.eventName,
            event_time: input.eventTime,
            event_id: input.eventId,
            event_source_url: input.eventSourceUrl ?? undefined,
            action_source: "website",
            user_data: userData,
            custom_data: customData,
          },
        ],
        access_token: token,
      }),
    });
    if (!res.ok) return false;
    const json = (await res.json().catch(() => null)) as { events_received?: number } | null;
    return Boolean(json?.events_received);
  } catch {
    return false;
  }
}

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
