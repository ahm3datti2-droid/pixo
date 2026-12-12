import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

/**
 * إدارة التسعير (أدمن بس): تكاليف المنتجات من product_costs وسجل تغيير
 * الأسعار من price_history. التكلفة الفاضية = null = غير معروفة، وممنوع
 * تتحول لصفر أبداً عشان الهامش ما يتحسبش على رقم مختلق.
 */

const NUMERIC_FIELDS = [
  "execution_cost",
  "operating_cost",
  "cac",
  "commission_percent",
  "min_price",
] as const;

const DATE_FIELDS = ["offer_start", "offer_end"] as const;

const FIELD_LABELS: Record<string, string> = {
  execution_cost: "تكلفة التنفيذ",
  operating_cost: "تكلفة التشغيل",
  cac: "تكلفة اكتساب العميل",
  commission_percent: "عمولة التسويق",
  min_price: "الحد الأدنى للبيع",
  offer_start: "بداية العرض",
  offer_end: "نهاية العرض",
};

interface DbError {
  code?: string;
  message?: string;
}

/** الجدول مش موجود = الهجرة لسه ما اتشغلتش — رسالة واضحة بدل ما نوقع. */
function isMissingTable(error: DbError | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const message = (error.message ?? "").toLowerCase();
  return (
    message.includes("product_costs") ||
    message.includes("price_history")
  ) && (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find"));
}

function missingTablesResponse() {
  return NextResponse.json(
    {
      error:
        "جداول إدارة التسعير (product_costs و price_history) لسه مش موجودة في قاعدة البيانات — شغّل ملف الهجرة الأول وبعدين حدّث الصفحة",
      tables_missing: true,
    },
    { status: 503 }
  );
}

/** numeric من بوستجرس ممكن ييجي رقم أو نص — بنوحّده لرقم أو null. */
function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * تحقق حقل رقمي: فاضي (null أو نص فاضي) = غير معروف وبيتخزن null،
 * وأي قيمة تانية لازم تكون رقم محدود مش سالب. الصفر الصريح صفر حقيقي.
 */
function cleanNumeric(value: unknown): number | null | "invalid" {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;
  if (typeof value === "boolean" || typeof value === "object") return "invalid";
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return "invalid";
  return n;
}

function cleanDate(value: unknown): string | null | "invalid" {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return "invalid";
  const trimmed = value.trim();
  if (trimmed === "") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return "invalid";
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== trimmed) return "invalid";
  return trimmed;
}

export async function GET(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;

  const [productsRes, costsRes, historyRes] = await Promise.all([
    guard.admin
      .from("products")
      .select("id,name,slug,price,old_price,is_active,delivery_type")
      .order("sort_order", { ascending: true }),
    guard.admin.from("product_costs").select("*"),
    guard.admin
      .from("price_history")
      .select("id,product_id,old_price,new_price,changed_by,created_at")
      .order("created_at", { ascending: false })
      .limit(250),
  ]);

  if (isMissingTable(costsRes.error) || isMissingTable(historyRes.error)) {
    return missingTablesResponse();
  }
  if (productsRes.error) {
    return NextResponse.json({ error: "تعذر جلب المنتجات" }, { status: 500 });
  }
  if (costsRes.error) {
    return NextResponse.json({ error: "تعذر جلب تكاليف المنتجات" }, { status: 500 });
  }
  if (historyRes.error) {
    return NextResponse.json({ error: "تعذر جلب سجل تغيير الأسعار" }, { status: 500 });
  }

  const costsByProduct = new Map<string, Record<string, unknown>>();
  for (const row of costsRes.data ?? []) {
    const r = row as Record<string, unknown>;
    costsByProduct.set(String(r.product_id), {
      product_id: String(r.product_id),
      execution_cost: toNumberOrNull(r.execution_cost),
      operating_cost: toNumberOrNull(r.operating_cost),
      cac: toNumberOrNull(r.cac),
      commission_percent: toNumberOrNull(r.commission_percent),
      min_price: toNumberOrNull(r.min_price),
      offer_start: typeof r.offer_start === "string" ? r.offer_start : null,
      offer_end: typeof r.offer_end === "string" ? r.offer_end : null,
      updated_at: typeof r.updated_at === "string" ? r.updated_at : null,
    });
  }

  // أحدث 5 تغييرات سعر لكل منتج (السجل جاي مرتب من الأحدث)
  const historyByProduct = new Map<string, unknown[]>();
  for (const row of historyRes.data ?? []) {
    const r = row as Record<string, unknown>;
    if (!r.product_id) continue;
    const key = String(r.product_id);
    const list = historyByProduct.get(key) ?? [];
    if (list.length < 5) {
      list.push({
        id: String(r.id),
        product_id: key,
        old_price: toNumberOrNull(r.old_price),
        new_price: toNumberOrNull(r.new_price),
        changed_by: typeof r.changed_by === "string" ? r.changed_by : null,
        created_at: typeof r.created_at === "string" ? r.created_at : null,
      });
      historyByProduct.set(key, list);
    }
  }

  const products = (productsRes.data ?? []).map((row) => {
    const p = row as Record<string, unknown>;
    const id = String(p.id);
    return {
      id,
      name: String(p.name ?? ""),
      slug: String(p.slug ?? ""),
      price: toNumberOrNull(p.price) ?? 0,
      old_price: toNumberOrNull(p.old_price),
      is_active: Boolean(p.is_active),
      delivery_type: typeof p.delivery_type === "string" ? p.delivery_type : null,
      costs: costsByProduct.get(id) ?? null,
      history: historyByProduct.get(id) ?? [],
    };
  });

  return NextResponse.json({ products });
}

export async function PATCH(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const productId = typeof body.product_id === "string" ? body.product_id.trim() : "";
  if (!productId) return NextResponse.json({ error: "معرّف المنتج مطلوب" }, { status: 400 });

  const row: Record<string, unknown> = { product_id: productId };
  let provided = 0;

  for (const field of NUMERIC_FIELDS) {
    if (!(field in body)) continue;
    const value = cleanNumeric(body[field]);
    if (value === "invalid") {
      return NextResponse.json(
        { error: `${FIELD_LABELS[field]} لازم تكون رقم مش سالب، أو فاضية لو غير معروفة` },
        { status: 400 }
      );
    }
    if (field === "commission_percent" && value !== null && value > 100) {
      return NextResponse.json({ error: "عمولة التسويق ما ينفعش تعدي 100%" }, { status: 400 });
    }
    row[field] = value;
    provided += 1;
  }

  for (const field of DATE_FIELDS) {
    if (!(field in body)) continue;
    const value = cleanDate(body[field]);
    if (value === "invalid") {
      return NextResponse.json(
        { error: `${FIELD_LABELS[field]} لازم تكون تاريخ صحيح، أو فاضية لو مفيش عرض` },
        { status: 400 }
      );
    }
    row[field] = value;
    provided += 1;
  }

  if (provided === 0) {
    return NextResponse.json({ error: "مفيش بيانات تكاليف اتبعتت للحفظ" }, { status: 400 });
  }

  const offerStart = typeof row.offer_start === "string" ? row.offer_start : null;
  const offerEnd = typeof row.offer_end === "string" ? row.offer_end : null;
  if (offerStart && offerEnd && offerEnd < offerStart) {
    return NextResponse.json({ error: "نهاية العرض قبل بدايته — راجع التواريخ" }, { status: 400 });
  }

  row.updated_at = new Date().toISOString();

  const { data, error } = await guard.admin
    .from("product_costs")
    .upsert(row, { onConflict: "product_id" })
    .select("*")
    .single();

  if (error) {
    if (isMissingTable(error)) return missingTablesResponse();
    if (error.code === "23503") {
      return NextResponse.json({ error: "المنتج ده مش موجود في الكتالوج" }, { status: 404 });
    }
    return NextResponse.json({ error: "تعذر حفظ تكاليف المنتج" }, { status: 500 });
  }

  const r = data as Record<string, unknown>;
  return NextResponse.json({
    costs: {
      product_id: String(r.product_id),
      execution_cost: toNumberOrNull(r.execution_cost),
      operating_cost: toNumberOrNull(r.operating_cost),
      cac: toNumberOrNull(r.cac),
      commission_percent: toNumberOrNull(r.commission_percent),
      min_price: toNumberOrNull(r.min_price),
      offer_start: typeof r.offer_start === "string" ? r.offer_start : null,
      offer_end: typeof r.offer_end === "string" ? r.offer_end : null,
      updated_at: typeof r.updated_at === "string" ? r.updated_at : null,
    },
  });
}
