import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";
import { normalizeEgyptianMobile } from "@/lib/validation";

export const dynamic = "force-dynamic";

const STATUSES = ["active", "paused", "expired", "cancelled"] as const;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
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

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  // بنجيب الاشتراك الحالي الأول عشان نتحقق من التواريخ بعد الدمج،
  // ونفرّق بين «مش موجود» و«الجدول لسه متعملش»
  const existing = await guard.admin
    .from("subscriptions")
    .select("id, start_date, end_date")
    .eq("id", id)
    .maybeSingle();
  if (existing.error) {
    if (isMissingTable(existing.error)) {
      return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
    }
    return NextResponse.json({ error: "تعذر تحديث الاشتراك" }, { status: 500 });
  }
  if (!existing.data) return NextResponse.json({ error: "الاشتراك مش موجود" }, { status: 404 });

  const payload: Record<string, unknown> = {};

  if ("client_name" in body) {
    const value = typeof body.client_name === "string" ? body.client_name.trim() : "";
    if (value.length < 2) return NextResponse.json({ error: "اسم العميل مطلوب" }, { status: 400 });
    payload.client_name = value.slice(0, 100);
  }
  if ("phone" in body) {
    const phone = normalizeEgyptianMobile(typeof body.phone === "string" ? body.phone : "");
    if (!/^01[0125]\d{8}$/.test(phone)) {
      return NextResponse.json(
        { error: "رقم الموبايل غير صحيح — اكتبه بصيغة 01xxxxxxxxx" },
        { status: 400 }
      );
    }
    payload.phone = phone;
  }
  if ("plan_name" in body) {
    const value = typeof body.plan_name === "string" ? body.plan_name.trim() : "";
    if (value.length < 2) return NextResponse.json({ error: "اسم الخطة مطلوب" }, { status: 400 });
    payload.plan_name = value.slice(0, 160);
  }
  if ("product_id" in body) {
    payload.product_id =
      typeof body.product_id === "string" && UUID_RE.test(body.product_id) ? body.product_id : null;
  }
  if ("monthly_price" in body) {
    const n = Number(body.monthly_price);
    if (!Number.isFinite(n) || n < 0 || n > 10_000_000) {
      return NextResponse.json({ error: "السعر الشهري لازم يكون رقم صحيح" }, { status: 400 });
    }
    payload.monthly_price = n;
  }
  if ("status" in body) {
    if (typeof body.status !== "string" || !(STATUSES as readonly string[]).includes(body.status)) {
      return NextResponse.json({ error: "حالة الاشتراك غير صحيحة" }, { status: 400 });
    }
    payload.status = body.status;
  }
  if ("start_date" in body) {
    const value = cleanDate(body.start_date);
    if (value === "invalid" || value === null) {
      return NextResponse.json({ error: "تاريخ البداية غير صحيح" }, { status: 400 });
    }
    payload.start_date = value;
  }
  if ("end_date" in body) {
    const value = cleanDate(body.end_date);
    if (value === "invalid" || value === null) {
      return NextResponse.json({ error: "تاريخ النهاية غير صحيح" }, { status: 400 });
    }
    payload.end_date = value;
  }
  const mergedStart = String(payload.start_date ?? existing.data.start_date ?? "");
  const mergedEnd = String(payload.end_date ?? existing.data.end_date ?? "");
  if (mergedStart && mergedEnd && mergedEnd < mergedStart) {
    return NextResponse.json({ error: "تاريخ النهاية لازم يكون بعد تاريخ البداية" }, { status: 400 });
  }
  if ("notes" in body) {
    if (body.notes !== null && typeof body.notes !== "string") {
      return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
    }
    const trimmed = typeof body.notes === "string" ? body.notes.trim() : "";
    payload.notes = trimmed ? trimmed.slice(0, 1000) : null;
  }
  if ("renewal_requested_at" in body) {
    // null لمسح طلب التجديد بعد التعامل معاه، أو تاريخ ISO لتسجيله يدوياً
    if (body.renewal_requested_at === null) {
      payload.renewal_requested_at = null;
    } else if (
      typeof body.renewal_requested_at === "string" &&
      !Number.isNaN(new Date(body.renewal_requested_at).getTime())
    ) {
      payload.renewal_requested_at = new Date(body.renewal_requested_at).toISOString();
    } else {
      return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
    }
  }

  if (Object.keys(payload).length === 0) {
    return NextResponse.json({ error: "مفيش بيانات للتحديث" }, { status: 400 });
  }
  payload.updated_at = new Date().toISOString();

  const { data, error } = await guard.admin
    .from("subscriptions")
    .update(payload)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) {
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
    if (error.code === "23503") {
      return NextResponse.json({ error: "المنتج المختار مش موجود في الكتالوج" }, { status: 400 });
    }
    return NextResponse.json({ error: "تعذر تحديث الاشتراك" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "الاشتراك مش موجود" }, { status: 404 });
  return NextResponse.json({ subscription: data });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const { data, error } = await guard.admin
    .from("subscriptions")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
    if (error.code === "23503") {
      return NextResponse.json(
        { error: "مش قادرين نحذف الاشتراك لأن فيه مدفوعات مرتبطة بيه" },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "تعذر حذف الاشتراك" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "الاشتراك مش موجود" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
