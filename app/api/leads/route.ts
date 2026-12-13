import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminClient } from "@/lib/supabase-admin";
import { leadSchema } from "@/lib/validation";
import { rateLimitResponse } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * مصدر الزيارة (كود شريك / وسوم حملة) اللي المتصفح بيبعته مع الطلب.
 * بيتحقق منه لوحده: لو القيم مش صالحة بتتتجاهل خالص، وطلب الاستشارة
 * نفسه مبيفشلش أبداً بسبب التتبع.
 */
const attributionSchema = z.object({
  affiliate_code: z.string().trim().max(64).optional().nullable().or(z.literal("")),
  utm_source: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  utm_medium: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  utm_campaign: z.string().trim().max(120).optional().nullable().or(z.literal("")),
});

function parseAttribution(body: unknown): Record<string, string> {
  const parsed = attributionSchema.safeParse(body);
  if (!parsed.success) return {};
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(parsed.data)) {
    const cleaned = value?.trim();
    if (cleaned) result[key] = cleaned;
  }
  return result;
}

/** هل خطأ الإدخال سببه إن أعمدة التتبع لسه مش موجودة في الجدول؟ */
function isMissingAttributionColumn(error: { code?: string; message?: string }): boolean {
  if (error.code === "42703" || error.code === "PGRST204") return true;
  const message = error.message ?? "";
  return /affiliate_code|utm_source|utm_medium|utm_campaign/.test(message);
}

export async function POST(req: Request) {
  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "خدمة الاستشارات مش متاحة حالياً — كلمنا واتساب" },
      { status: 503 }
    );
  }

  // حدّ معدل ضد السبام: 5 طلبات في الدقيقة لنفس الـ IP
  const limited = rateLimitResponse(req, "leads", 5);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات الطلب مش صحيحة" },
      { status: 400 }
    );
  }
  const input = parsed.data;

  // Honeypot
  if (input.website && input.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  // الوقت المناسب للمكالمة والرسالة بيتحفظوا مع بعض في notes
  const notesParts: string[] = [];
  if (input.call_time) notesParts.push(`الوقت المناسب للمكالمة: ${input.call_time}`);
  if (input.message) notesParts.push(input.message);

  // مصدر الطلب: استشارة من الفورم أو من مساعد الشات في الموقع.
  // أي قيمة بره القائمة المسموحة بتتجاهل وبترجع للافتراضي.
  const rawSource = (body as { source?: unknown } | null)?.source;
  const source =
    rawSource === "chat" || rawSource === "consultation" || rawSource === "store-offer" || rawSource === "website-design"
      ? rawSource
      : "consultation";

  const leadRow = {
    name: input.name,
    phone: input.phone,
    business_type: input.business_type || null,
    governorate: null,
    city: input.city || null,
    service: input.service || null,
    budget: input.budget ?? null,
    source,
    notes: notesParts.length > 0 ? notesParts.join("\n") : null,
    status: "new",
  };

  // مصدر الزيارة بيتحفظ زي ما هو — حتى لو كود الشريك غير معروف،
  // ده مش سبب يفشل طلب الاستشارة.
  const attribution = parseAttribution(body);
  let { error } = await admin.from("leads").insert({ ...leadRow, ...attribution });
  if (error && Object.keys(attribution).length > 0 && isMissingAttributionColumn(error)) {
    // أعمدة التتبع لسه مش موجودة (قبل الـ migration) — بنحفظ الطلب
    // من غيرها بدل ما نضيّعه.
    console.error("leads: أعمدة التتبع مش موجودة، بيتحفظ الطلب من غيرها", error.message);
    ({ error } = await admin.from("leads").insert(leadRow));
  }
  if (error) {
    return NextResponse.json(
      { error: "تعذر حفظ طلبك دلوقتي — حاول تاني أو كلمنا واتساب" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
