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

const TEXT_FIELDS = [
  "name",
  "phone",
  "business_type",
  "governorate",
  "city",
  "service",
  "source",
  "notes",
] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const payload: Record<string, unknown> = {};

  for (const field of TEXT_FIELDS) {
    if (!(field in body)) continue;
    const value = body[field];
    if (value !== null && typeof value !== "string") {
      return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
    }
    const trimmed = typeof value === "string" ? value.trim() : null;
    if ((field === "name" || field === "phone") && !trimmed) {
      return NextResponse.json(
        { error: field === "name" ? "اسم العميل مطلوب" : "رقم الهاتف مطلوب" },
        { status: 400 }
      );
    }
    payload[field] = trimmed ? trimmed : null;
  }

  if ("budget" in body) {
    const value = body.budget;
    if (value === null || value === "") {
      payload.budget = null;
    } else {
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0) {
        return NextResponse.json({ error: "الميزانية لازم تكون رقم صحيح" }, { status: 400 });
      }
      payload.budget = n;
    }
  }

  if ("status" in body) {
    const status = normalizeLeadStatus(body.status);
    if (!status) {
      return NextResponse.json({ error: "حالة العميل غير صحيحة" }, { status: 400 });
    }
    payload.status = status;
  }

  if ("next_followup" in body) {
    const value = body.next_followup;
    if (value === null || value === "") {
      payload.next_followup = null;
    } else if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      payload.next_followup = value;
    } else {
      return NextResponse.json({ error: "تاريخ المتابعة غير صحيح" }, { status: 400 });
    }
  }

  if (Object.keys(payload).length === 0) {
    return NextResponse.json({ error: "مفيش بيانات للتحديث" }, { status: 400 });
  }
  payload.updated_at = new Date().toISOString();

  const { data, error } = await guard.admin
    .from("leads")
    .update(payload)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) return NextResponse.json({ error: "تعذر تحديث العميل المحتمل" }, { status: 500 });
  if (!data) return NextResponse.json({ error: "العميل المحتمل مش موجود" }, { status: 404 });
  void logAdminActivity(
    guard.admin,
    guard.email,
    "update",
    "lead",
    id,
    payload.status
      ? { status: payload.status }
      : { fields: Object.keys(payload).filter((f) => f !== "updated_at") }
  );
  return NextResponse.json({ lead: data });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const { data, error } = await guard.admin.from("leads").delete().eq("id", id).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: "تعذر حذف العميل المحتمل" }, { status: 500 });
  if (!data) return NextResponse.json({ error: "العميل المحتمل مش موجود" }, { status: 404 });
  void logAdminActivity(guard.admin, guard.email, "delete", "lead", id);
  return NextResponse.json({ ok: true });
}
