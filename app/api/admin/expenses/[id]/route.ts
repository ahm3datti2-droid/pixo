import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/admin-activity";

export const dynamic = "force-dynamic";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TABLES_MISSING_ERROR =
  "جدول المصروفات لسه مش جاهز في قاعدة البيانات — طبّق هجرة المرحلة الرابعة الأول وبعدين ارجع للصفحة دي";
const EXPENSE_COLUMNS = "id, title, category, amount, expense_date, notes, created_by, created_at";

interface DbError {
  code?: string;
  message?: string;
}

/** جدول المصروفات لسه متعملش (الهجرة ما اتشغلتش) — بنرد 503 صريحة */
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

function missingTableResponse() {
  return NextResponse.json({ error: TABLES_MISSING_ERROR, tables_missing: true }, { status: 503 });
}

function isValidDateStr(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

interface ExpensePatch {
  title?: string;
  category?: string;
  amount?: number;
  expense_date?: string;
  notes?: string | null;
}

/** تحقق من تعديل جزئي — الحقول المرسلة بس هي اللي بتتعدل */
function validateExpensePatch(
  body: Record<string, unknown>
): { patch: ExpensePatch } | { error: string } {
  const patch: ExpensePatch = {};

  if ("title" in body) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) return { error: "عنوان المصروف مطلوب" };
    if (title.length > 200) return { error: "عنوان المصروف طويل زيادة — أقصاه 200 حرف" };
    patch.title = title;
  }

  if ("amount" in body) {
    const amount = Number(body.amount);
    if (body.amount === null || body.amount === "" || !Number.isFinite(amount)) {
      return { error: "مبلغ المصروف لازم يكون رقم" };
    }
    if (amount <= 0) return { error: "مبلغ المصروف لازم يكون أكبر من صفر" };
    if (amount > 10_000_000) return { error: "مبلغ المصروف كبير زيادة عن الحد المسموح" };
    patch.amount = Math.round(amount * 100) / 100;
  }

  if ("expense_date" in body) {
    if (typeof body.expense_date !== "string" || !isValidDateStr(body.expense_date)) {
      return { error: "تاريخ المصروف غير صحيح" };
    }
    patch.expense_date = body.expense_date;
  }

  if ("category" in body) {
    const category = typeof body.category === "string" ? body.category.trim() : "";
    if (category.length > 100) return { error: "تصنيف المصروف طويل زيادة — أقصاه 100 حرف" };
    patch.category = category || "أخرى";
  }

  if ("notes" in body) {
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    if (notes.length > 1000) return { error: "ملاحظات المصروف طويلة زيادة — أقصاها 1000 حرف" };
    patch.notes = notes || null;
  }

  if (Object.keys(patch).length === 0) {
    return { error: "مفيش بيانات للتعديل" };
  }
  return { patch };
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  if (!id) return NextResponse.json({ error: "المصروف غير موجود" }, { status: 404 });

  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const validated = validateExpensePatch(body);
  if ("error" in validated) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const { data, error } = await guard.admin
    .from("expenses")
    .update(validated.patch)
    .eq("id", id)
    .select(EXPENSE_COLUMNS)
    .maybeSingle();

  if (error) {
    if (isMissingTable(error)) return missingTableResponse();
    return NextResponse.json({ error: "تعذر تعديل المصروف" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "المصروف غير موجود" }, { status: 404 });

  await logAdminActivity(guard.admin, guard.email, "update", "expense", String(data.id), {
    title: data.title,
    amount: Number(data.amount),
  });

  return NextResponse.json({ expense: data });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  if (!id) return NextResponse.json({ error: "المصروف غير موجود" }, { status: 404 });

  const { data, error } = await guard.admin
    .from("expenses")
    .delete()
    .eq("id", id)
    .select(EXPENSE_COLUMNS)
    .maybeSingle();

  if (error) {
    if (isMissingTable(error)) return missingTableResponse();
    return NextResponse.json({ error: "تعذر حذف المصروف" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "المصروف غير موجود" }, { status: 404 });

  await logAdminActivity(guard.admin, guard.email, "delete", "expense", String(data.id), {
    title: data.title,
    amount: Number(data.amount),
  });

  return NextResponse.json({ ok: true });
}
