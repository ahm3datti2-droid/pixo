import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/admin-activity";
import { fetchProducts } from "@/lib/data";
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

/** الجدول لسه متعملش (الهجرة ما اتشغلتش) — بنرد 503 صريحة بدل خطأ عام */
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

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function cleanDate(value: unknown): string | null | "invalid" {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || !DATE_RE.test(value)) return "invalid";
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return "invalid";
  return value;
}

function cleanPrice(value: unknown): number | null | "invalid" {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000) return "invalid";
  return n;
}

/**
 * product_id لازم يكون UUID حقيقي من قاعدة البيانات.
 * منتجات الكتالوج الاحتياطية (لما Supabase مش متصل) آيديهاتها نصية،
 * فبنحفظ null بدل ما الإدخال يقع على الـ FK.
 */
function cleanProductId(value: unknown): string | null {
  return typeof value === "string" && UUID_RE.test(value) ? value : null;
}

interface SubscriptionPlanOption {
  key: string;
  product_id: string | null;
  plan_name: string;
  monthly_price: number;
}

/**
 * خطط الاشتراك الشهري من الكتالوج نفسه: أي منتج delivery_type بتاعه
 * subscription (باقات التسويق والاشتراكات الشهرية) بسعره المعلن،
 * وفوقهم دعم PIXO AI Workforce الشهري من details.monthly_fee.
 * مفيش أسعار مخترعة هنا — كلها من fetchProducts.
 */
async function monthlyPlans(): Promise<SubscriptionPlanOption[]> {
  const products = await fetchProducts();
  const plans: SubscriptionPlanOption[] = products
    .filter((p) => p.delivery_type === "subscription")
    .map((p) => ({
      key: `product-${p.id}`,
      product_id: cleanProductId(p.id),
      plan_name: p.name,
      monthly_price: p.price,
    }));
  for (const product of products) {
    const fee = product.details?.monthly_fee;
    if (typeof fee === "number" && fee > 0) {
      plans.push({
        key: `ai-support-${product.id}`,
        product_id: cleanProductId(product.id),
        plan_name: "دعم PIXO AI Workforce الشهري",
        monthly_price: fee,
      });
    }
  }
  return plans;
}

/** كود اشتراك PX-SUB-XXXX — حروف وأرقام واضحة من غير ملتبسات */
function generateCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i += 1) suffix += alphabet[randomInt(alphabet.length)];
  return `PX-SUB-${suffix}`;
}

export async function GET(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { data, error } = await guard.admin
    .from("subscriptions")
    .select("*")
    .order("end_date", { ascending: true });
  if (error) {
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
    return NextResponse.json({ error: "تعذر جلب الاشتراكات" }, { status: 500 });
  }
  let plans: SubscriptionPlanOption[] = [];
  try {
    plans = await monthlyPlans();
  } catch {
    plans = [];
  }
  return NextResponse.json({ subscriptions: data ?? [], plans });
}

export async function POST(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const clientName = cleanText(body.client_name, 100);
  if (!clientName || clientName.length < 2) {
    return NextResponse.json({ error: "اسم العميل مطلوب" }, { status: 400 });
  }
  const phone = normalizeEgyptianMobile(typeof body.phone === "string" ? body.phone : "");
  if (!/^01[0125]\d{8}$/.test(phone)) {
    return NextResponse.json(
      { error: "رقم الموبايل غير صحيح — اكتبه بصيغة 01xxxxxxxxx" },
      { status: 400 }
    );
  }
  const planName = cleanText(body.plan_name, 160);
  if (!planName || planName.length < 2) {
    return NextResponse.json({ error: "اسم الخطة مطلوب" }, { status: 400 });
  }
  const monthlyPrice = cleanPrice(body.monthly_price);
  if (monthlyPrice === "invalid" || monthlyPrice === null) {
    return NextResponse.json({ error: "السعر الشهري لازم يكون رقم صحيح" }, { status: 400 });
  }
  const startDate = cleanDate(body.start_date);
  const endDate = cleanDate(body.end_date);
  if (startDate === "invalid" || startDate === null) {
    return NextResponse.json({ error: "تاريخ البداية غير صحيح" }, { status: 400 });
  }
  if (endDate === "invalid" || endDate === null) {
    return NextResponse.json({ error: "تاريخ النهاية غير صحيح" }, { status: 400 });
  }
  if (endDate < startDate) {
    return NextResponse.json({ error: "تاريخ النهاية لازم يكون بعد تاريخ البداية" }, { status: 400 });
  }
  const status =
    typeof body.status === "string" && (STATUSES as readonly string[]).includes(body.status)
      ? body.status
      : "active";

  const base = {
    client_name: clientName,
    phone,
    product_id: cleanProductId(body.product_id),
    plan_name: planName,
    monthly_price: monthlyPrice,
    status,
    start_date: startDate,
    end_date: endDate,
    notes: cleanText(body.notes, 1000),
  };

  // الكود فريد في قاعدة البيانات — لو اصطدم بكود موجود بنولّد غيره ونعيد المحاولة
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const { data, error } = await guard.admin
      .from("subscriptions")
      .insert({ ...base, code: generateCode() })
      .select("*")
      .single();
    if (!error) {
      void logAdminActivity(guard.admin, guard.email, "create", "subscription", String(data.id), {
        client_name: clientName,
        plan_name: planName,
        code: data.code,
      });
      return NextResponse.json({ subscription: data }, { status: 201 });
    }
    if (isMissingTable(error)) return NextResponse.json({ error: MISSING_TABLES }, { status: 503 });
    if (error.code === "23505") continue;
    if (error.code === "23503") {
      return NextResponse.json({ error: "المنتج المختار مش موجود في الكتالوج" }, { status: 400 });
    }
    return NextResponse.json({ error: "تعذر إنشاء الاشتراك" }, { status: 500 });
  }
  return NextResponse.json(
    { error: "تعذر توليد كود اشتراك فريد — جرّب تاني" },
    { status: 500 }
  );
}
