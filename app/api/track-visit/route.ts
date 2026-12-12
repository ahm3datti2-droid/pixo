import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminClient } from "@/lib/supabase-admin";
import { rateLimitResponse } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * تسجيل زيارة جاية من رابط شريك تسويق (?ref=) أو حملة (utm_*).
 * بيتبعت من المتصفح مرة واحدة عند تحميل الصفحة اللي فيها المعاملات.
 * مفيش بيانات شخصية — أكواد ووسوم ومسار الصفحة بس.
 */
const trackVisitSchema = z.object({
  affiliate_code: z.string().trim().max(64).optional().nullable().or(z.literal("")),
  utm_source: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  utm_medium: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  utm_campaign: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  landing_path: z.string().trim().max(300).optional().nullable().or(z.literal("")),
});

/** بيهرب رموز الـ LIKE عشان كود فيه % أو _ ميماتش أكواد تانية */
function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export async function POST(req: Request) {
  // حدّ معدل ضد السبام: 30 زيارة في الدقيقة لنفس الـ IP
  const limited = rateLimitResponse(req, "track-visit", 30);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  }

  const parsed = trackVisitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات الزيارة مش صحيحة" }, { status: 400 });
  }
  const input = parsed.data;
  const affiliateCode = input.affiliate_code?.trim() || null;
  const utmSource = input.utm_source?.trim() || null;
  const utmMedium = input.utm_medium?.trim() || null;
  const utmCampaign = input.utm_campaign?.trim() || null;
  const landingPath = input.landing_path?.trim() || null;

  // مفيش أي مصدر في الطلب — مفيش حاجة تتسجل، وده مش خطأ
  if (!affiliateCode && !utmSource && !utmMedium && !utmCampaign) {
    return NextResponse.json({ ok: true });
  }

  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "خدمة تتبع الزيارات مش متاحة حالياً" },
      { status: 503 }
    );
  }

  const { error: insertError } = await admin.from("campaign_visits").insert({
    affiliate_code: affiliateCode,
    utm_source: utmSource,
    utm_medium: utmMedium,
    utm_campaign: utmCampaign,
    landing_path: landingPath,
  });
  if (insertError) {
    // غالباً الجدول لسه مش موجود (قبل الـ migration) — بنقولها بصراحة
    console.error("track-visit: تعذر تسجيل الزيارة", insertError.message);
    return NextResponse.json(
      { error: "خدمة تتبع الزيارات مش متاحة حالياً" },
      { status: 503 }
    );
  }

  // لو الكود بتاع شريك مفعّل، بنزود عدّاد زياراته.
  // كود غير معروف أو شريك مش مفعّل مش خطأ — الزيارة اتسجلت وخلاص.
  if (affiliateCode) {
    try {
      const { data: affiliate } = await admin
        .from("affiliates")
        .select("id, visits_count")
        .ilike("code", escapeLikePattern(affiliateCode))
        .eq("status", "active")
        .maybeSingle();
      if (affiliate) {
        const { error: updateError } = await admin
          .from("affiliates")
          .update({ visits_count: Number(affiliate.visits_count ?? 0) + 1 })
          .eq("id", affiliate.id);
        if (updateError) {
          console.error("track-visit: تعذر زيادة عدّاد زيارات الشريك", updateError.message);
        }
      }
    } catch (err) {
      console.error("track-visit: تعذر زيادة عدّاد زيارات الشريك", err);
    }
  }

  return NextResponse.json({ ok: true });
}
