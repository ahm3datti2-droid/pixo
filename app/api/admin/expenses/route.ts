import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/admin-activity";

export const dynamic = "force-dynamic";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const LIST_LIMIT = 1000;
const TABLES_MISSING_ERROR =
  "جدول المصروفات لسه مش جاهز في قاعدة البيانات — طبّق هجرة المرحلة الرابعة الأول وبعدين ارجع للصفحة دي";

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

/** تاريخ النهاردة بتوقيت القاهرة YYYY-MM-DD */
function todayCairo(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isValidDateStr(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

interface ExpenseInput {
  title: string;
  category: string;
  amount: number;
  expense_date: string;
  notes: string | null;
}

/** تحقق من بيانات مصروف جديد — بيرجع البيانات النضيفة أو رسالة خطأ عربية */
function validateExpenseInput(
  body: Record<string, unknown>
): { input: ExpenseInput } | { error: string } {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) return { error: "عنوان المصروف مطلوب" };
  if (title.length > 200) return { error: "عنوان المصروف طويل زيادة — أقصاه 200 حرف" };

  const amount = Number(body.amount);
  if (body.amount === null || body.amount === undefined || body.amount === "" || !Number.isFinite(amount)) {
    return { error: "مبلغ المصروف لازم يكون رقم" };
  }
  if (amount <= 0) return { error: "مبلغ المصروف لازم يكون أكبر من صفر" };
  if (amount > 10_000_000) return { error: "مبلغ المصروف كبير زيادة عن الحد المسموح" };

  let expenseDate = todayCairo();
  if (body.expense_date !== null && body.expense_date !== undefined && body.expense_date !== "") {
    if (typeof body.expense_date !== "string" || !isValidDateStr(body.expense_date)) {
      return { error: "تاريخ المصروف غير صحيح" };
    }
    expenseDate = body.expense_date;
  }

  const categoryRaw = typeof body.category === "string" ? body.category.trim() : "";
  if (categoryRaw.length > 100) return { error: "تصنيف المصروف طويل زيادة — أقصاه 100 حرف" };
  const category = categoryRaw || "أخرى";

  const notesRaw = typeof body.notes === "string" ? body.notes.trim() : "";
  if (notesRaw.length > 1000) return { error: "ملاحظات المصروف طويلة زيادة — أقصاها 1000 حرف" };

  return {
    input: {
      title,
      category,
      amount: Math.round(amount * 100) / 100,
      expense_date: expenseDate,
      notes: notesRaw || null,
    },
  };
}

export async function GET(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;

  const monthParam = new URL(req.url).searchParams.get("month");
  let month: string | null = null;
  if (monthParam !== null && monthParam !== "") {
    if (!MONTH_RE.test(monthParam)) {
      return NextResponse.json({ error: "الشهر المطلوب غير صحيح" }, { status: 400 });
    }
    month = monthParam;
  }

  let query = guard.admin
    .from("expenses")
    .select("id, title, category, amount, expense_date, notes, created_by, created_at")
    .order("expense_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(LIST_LIMIT);
  if (month) {
    const [y, m] = month.split("-").map(Number);
    const nextMonth = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
    query = query.gte("expense_date", `${month}-01`).lt("expense_date", nextMonth);
  }

  const { data, error } = await query;
  if (error) {
    if (isMissingTable(error)) return missingTableResponse();
    return NextResponse.json({ error: "تعذر جلب المصروفات" }, { status: 500 });
  }

  const expenses = data ?? [];
  const total = Math.round(
    expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0) * 100
  ) / 100;
  return NextResponse.json({
    expenses,
    total,
    count: expenses.length,
    month,
    truncated: expenses.length >= LIST_LIMIT,
  });
}

export async function POST(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;

  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const validated = validateExpenseInput(body);
  if ("error" in validated) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const { data, error } = await guard.admin
    .from("expenses")
    .insert({ ...validated.input, created_by: guard.email })
    .select("id, title, category, amount, expense_date, notes, created_by, created_at")
    .single();

  if (error) {
    if (isMissingTable(error)) return missingTableResponse();
    return NextResponse.json({ error: "تعذر تسجيل المصروف" }, { status: 500 });
  }

  await logAdminActivity(guard.admin, guard.email, "create", "expense", String(data.id), {
    title: data.title,
    amount: Number(data.amount),
  });

  return NextResponse.json({ expense: data }, { status: 201 });
}
