import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminClient } from "@/lib/supabase-admin";
import { rateLimitResponse } from "@/lib/rate-limit";
import { normalizeEgyptianMobile } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * بحث العميل عن اشتراكه برقم الموبايل + كود الاشتراك، من غير حساب.
 * رسالة الخطأ موحّدة للكود غير الموجود والموبايل الغلط، عشان وجود
 * الاشتراك نفسه ميتسرّبش لحد بيخمّن أكواد.
 */
const NOT_FOUND = "مش لاقيين اشتراك بالبيانات دي";
const MISSING_TABLES = "خدمة متابعة الاشتراكات لسه مش جاهزة — كلمنا على واتساب وهنساعدك";

const lookupSchema = z.object({
  action: z.enum(["lookup", "renew"]).optional().default("lookup"),
  phone: z.string().trim().min(1).max(20),
  code: z.string().trim().min(1).max(30),
});

interface DbError {
  code?: string;
  message?: string;
}

function isMissingTable(error: DbError | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const message = (error.message ?? "").toLowerCase();
  return (
    message.includes("could not find the table") ||
    message.includes("does not exist") ||
    message.includes("schema cache")
  );
}

/** النهاردة بتوقيت القاهرة بصيغة YYYY-MM-DD */
function cairoToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function daysBetween(fromKey: string, toKey: string): number {
  const from = new Date(`${fromKey}T00:00:00Z`).getTime();
  const to = new Date(`${toKey}T00:00:00Z`).getTime();
  return Math.round((to - from) / 86_400_000);
}

export async function POST(req: Request) {
  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
  }

  // حدّ معدل: 5 محاولات في الدقيقة لنفس الـ IP، للبحث وطلب التجديد معاً
  const limited = rateLimitResponse(req, "subscriptions-lookup", 5);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: NOT_FOUND }, { status: 404 });
  }

  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: NOT_FOUND }, { status: 404 });
  }
  const phone = normalizeEgyptianMobile(parsed.data.phone);
  const code = parsed.data.code.trim().toUpperCase();
  if (!/^01[0125]\d{8}$/.test(phone) || !/^PX-SUB-[A-Z0-9]{4}$/.test(code)) {
    return NextResponse.json({ error: NOT_FOUND }, { status: 404 });
  }

  const { data: subscription, error } = await admin
    .from("subscriptions")
    .select(
      "id, code, client_name, phone, plan_name, monthly_price, status, start_date, end_date, renewal_requested_at"
    )
    .eq("code", code)
    .maybeSingle();
  if (error) {
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
    return NextResponse.json({ error: NOT_FOUND }, { status: 404 });
  }
  // الموبايل لازم يطابق صاحب الاشتراك — نفس رسالة «غير موجود» بالظبط
  if (!subscription || normalizeEgyptianMobile(String(subscription.phone ?? "")) !== phone) {
    return NextResponse.json({ error: NOT_FOUND }, { status: 404 });
  }

  if (parsed.data.action === "renew") {
    const requestedAt = new Date().toISOString();
    const { error: updateError } = await admin
      .from("subscriptions")
      .update({ renewal_requested_at: requestedAt, updated_at: requestedAt })
      .eq("id", subscription.id);
    if (updateError) {
      if (isMissingTable(updateError)) {
        return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
      }
      return NextResponse.json(
        { error: "تعذر تسجيل طلب التجديد — كلمنا على واتساب وهنساعدك" },
        { status: 500 }
      );
    }
    return NextResponse.json({ ok: true, renewal_requested_at: requestedAt });
  }

  const { data: payments, error: paymentsError } = await admin
    .from("subscription_payments")
    .select("id, amount, method, period_start, period_end, paid_at")
    .eq("subscription_id", subscription.id)
    .order("paid_at", { ascending: false })
    .order("created_at", { ascending: false });
  if (paymentsError && isMissingTable(paymentsError)) {
    return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
  }

  const endDate = String(subscription.end_date ?? "").slice(0, 10);
  return NextResponse.json({
    subscription: {
      code: subscription.code,
      client_name: subscription.client_name,
      plan_name: subscription.plan_name,
      monthly_price: Number(subscription.monthly_price ?? 0),
      status: subscription.status,
      start_date: String(subscription.start_date ?? "").slice(0, 10),
      end_date: endDate,
      days_remaining: endDate ? daysBetween(cairoToday(), endDate) : null,
      renewal_requested_at: subscription.renewal_requested_at ?? null,
    },
    payments: (paymentsError ? [] : (payments ?? [])).map((p) => ({
      id: p.id,
      amount: Number(p.amount ?? 0),
      method: p.method,
      period_start: String(p.period_start ?? "").slice(0, 10),
      period_end: String(p.period_end ?? "").slice(0, 10),
      paid_at: p.paid_at,
    })),
  });
}
