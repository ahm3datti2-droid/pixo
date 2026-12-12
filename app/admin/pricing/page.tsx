"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/admin-client";
import { formatPrice } from "@/lib/utils";

/**
 * إدارة التسعير (أدمن بس): تكاليف كل منتج والهامش المتوقع.
 * التكلفة الفاضية = غير معروفة، والهامش ما بيتحسبش غير لما تكلفة
 * التنفيذ والتشغيل واكتساب العميل يكونوا متسجلين كلهم — مفيش صفر مختلق.
 */

interface ProductCosts {
  product_id: string;
  execution_cost: number | null;
  operating_cost: number | null;
  cac: number | null;
  commission_percent: number | null;
  min_price: number | null;
  offer_start: string | null;
  offer_end: string | null;
  updated_at: string | null;
}

interface PriceHistoryEntry {
  id: string;
  product_id: string;
  old_price: number | null;
  new_price: number | null;
  changed_by: string | null;
  created_at: string | null;
}

interface PricingProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  old_price: number | null;
  is_active: boolean;
  delivery_type: string | null;
  costs: ProductCosts | null;
  history: PriceHistoryEntry[];
}

type NumericField = "execution_cost" | "operating_cost" | "cac" | "commission_percent" | "min_price";
type DateField = "offer_start" | "offer_end";

interface Draft {
  execution_cost: string;
  operating_cost: string;
  cac: string;
  commission_percent: string;
  min_price: string;
  offer_start: string;
  offer_end: string;
}

const COST_FIELDS: { key: NumericField; label: string; hint: string }[] = [
  { key: "execution_cost", label: "تكلفة التنفيذ (ج.م)", hint: "غير معروف" },
  { key: "operating_cost", label: "تكلفة التشغيل (ج.م)", hint: "غير معروف" },
  { key: "cac", label: "تكلفة اكتساب العميل (ج.م)", hint: "غير معروف" },
  { key: "commission_percent", label: "عمولة التسويق %", hint: "مش متسجلة" },
  { key: "min_price", label: "الحد الأدنى للبيع (ج.م)", hint: "مش متحدد" },
];

const DELIVERY_LABELS: Record<string, string> = {
  service: "خدمة",
  instant_download: "تحميل فوري",
  subscription: "اشتراك شهري",
};

const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white";
const labelClass = "mb-1.5 block text-sm font-bold text-ink dark:text-white";

function draftFromCosts(costs: ProductCosts | null): Draft {
  const num = (v: number | null | undefined) => (v === null || v === undefined ? "" : String(v));
  return {
    execution_cost: num(costs?.execution_cost),
    operating_cost: num(costs?.operating_cost),
    cac: num(costs?.cac),
    commission_percent: num(costs?.commission_percent),
    min_price: num(costs?.min_price),
    offer_start: costs?.offer_start ?? "",
    offer_end: costs?.offer_end ?? "",
  };
}

/** فاضي = null (غير معروف)، رقم صحيح = قيمته، غير كده invalid. */
function parseField(value: string): number | null | "invalid" {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n < 0) return "invalid";
  return n;
}

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface MarginInfo {
  /** أسماء التكاليف الناقصة اللي مانعة الحساب */
  missing: string[];
  invalid: boolean;
  margin: number | null;
  marginPercent: number | null;
  commissionIncluded: boolean;
}

function computeMargin(price: number, draft: Draft): MarginInfo {
  const execution = parseField(draft.execution_cost);
  const operating = parseField(draft.operating_cost);
  const cac = parseField(draft.cac);
  const commission = parseField(draft.commission_percent);

  const missing: string[] = [];
  if (execution === null) missing.push("تكلفة التنفيذ");
  if (operating === null) missing.push("تكلفة التشغيل");
  if (cac === null) missing.push("تكلفة اكتساب العميل");

  const invalid =
    execution === "invalid" || operating === "invalid" || cac === "invalid" || commission === "invalid";
  if (invalid || missing.length > 0) {
    return { missing, invalid, margin: null, marginPercent: null, commissionIncluded: false };
  }

  const commissionAmount = commission === null ? 0 : (price * commission) / 100;
  const margin =
    price - (execution as number) - (operating as number) - (cac as number) - commissionAmount;
  return {
    missing,
    invalid: false,
    margin,
    marginPercent: price > 0 ? (margin / price) * 100 : null,
    commissionIncluded: commission !== null,
  };
}

function formatPercent(value: number): string {
  return `${new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 1 }).format(value)}%`;
}

export default function AdminPricingPage() {
  const [products, setProducts] = useState<PricingProduct[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState("");
  const [savedAt, setSavedAt] = useState<Record<string, string>>({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [openHistory, setOpenHistory] = useState<Record<string, boolean>>({});

  async function load() {
    setLoading(true);
    try {
      const res = await adminFetch("/api/admin/pricing");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((data as { error?: string }).error ?? "تعذر جلب بيانات التسعير");
        setProducts([]);
      } else {
        const list = ((data as { products?: PricingProduct[] }).products ?? []) as PricingProduct[];
        setError("");
        setProducts(list);
        setDrafts(Object.fromEntries(list.map((p) => [p.id, draftFromCosts(p.costs)])));
      }
    } catch {
      setError("تعذر الاتصال بالسيرفر — جرّب تاني");
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
    );
  }, [products, search]);

  const summary = useMemo(() => {
    let lowMargin = 0;
    let belowMin = 0;
    let expiredOffers = 0;
    let unknownMargin = 0;
    const today = todayKey();
    for (const product of products) {
      const draft = drafts[product.id] ?? draftFromCosts(product.costs);
      const info = computeMargin(product.price, draft);
      if (info.marginPercent === null) unknownMargin += 1;
      else if (info.marginPercent < 20) lowMargin += 1;
      const minPrice = parseField(draft.min_price);
      if (typeof minPrice === "number" && product.price < minPrice) belowMin += 1;
      if (draft.offer_end && draft.offer_end < today) expiredOffers += 1;
    }
    return { lowMargin, belowMin, expiredOffers, unknownMargin };
  }, [products, drafts]);

  function updateDraft(productId: string, field: keyof Draft, value: string) {
    setDrafts((current) => ({
      ...current,
      [productId]: { ...(current[productId] ?? draftFromCosts(null)), [field]: value },
    }));
    setSavedAt((current) => {
      if (!current[productId]) return current;
      const next = { ...current };
      delete next[productId];
      return next;
    });
    setRowErrors((current) => {
      if (!current[productId]) return current;
      const next = { ...current };
      delete next[productId];
      return next;
    });
  }

  async function save(product: PricingProduct) {
    const draft = drafts[product.id] ?? draftFromCosts(product.costs);
    const payload: Record<string, number | string | null> = { product_id: product.id };

    for (const field of COST_FIELDS) {
      const value = parseField(draft[field.key]);
      if (value === "invalid") {
        setRowErrors((current) => ({
          ...current,
          [product.id]: `${field.label} لازم تكون رقم مش سالب، أو فاضية لو غير معروفة`,
        }));
        return;
      }
      if (field.key === "commission_percent" && value !== null && value > 100) {
        setRowErrors((current) => ({
          ...current,
          [product.id]: "عمولة التسويق ما ينفعش تعدي 100%",
        }));
        return;
      }
      payload[field.key] = value;
    }

    const dateFields: DateField[] = ["offer_start", "offer_end"];
    for (const field of dateFields) {
      payload[field] = draft[field] === "" ? null : draft[field];
    }
    if (draft.offer_start && draft.offer_end && draft.offer_end < draft.offer_start) {
      setRowErrors((current) => ({
        ...current,
        [product.id]: "نهاية العرض قبل بدايته — راجع التواريخ",
      }));
      return;
    }

    setSavingId(product.id);
    setRowErrors((current) => {
      const next = { ...current };
      delete next[product.id];
      return next;
    });
    try {
      const res = await adminFetch("/api/admin/pricing", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر حفظ التكاليف");
      const costs = (data as { costs?: ProductCosts }).costs ?? null;
      setProducts((current) =>
        current.map((p) => (p.id === product.id ? { ...p, costs } : p))
      );
      if (costs) {
        setDrafts((current) => ({ ...current, [product.id]: draftFromCosts(costs) }));
      }
      setSavedAt((current) => ({
        ...current,
        [product.id]: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }),
      }));
    } catch (err) {
      setRowErrors((current) => ({
        ...current,
        [product.id]: err instanceof Error ? err.message : "تعذر حفظ التكاليف — جرّب تاني",
      }));
    }
    setSavingId("");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const today = todayKey();

  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">
        إدارة التسعير ({products.length} منتج)
      </h1>
      <p className="mt-2 text-secondary dark:text-slate-400">
        سجّل تكاليف كل منتج عشان الهامش المتوقع يتحسب. الحقل الفاضي معناه التكلفة غير معروفة،
        والهامش مش بيتحسب غير لما تكلفة التنفيذ والتشغيل واكتساب العميل يكونوا متسجلين كلهم.
        التكاليف والهامش للأدمن بس ومش بيظهروا للعملاء.
      </p>

      {!error && products.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
          <span className="rounded-full bg-rose-100 px-3 py-1.5 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
            هامش منخفض: {summary.lowMargin}
          </span>
          <span className="rounded-full bg-rose-100 px-3 py-1.5 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
            أقل من الحد الأدنى: {summary.belowMin}
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            عروض منتهية: {summary.expiredOffers}
          </span>
          <span className="rounded-full bg-slate-200 px-3 py-1.5 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            هامش غير معروف: {summary.unknownMargin}
          </span>
        </div>
      )}

      <div className="mt-5">
        <input
          className={inputClass + " max-w-md"}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث باسم المنتج"
          aria-label="بحث في المنتجات"
        />
      </div>

      {error && (
        <div className="mt-4 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          <p>{error}</p>
          <button type="button" onClick={load} className="mt-2 rounded-full bg-rose-600 px-4 py-1.5 text-sm font-bold text-white">
            إعادة المحاولة
          </button>
        </div>
      )}

      {!error && products.length === 0 && (
        <p className="mt-6 rounded-3xl border border-dashed border-line p-10 text-center text-secondary dark:border-white/15 dark:text-slate-400">
          مفيش منتجات في الكتالوج لسه.
        </p>
      )}
      {!error && products.length > 0 && filtered.length === 0 && (
        <p className="mt-6 rounded-3xl border border-dashed border-line p-10 text-center text-secondary dark:border-white/15 dark:text-slate-400">
          مفيش نتائج مطابقة لبحثك.
        </p>
      )}

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        {filtered.map((product) => {
          const draft = drafts[product.id] ?? draftFromCosts(product.costs);
          const info = computeMargin(product.price, draft);
          const minPrice = parseField(draft.min_price);
          const belowMin = typeof minPrice === "number" && product.price < minPrice;
          const lowMargin = info.marginPercent !== null && info.marginPercent < 20;
          const offerExpired = Boolean(draft.offer_end && draft.offer_end < today);
          const offerRunning = Boolean(
            draft.offer_end &&
              draft.offer_end >= today &&
              (!draft.offer_start || draft.offer_start <= today)
          );
          const historyOpen = Boolean(openHistory[product.id]);

          return (
            <article
              key={product.id}
              className="rounded-3xl border border-line bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">
                    {product.name}
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-secondary dark:text-slate-400">
                    <span className="font-extrabold text-ink dark:text-white">
                      سعر البيع: {formatPrice(product.price)}
                    </span>
                    {product.old_price !== null && <span>قبل الخصم: {formatPrice(product.old_price)}</span>}
                    {product.delivery_type && (
                      <span>{DELIVERY_LABELS[product.delivery_type] ?? product.delivery_type}</span>
                    )}
                  </p>
                </div>
                <Link
                  href={`/admin/products/${product.id}/edit`}
                  className="rounded-full border border-line px-4 py-2 text-sm font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:text-white"
                >
                  تعديل السعر
                </Link>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {!product.is_active && (
                  <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-extrabold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                    غير مفعّل
                  </span>
                )}
                {lowMargin && (
                  <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-extrabold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                    هامش منخفض
                  </span>
                )}
                {belowMin && (
                  <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-extrabold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                    السعر أقل من الحد الأدنى
                  </span>
                )}
                {offerExpired && (
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    عرض منتهي
                  </span>
                )}
                {offerRunning && (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    عرض شغال لحد {draft.offer_end}
                  </span>
                )}
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {COST_FIELDS.map((field) => (
                  <div key={field.key}>
                    <label className={labelClass} htmlFor={`${product.id}-${field.key}`}>
                      {field.label}
                    </label>
                    <input
                      id={`${product.id}-${field.key}`}
                      className={inputClass}
                      value={draft[field.key]}
                      onChange={(e) => updateDraft(product.id, field.key, e.target.value)}
                      placeholder={field.hint}
                      inputMode="decimal"
                      type="number"
                      min="0"
                      step="any"
                      dir="ltr"
                    />
                  </div>
                ))}
                <div>
                  <label className={labelClass} htmlFor={`${product.id}-offer_start`}>
                    بداية العرض
                  </label>
                  <input
                    id={`${product.id}-offer_start`}
                    className={inputClass}
                    value={draft.offer_start}
                    onChange={(e) => updateDraft(product.id, "offer_start", e.target.value)}
                    type="date"
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor={`${product.id}-offer_end`}>
                    نهاية العرض
                  </label>
                  <input
                    id={`${product.id}-offer_end`}
                    className={inputClass}
                    value={draft.offer_end}
                    onChange={(e) => updateDraft(product.id, "offer_end", e.target.value)}
                    type="date"
                  />
                </div>
              </div>

              <div
                className={`mt-4 rounded-2xl p-4 text-sm font-semibold ${
                  info.margin === null
                    ? "bg-mist text-secondary dark:bg-white/5 dark:text-slate-400"
                    : lowMargin
                      ? "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
                      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                }`}
              >
                {info.invalid ? (
                  <p>فيه قيمة تكلفة مش صحيحة — الهامش مش هيتحسب غير لما تتصلح أو تتفضى.</p>
                ) : info.margin === null ? (
                  <p>
                    الهامش غير معروف — سجّل {info.missing.join(" و")} عشان يتحسب. الفاضي مش بيتحسب صفر.
                  </p>
                ) : (
                  <p>
                    الهامش المتوقع: {formatPrice(Math.round(info.margin))}
                    {info.marginPercent !== null && ` (${formatPercent(info.marginPercent)} من سعر البيع)`}
                    {info.commissionIncluded
                      ? " — بعد خصم عمولة التسويق"
                      : " — من غير عمولة تسويق لأنها مش متسجلة"}
                    {lowMargin && " — أقل من 20%، راجع السعر أو التكاليف"}
                  </p>
                )}
                {belowMin && typeof minPrice === "number" && (
                  <p className="mt-1">
                    تحذير: سعر البيع {formatPrice(product.price)} أقل من الحد الأدنى المتسجل {formatPrice(minPrice)}.
                  </p>
                )}
              </div>

              {rowErrors[product.id] && (
                <p className="mt-3 rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                  {rowErrors[product.id]}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => save(product)}
                  disabled={savingId === product.id}
                  className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-deep disabled:opacity-60"
                >
                  {savingId === product.id ? "جاري الحفظ" : "حفظ التكاليف"}
                </button>
                {savedAt[product.id] && (
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-300">
                    اتحفظ ✓ الساعة {savedAt[product.id]}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setOpenHistory((current) => ({ ...current, [product.id]: !current[product.id] }))
                  }
                  aria-expanded={historyOpen}
                  className="rounded-full border border-line px-4 py-2 text-sm font-bold text-secondary transition hover:border-primary hover:text-primary dark:border-white/15 dark:text-slate-300"
                >
                  سجل تغيير الأسعار ({product.history.length})
                </button>
              </div>

              {historyOpen && (
                <div className="mt-4 rounded-2xl border border-line p-4 dark:border-white/10">
                  {product.history.length === 0 ? (
                    <p className="text-sm text-secondary dark:text-slate-400">
                      مفيش تغييرات سعر مسجلة للمنتج ده لسه.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-sm">
                      {product.history.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line pb-2 last:border-0 last:pb-0 dark:border-white/10"
                        >
                          <span className="font-bold text-ink dark:text-white">
                            {entry.old_price !== null ? formatPrice(entry.old_price) : "غير مسجل"}
                            {" ← "}
                            {entry.new_price !== null ? formatPrice(entry.new_price) : "غير مسجل"}
                          </span>
                          <span className="text-secondary dark:text-slate-400">
                            {entry.created_at
                              ? new Date(entry.created_at).toLocaleString("ar-EG")
                              : "من غير تاريخ"}
                          </span>
                          {entry.changed_by && (
                            <span className="text-secondary dark:text-slate-400">
                              بواسطة: {entry.changed_by}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
