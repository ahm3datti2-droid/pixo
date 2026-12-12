"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Product } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/utils";

const STORAGE_KEY = "pixo-bundle";

/** اقتراحات مكملة حسب سلاج الخدمة المختارة — منتجات حقيقية بس، من غير أسعار مخترعة */
const COMPLEMENTS: Record<string, string[]> = {
  "متجر-إلكتروني-بطلب-على-واتساب": [
    "صور-منتجات-احترافية-بالذكاء-الاصطناعي",
    "باقة-تسويق-basic",
    "لوجو-وهوية-بصرية",
  ],
  "بيزنسك-أونلاين-في-48-ساعة": [
    "صور-منتجات-احترافية-بالذكاء-الاصطناعي",
    "باقة-تسويق-basic",
    "لوجو-وهوية-بصرية",
  ],
  "منيو-ديجيتال-qr-للمطاعم-والكافيهات": [
    "30-قالب-بوست-جاهز-للمطاعم",
    "باقة-تسويق-basic",
    "فيديو-موشن-جرافيك-لافتتاح-محل",
  ],
  "نظام-حجز-للعيادات-والصالونات": ["باقة-تسويق-basic", "لوجو-وهوية-بصرية"],
  "لوجو-وهوية-بصرية": ["فيديو-موشن-جرافيك-لافتتاح-محل", "30-قالب-بوست-جاهز-للمطاعم"],
  "فيديو-موشن-جرافيك-لافتتاح-محل": ["لوجو-وهوية-بصرية", "30-قالب-بوست-جاهز-للمطاعم"],
  "صور-منتجات-احترافية-بالذكاء-الاصطناعي": ["باقة-تسويق-basic", "لوجو-وهوية-بصرية"],
  "باقة-تسويق-basic": ["صور-منتجات-احترافية-بالذكاء-الاصطناعي", "30-قالب-بوست-جاهز-للمطاعم"],
  "باقة-تسويق-professional": ["صور-منتجات-احترافية-بالذكاء-الاصطناعي", "30-قالب-بوست-جاهز-للمطاعم"],
  "باقة-تسويق-premium": ["صور-منتجات-احترافية-بالذكاء-الاصطناعي", "30-قالب-بوست-جاهز-للمطاعم"],
  "30-قالب-بوست-جاهز-للمطاعم": ["باقة-تسويق-basic", "صور-منتجات-احترافية-بالذكاء-الاصطناعي"],
};
const DEFAULT_COMPLEMENTS = ["باقة-تسويق-basic", "صور-منتجات-احترافية-بالذكاء-الاصطناعي"];

interface AppliedCoupon {
  code: string;
  discount: number;
  total: number;
  /** الإجمالي اللي اتحقق الكوبون عليه آخر مرة من السيرفر */
  amount: number;
}

function parseItemsParam(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => {
      try {
        return decodeURIComponent(s.trim());
      } catch {
        return s.trim();
      }
    })
    .filter(Boolean);
}

function itemsQuery(slugs: string[]): string {
  return slugs.map((s) => encodeURIComponent(s)).join(",");
}

export default function BundleBuilder({
  products,
  blackFriday,
}: {
  products: Product[];
  blackFriday: Product | null;
}) {
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const initDone = useRef(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);
  const chosen = useMemo(() => products.filter((p) => selected.has(p.id)), [products, selected]);
  const total = useMemo(() => chosen.reduce((sum, p) => sum + p.price, 0), [chosen]);
  const chosenSlugs = useMemo(() => chosen.map((p) => p.slug), [chosen]);

  const validateCoupon = useCallback(
    async (code: string, amount: number): Promise<boolean> => {
      if (!code.trim() || amount <= 0) return false;
      setCouponLoading(true);
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: code.trim(), amount }),
        });
        const data = (await res.json().catch(() => null)) as
          | { valid?: boolean; code?: string; discount?: number; total?: number; error?: string }
          | null;
        if (res.ok && data?.valid) {
          setCoupon({
            code: data.code ?? code.trim(),
            discount: data.discount ?? 0,
            total: data.total ?? amount,
            amount,
          });
          setCouponError(null);
          return true;
        }
        setCoupon(null);
        setCouponError(data?.error ?? "الكوبون غير صالح");
        return false;
      } catch {
        setCoupon(null);
        setCouponError("معرفناش نتحقق من الكوبون دلوقتي، جرب تاني");
        return false;
      } finally {
        setCouponLoading(false);
      }
    },
    []
  );

  // الاستعادة أول ما الصفحة تفتح: رابط المشاركة بيكسب، وبعده المحفوظ في المتصفح
  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;
    const urlSlugs = parseItemsParam(searchParams.get("items"));
    const urlCoupon = searchParams.get("coupon")?.trim() ?? "";
    let slugs = urlSlugs;
    if (slugs.length === 0) {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
        if (Array.isArray(saved)) slugs = saved.filter((s): s is string => typeof s === "string");
      } catch {
        slugs = [];
      }
    }
    const ids = slugs
      .map((slug) => bySlug.get(slug)?.id)
      .filter((id): id is string => Boolean(id));
    if (ids.length > 0) setSelected(new Set(ids));
    if (urlCoupon) setCouponInput(urlCoupon);
    setHydrated(true);
    // الكوبون اللي جاي في الرابط بيتحقق منه من السيرفر على إجمالي الاختيار
    if (urlCoupon && ids.length > 0) {
      const amount = products
        .filter((p) => ids.includes(p.id))
        .reduce((sum, p) => sum + p.price, 0);
      if (amount > 0) void validateCoupon(urlCoupon, amount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // حفظ الاختيار + تحديث الرابط من غير إعادة تحميل
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (chosenSlugs.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(chosenSlugs));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // التخزين المحلي ممكن يكون مقفول، الباقة بتشتغل عادي من غيره
    }
    // بنبني الرابط يدوياً عشان الشكل يفضل ?items=slug1,slug2
    // (URLSearchParams هيشفّر الفواصل وعلامات % تاني)
    const parts: string[] = [];
    if (chosenSlugs.length > 0) parts.push(`items=${itemsQuery(chosenSlugs)}`);
    if (coupon) parts.push(`coupon=${encodeURIComponent(coupon.code)}`);
    const next = parts.length > 0 ? `${window.location.pathname}?${parts.join("&")}` : window.location.pathname;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", next);
    }
  }, [hydrated, chosenSlugs, coupon]);

  // لو الإجمالي اتغير بعد تطبيق الكوبون، بنعيد التحقق من السيرفر على الإجمالي الجديد
  useEffect(() => {
    if (!hydrated || !coupon) return;
    if (total <= 0) {
      setCoupon(null);
      setCouponError(null);
      return;
    }
    if (coupon.amount === total) return;
    const code = coupon.code;
    const timer = setTimeout(() => {
      void validateCoupon(code, total);
    }, 800);
    return () => clearTimeout(timer);
  }, [hydrated, coupon, total, validateCoupon]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearBundle() {
    setSelected(new Set());
    setCoupon(null);
    setCouponInput("");
    setCouponError(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // تجاهل
    }
  }

  function bundleUrl(path: string): string {
    const parts = [`items=${itemsQuery(chosenSlugs)}`];
    if (coupon) parts.push(`coupon=${encodeURIComponent(coupon.code)}`);
    return `${path}?${parts.join("&")}`;
  }

  async function copyShareLink() {
    const url = `${window.location.origin}${bundleUrl(window.location.pathname)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2500);
  }

  async function applyCoupon() {
    const code = couponInput.trim();
    if (!code) {
      setCouponError("اكتب كود الكوبون الأول");
      return;
    }
    if (total <= 0) {
      setCouponError("اختار خدمة الأول وبعدين طبّق الكوبون");
      return;
    }
    await validateCoupon(code, total);
  }

  function removeCoupon() {
    setCoupon(null);
    setCouponInput("");
    setCouponError(null);
  }

  const suggestions = useMemo(() => {
    if (chosen.length === 0) return [];
    const seen = new Set<string>(chosenSlugs);
    const out: Product[] = [];
    const push = (slug: string) => {
      if (seen.has(slug) || out.length >= 3) return;
      const p = bySlug.get(slug);
      if (!p) return;
      seen.add(slug);
      out.push(p);
    };
    for (const p of chosen) {
      for (const slug of COMPLEMENTS[p.slug] ?? []) push(slug);
    }
    if (out.length === 0) {
      for (const slug of DEFAULT_COMPLEMENTS) push(slug);
    }
    return out;
  }, [chosen, chosenSlugs, bySlug]);

  const finalTotal = coupon && coupon.amount === total ? coupon.total : total;

  const waMessage =
    chosen.length === 0
      ? ""
      : `أهلاً Pixo، عايز أطلب الباقة دي:\n${chosen.map((p) => `- ${p.name}: ${formatPrice(p.price)}`).join("\n")}\nالإجمالي: ${formatPrice(total)}${
          coupon && coupon.amount === total
            ? `\nكوبون الخصم: ${coupon.code} (خصم ${formatPrice(coupon.discount)})\nالإجمالي بعد الخصم: ${formatPrice(finalTotal)}`
            : ""
        }`;

  return (
    <div>
      {blackFriday && (
        <div className="mb-10 overflow-hidden rounded-3xl border-2 border-amber-400 bg-gradient-to-l from-amber-50 to-white p-6 shadow-sm dark:from-amber-500/10 dark:to-white/5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-night">
                {blackFriday.badge ?? "عرض خاص"}
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-ink dark:text-white">{blackFriday.name}</h2>
              <p className="mt-1 leading-relaxed text-slate-500 dark:text-slate-400">{blackFriday.short_description}</p>
              {blackFriday.details?.note && (
                <p className="mt-2 text-sm font-bold text-amber-700 dark:text-amber-300">{blackFriday.details.note}</p>
              )}
            </div>
            <div className="text-left">
              <p className="text-3xl font-extrabold text-primary dark:text-accent">{formatPrice(blackFriday.price)}</p>
              <Link
                href={`/products/${encodeURIComponent(blackFriday.slug)}`}
                className="mt-3 inline-block rounded-full bg-primary px-6 py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
              >
                شوف العرض ←
              </Link>
            </div>
          </div>
        </div>
      )}

      <h2 className="text-xl font-extrabold text-ink dark:text-white">اختار الخدمات اللي عايزها</h2>
      <p className="mt-1 text-slate-500 dark:text-slate-400">
        علّم على أي خدمة، والإجمالي بيتحدث فوراً — والأسعار دي هي أسعار المتجر الحقيقية، من غير أي خصم وهمي.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => {
          const on = selected.has(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggle(p.id)}
              aria-pressed={on}
              className={`rounded-3xl border-2 p-5 text-right shadow-sm transition ${
                on
                  ? "border-primary bg-primary-light/60 dark:bg-primary/15"
                  : "border-slate-100 bg-white hover:border-primary/40 dark:border-white/10 dark:bg-white/5"
              }`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="font-bold leading-snug text-ink dark:text-white">{p.name}</span>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-sm font-extrabold ${
                    on ? "border-primary bg-primary text-white" : "border-slate-300 text-transparent dark:border-white/20"
                  }`}
                >
                  ✓
                </span>
              </span>
              {p.category_name && <span className="mt-1 block text-xs font-bold text-slate-400">{p.category_name}</span>}
              <span className="mt-2 block text-sm leading-relaxed text-slate-500 dark:text-slate-400">{p.short_description}</span>
              <span className="mt-3 block text-lg font-extrabold text-primary dark:text-accent">{formatPrice(p.price)}</span>
            </button>
          );
        })}
      </div>

      {suggestions.length > 0 && (
        <section className="mt-10">
          <h3 className="font-heading text-lg font-extrabold text-ink dark:text-white">ممكن تحتاج كمان</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            خدمات بتكمّل اللي اخترته، بأسعارها الحقيقية من المتجر.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((p) => (
              <div
                key={p.id}
                className="flex flex-col rounded-3xl border border-line bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5"
              >
                <p className="font-bold leading-snug text-ink dark:text-white">{p.name}</p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {p.short_description}
                </p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-lg font-extrabold text-primary dark:text-accent">{formatPrice(p.price)}</span>
                  <button
                    type="button"
                    onClick={() => toggle(p.id)}
                    className="rounded-full bg-primary-light px-5 py-2 font-bold text-deep transition hover:bg-primary hover:text-white dark:bg-primary/20 dark:text-white dark:hover:bg-primary"
                  >
                    ضيف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="sticky bottom-4 mt-8 rounded-3xl border border-slate-100 bg-white p-5 shadow-xl dark:border-white/10 dark:bg-night">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-400">
              {chosen.length === 0 ? "مفيش خدمات مختارة لسه" : `${chosen.length} خدمة مختارة`}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-ink dark:text-white">
              الإجمالي: <span className="text-primary dark:text-accent">{formatPrice(finalTotal)}</span>
            </p>
            {coupon && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                قبل الخصم {formatPrice(total)} — خصم الكوبون {formatPrice(coupon.discount)}
              </p>
            )}
          </div>
          {chosen.length > 0 ? (
            <a
              href={whatsappLink("01117543009", waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white shadow-lg transition hover:brightness-95"
            >
              اطلب الباقة على واتساب
            </a>
          ) : (
            <span className="rounded-full bg-slate-200 px-7 py-3.5 font-bold text-slate-500 dark:bg-white/10 dark:text-slate-400">
              اختار خدمة الأول
            </span>
          )}
        </div>

        {chosen.length > 0 && (
          <ul className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-sm dark:border-white/10">
            {chosen.map((p) => (
              <li key={p.id} className="flex justify-between gap-3 text-slate-600 dark:text-slate-300">
                <span>{p.name}</span>
                <span className="font-bold">{formatPrice(p.price)}</span>
              </li>
            ))}
            {coupon && (
              <li className="flex justify-between gap-3 font-bold text-emerald-600 dark:text-emerald-400">
                <span>
                  خصم كوبون <span dir="ltr">{coupon.code}</span>
                </span>
                <span>- {formatPrice(coupon.discount)}</span>
              </li>
            )}
          </ul>
        )}

        {chosen.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-white/10">
            {coupon ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-bold text-emerald-600 dark:text-emerald-400">
                  الكوبون <span dir="ltr">{coupon.code}</span> اتطبق، خصم {formatPrice(coupon.discount)}
                </p>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="rounded-full border border-line px-4 py-1.5 text-sm font-bold text-secondary transition hover:border-red-300 hover:text-red-600 dark:border-white/15 dark:text-slate-300 dark:hover:text-red-400"
                >
                  إزالة الكوبون
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="bundle-coupon" className="font-bold text-ink dark:text-white">
                  عندك كوبون خصم؟
                </label>
                <input
                  id="bundle-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void applyCoupon();
                  }}
                  placeholder="اكتب الكود"
                  className="min-w-0 flex-1 rounded-full border border-line bg-mist px-4 py-2.5 text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white sm:max-w-56"
                />
                <button
                  type="button"
                  onClick={() => void applyCoupon()}
                  disabled={couponLoading}
                  className="rounded-full bg-primary px-6 py-2.5 font-bold text-white transition hover:bg-primary-dark disabled:opacity-60"
                >
                  {couponLoading ? "جاري التحقق" : "تطبيق"}
                </button>
              </div>
            )}
            {couponError && (
              <p role="alert" className="mt-2 text-sm font-bold text-red-600 dark:text-red-400">
                {couponError}
              </p>
            )}
          </div>
        )}

        {chosen.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
            <Link
              href={bundleUrl("/quote")}
              className="rounded-full bg-deep px-6 py-2.5 font-bold text-white shadow-lg shadow-primary/25 transition hover:bg-primary"
            >
              تحميل عرض سعر
            </Link>
            <button
              type="button"
              onClick={() => void copyShareLink()}
              className="rounded-full border border-line bg-white px-6 py-2.5 font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:text-accent"
            >
              {copied ? "اتنسخ الرابط" : "نسخ رابط الباقة"}
            </button>
            <button
              type="button"
              onClick={clearBundle}
              className="rounded-full border border-line bg-white px-6 py-2.5 font-bold text-secondary transition hover:border-red-300 hover:text-red-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:text-red-400"
            >
              مسح الباقة
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
