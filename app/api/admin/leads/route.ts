import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/admin-activity";

export const dynamic = "force-dynamic";

const LEAD_STATUSES = [
  "new",
  "contacted",
  "interested",
  "quote_sent",
  "awaiting_payment",
  "won",
  "in_progress",
  "delivered",
  "not_agreed",
] as const;

// حالات قديمة قبل تحديث مراحل CRM — بتتقبل وتتطبع للحالة الجديدة المقابلة
const LEGACY_LEAD_STATUSES: Record<string, string> = {
  negotiating: "interested",
  not_interested: "not_agreed",
};

function normalizeLeadStatus(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if ((LEAD_STATUSES as readonly string[]).includes(value)) return value;
  return LEGACY_LEAD_STATUSES[value] ?? null;
}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function cleanBudget(value: unknown): number | null | "invalid" {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return "invalid";
  return n;
}

function cleanDate(value: unknown): string | null | "invalid" {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "invalid";
  return value;
}

export async function GET(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { data, error } = await guard.admin
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "تعذر جلب العملاء المحتملين" }, { status: 500 });
  return NextResponse.json({ leads: data ?? [] });
}

export async function POST(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const name = cleanText(body.name);
  const phone = cleanText(body.phone);
  if (!name) return NextResponse.json({ error: "اسم العميل مطلوب" }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "رقم الهاتف مطلوب" }, { status: 400 });

  const budget = cleanBudget(body.budget);
  if (budget === "invalid") return NextResponse.json({ error: "الميزانية لازم تكون رقم صحيح" }, { status: 400 });
  const nextFollowup = cleanDate(body.next_followup);
  if (nextFollowup === "invalid") return NextResponse.json({ error: "تاريخ المتابعة غير صحيح" }, { status: 400 });

  const status = normalizeLeadStatus(body.status) ?? "new";

  const { data, error } = await guard.admin
    .from("leads")
    .insert({
      name,
      phone,
      business_type: cleanText(body.business_type),
      governorate: cleanText(body.governorate),
      city: cleanText(body.city),
      service: cleanText(body.service),
      budget,
      source: cleanText(body.source) ?? "website",
      notes: cleanText(body.notes),
      status,
      next_followup: nextFollowup,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: "تعذر إضافة العميل المحتمل" }, { status: 500 });
  void logAdminActivity(guard.admin, guard.email, "create", "lead", String(data.id), { name, status });
  return NextResponse.json({ lead: data }, { status: 201 });
}
