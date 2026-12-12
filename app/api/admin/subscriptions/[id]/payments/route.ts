import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { adminGuard, readJson } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/admin-activity";

export const dynamic = "force-dynamic";

const METHODS = ["instapay", "vodafone_cash", "cash", "transfer"] as const;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MISSING_TABLES =
  "جداول الاشتراكات لسه مش جاهزة على قاعدة البيانات — شغّل هجرة الاشتراكات الأول وبعدين جرّب تاني";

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

function cleanDate(value: unknown): string | null | "invalid" {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || !DATE_RE.test(value)) return "invalid";
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return "invalid";
  return value;
}

async function requireSubscription(
  admin: SupabaseClient,
  id: string
): Promise<NextResponse | null> {
  const { data, error } = await admin.from("subscriptions").select("id").eq("id", id).maybeSingle();
  if (error) {
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
    return NextResponse.json({ error: "تعذر جلب الاشتراك" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "الاشتراك مش موجود" }, { status: 404 });
  return null;
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const missing = await requireSubscription(guard.admin, id);
  if (missing) return missing;
  const { data, error } = await guard.admin
    .from("subscription_payments")
    .select("*")
    .eq("subscription_id", id)
    .order("paid_at", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) {
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
    return NextResponse.json({ error: "تعذر جلب مدفوعات الاشتراك" }, { status: 500 });
  }
  return NextResponse.json({ payments: data ?? [] });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const missing = await requireSubscription(guard.admin, id);
  if (missing) return missing;

  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) {
    return NextResponse.json({ error: "المبلغ لازم يكون رقم أكبر من صفر" }, { status: 400 });
  }
  if (typeof body.method !== "string" || !(METHODS as readonly string[]).includes(body.method)) {
    return NextResponse.json({ error: "طريقة الدفع غير صحيحة" }, { status: 400 });
  }
  const periodStart = cleanDate(body.period_start);
  const periodEnd = cleanDate(body.period_end);
  const paidAt = cleanDate(body.paid_at);
  if (periodStart === "invalid" || periodStart === null) {
    return NextResponse.json({ error: "تاريخ بداية الفترة غير صحيح" }, { status: 400 });
  }
  if (periodEnd === "invalid" || periodEnd === null) {
    return NextResponse.json({ error: "تاريخ نهاية الفترة غير صحيح" }, { status: 400 });
  }
  if (periodEnd < periodStart) {
    return NextResponse.json(
      { error: "تاريخ نهاية الفترة لازم يكون بعد تاريخ بدايتها" },
      { status: 400 }
    );
  }
  if (paidAt === "invalid" || paidAt === null) {
    return NextResponse.json({ error: "تاريخ الدفع غير صحيح" }, { status: 400 });
  }
  const notes =
    typeof body.notes === "string" && body.notes.trim() ? body.notes.trim().slice(0, 500) : null;

  const { data, error } = await guard.admin
    .from("subscription_payments")
    .insert({
      subscription_id: id,
      amount,
      method: body.method,
      period_start: periodStart,
      period_end: periodEnd,
      paid_at: paidAt,
      notes,
    })
    .select("*")
    .single();
  if (error) {
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
    return NextResponse.json({ error: "تعذر تسجيل الدفعة" }, { status: 500 });
  }
  void logAdminActivity(guard.admin, guard.email, "payment", "subscription", id, {
    amount,
    method: body.method,
    payment_id: data.id,
  });
  return NextResponse.json({ payment: data }, { status: 201 });
}
