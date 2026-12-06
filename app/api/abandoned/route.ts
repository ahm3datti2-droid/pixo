import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase-admin";
import { rateLimitResponse } from "@/lib/rate-limit";
import { isValidEgyptianPhone } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * تسجيل طلب لم يكتمل: العميل كتب رقم موبايل صحيح في صفحة الدفع
 * وسيب الصفحة من غير ما يبعت الطلب. بتتبعت مرة واحدة من المتصفح
 * بـ sendBeacon عند مغادرة الصفحة.
 */
export async function POST(req: Request) {
  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "الخدمة غير متاحة دلوقتي" }, { status: 503 });
  }

  // حدّ معدل ضد السبام: 10 محاولات في الدقيقة لنفس الـ IP
  const limited = rateLimitResponse(req, "abandoned", 10);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  }

  const { phone, product_slug } = (body ?? {}) as { phone?: unknown; product_slug?: unknown };
  if (typeof phone !== "string" || !isValidEgyptianPhone(phone)) {
    return NextResponse.json({ error: "رقم الموبايل غير صحيح" }, { status: 400 });
  }
  if (typeof product_slug !== "string" || product_slug.trim().length === 0 || product_slug.length > 200) {
    return NextResponse.json({ error: "المنتج غير صحيح" }, { status: 400 });
  }

  const cleanPhone = phone.replace(/\D/g, "");
  const slug = product_slug.trim();

  // منع التكرار: لو نفس الرقم والمنتج اتسجلوا في آخر 24 ساعة، بنكتفي
  // بالتسجيل الأول — المتابعة مرة واحدة كفاية.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: existing } = await admin
    .from("abandoned_checkouts")
    .select("id")
    .eq("phone", cleanPhone)
    .eq("product_slug", slug)
    .gte("created_at", since)
    .limit(1);
  if (existing && existing.length > 0) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  const { error } = await admin.from("abandoned_checkouts").insert({ phone: cleanPhone, product_slug: slug });
  if (error) {
    return NextResponse.json({ error: "تعذر حفظ البيانات" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
