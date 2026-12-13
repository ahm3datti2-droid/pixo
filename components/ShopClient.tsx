"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import type { Category, Product } from "@/lib/types";
import { DELIVERY_TYPE_LABELS, formatPrice } from "@/lib/utils";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";

type Sort = "newest" | "price-asc" | "price-desc";
type PriceRange = "all" | "quote" | "under-1000" | "1000-3000" | "3000-6000" | "over-6000";

/** توحيد حروف عربية شائعة عشان البحث الفوري يلاقي النتيجة مهما اتكتبت */
function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[إأآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");
}

function matchesPriceRange(product: Product, range: PriceRange): boolean {
  if (range === "all") return true;
  if (range === "quote") return product.price <= 0;
  if (product.price <= 0) return false;
  if (range === "under-1000") return product.price < 1000;
  if (range === "1000-3000") return product.price >= 1000 && product.price <= 3000;
  if (range === "3000-6000") return product.price > 3000 && product.price <= 6000;
  return product.price > 6000;
}

/** الباقات المجمعة اللي بتتقارن في جدول المقارنة تحت الشبكة */
const BUNDLE_SLUGS = [
  "باقة-البداية-الكاملة-متجر-تسويق",
  "باقة-الانطلاقة",
  "باقة-النمو",
  "باقة-التوسع",
];

export default function ShopClient({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [delivery, setDelivery] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [sort, setSort] = useState<Sort>("newest");

  const mains = useMemo(
    () => categories.filter((c) => !c.parent_id).sort((a, b) => a.sort_order - b.sort_order),
    [categories],
  );
  const selectedCat = categories.find((c) => c.slug === category);
  const parentCat = selectedCat?.parent_id ? categories.find((c) => c.id === selectedCat.parent_id) : undefined;
  const children =
    selectedCat && !selectedCat.parent_id
      ? categories.filter((c) => c.parent_id === selectedCat.id).sort((a, b) => a.sort_order - b.sort_order)
      : [];
  // التصنيف الرئيسي بيعرض منتجاته + منتجات فروعه؛ الفرع بيعرض منتجاته بس
  const visibleCats = useMemo(() => {
    if (!selectedCat) return categories;
    if (selectedCat.parent_id) return [selectedCat];
    return [selectedCat, ...categories.filter((c) => c.parent_id === selectedCat.id)];
  }, [categories, selectedCat]);

  const countIn = (cat: Category) =>
    products.filter((p) => p.category_id === cat.id || p.category_name === cat.name).length;

  const filtered = useMemo(() => {
    const q = normalizeArabic(query.trim());
    let list = products.filter((p) => {
      const haystack = normalizeArabic(
        [p.name, p.short_description, p.category_name ?? "", ...(p.features ?? [])].join(" "),
      );
      const matchesQuery = !q || q.split(/\s+/).every((word) => haystack.includes(word));
      const matchesCategory =
        category === "all" ||
        !selectedCat ||
        visibleCats.some((vc) => p.category_id === vc.id || p.category_name === vc.name);
      const matchesDelivery = delivery === "all" || p.delivery_type === delivery;
      return matchesQuery && matchesCategory && matchesDelivery && matchesPriceRange(p, priceRange);
    });
    // منتجات عرض السعر (سعر صفر) دايما في الآخر عند الترتيب بالسعر
    const priceKey = (p: Product) => (p.price <= 0 ? Number.POSITIVE_INFINITY : p.price);
    if (sort === "price-asc") list = [...list].sort((a, b) => priceKey(a) - priceKey(b));
    if (sort === "price-desc")
      list = [...list].sort((a, b) => (b.price <= 0 ? -1 : b.price) - (a.price <= 0 ? -1 : a.price));
    if (sort === "newest") list = [...list].sort((a, b) => a.sort_order - b.sort_order);
    return list;
  }, [products, query, category, delivery, priceRange, sort, selectedCat, visibleCats]);

  const bundles = useMemo(
    () =>
      BUNDLE_SLUGS.map((slug) => products.find((p) => p.slug === slug)).filter(
        (p): p is Product => Boolean(p),
      ),
    [products],
  );

  const inputCls =
    "w-full rounded-full border border-[#E6DEFF] bg-gradient-to-b from-white to-[#F6F2FF] px-4 py-2.5 text-base text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/25 dark:border-white/15 dark:from-white/[0.08] dark:to-white/[0.05] dark:text-white dark:shadow-none sm:px-5 sm:py-3 sm:text-sm";

  const chipCls = (active: boolean) =>
    active
      ? "shrink-0 whitespace-nowrap rounded-full bg-gradient-to-l from-primary to-primary-dark px-3.5 py-1.5 text-[13px] font-extrabold text-white shadow-md shadow-primary/30 transition duration-300 sm:px-4 sm:py-2 sm:text-sm sm:shadow-lg sm:shadow-primary/35"
      : "border border-white/80 bg-gradient-to-br from-white/90 via-[#EFE9FF]/70 to-primary/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-white/20 dark:from-white/15 dark:via-primary/20 dark:to-accent/10 shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-bold text-secondary transition duration-300 hover:text-primary dark:text-slate-200 dark:hover:text-white sm:px-4 sm:py-2 sm:text-sm";

  return (
    <div>
      {/* لوحة البحث والفلاتر — زجاجية */}
      <div className="rounded-3xl border border-white/70 bg-gradient-to-b from-white/95 to-[#F6F2FF]/80 p-3.5 shadow-sm dark:border-white/10 dark:from-white/[0.07] dark:to-white/[0.04] sm:rounded-[28px] sm:p-5 sm:shadow-[0_18px_44px_-24px_rgba(108,77,255,0.45)] sm:dark:shadow-[0_18px_44px_-24px_rgba(0,0,0,0.9)]">
        <div className="relative">
          <span className="pointer-events-none absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-primary/15 bg-[#EFE9FF] text-primary dark:border-white/15 dark:bg-white/10 dark:text-violet-200">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.5" y2="16.5" />
            </svg>
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن منتج مثال: متجر، لوجو، منيو"
            className={`${inputCls} pr-12`}
            aria-label="ابحث عن منتج"
          />
        </div>
        <div className="mt-3 grid gap-2.5 sm:mt-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls} aria-label="التصنيف">
            <option value="all">كل التصنيفات</option>
            {mains.map((m) => (
              <optgroup key={m.id} label={m.name}>
                <option value={m.slug}>{m.name}</option>
                {categories
                  .filter((c) => c.parent_id === m.id)
                  .sort((a, b) => a.sort_order - b.sort_order)
                  .map((ch) => (
                    <option key={ch.id} value={ch.slug}>
                      — {ch.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <select value={delivery} onChange={(e) => setDelivery(e.target.value)} className={inputCls} aria-label="نوع المنتج">
            <option value="all">كل الأنواع</option>
            <option value="instant_download">{DELIVERY_TYPE_LABELS.instant_download}</option>
            <option value="service">{DELIVERY_TYPE_LABELS.service}</option>
            <option value="subscription">{DELIVERY_TYPE_LABELS.subscription}</option>
          </select>
          <select value={priceRange} onChange={(e) => setPriceRange(e.target.value as PriceRange)} className={inputCls} aria-label="نطاق السعر">
            <option value="all">كل الأسعار</option>
            <option value="under-1000">أقل من 1,000 ج.م</option>
            <option value="1000-3000">من 1,000 لـ 3,000 ج.م</option>
            <option value="3000-6000">من 3,000 لـ 6,000 ج.م</option>
            <option value="over-6000">أكتر من 6,000 ج.م</option>
            <option value="quote">بعرض سعر</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={inputCls} aria-label="الترتيب">
            <option value="newest">الأحدث</option>
            <option value="price-asc">السعر: من الأقل للأعلى</option>
            <option value="price-desc">السعر: من الأعلى للأقل</option>
          </select>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-4 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button type="button" onClick={() => setCategory("all")} className={chipCls(category === "all")}>
            الكل
          </button>
          {mains.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.slug)}
              className={chipCls(category === c.slug || parentCat?.slug === c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* شريط تكوين الباقة */}
      <div className="relative mt-4 overflow-hidden rounded-3xl bg-[#0B0B14] px-4 py-4 sm:mt-5 sm:rounded-[28px] sm:px-7 sm:py-5">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_120%_at_90%_50%,rgba(108,77,255,0.55),transparent_65%),radial-gradient(ellipse_40%_120%_at_5%_50%,rgba(0,207,240,0.3),transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-3.5">
            <span className="border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-[#00CFF0]/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white sm:h-12 sm:w-12">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 sm:h-6 sm:w-6"
                aria-hidden="true"
              >
                <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
                <path d="M3 8l9 5 9-5" />
                <path d="M12 13v8" />
              </svg>
            </span>
            <div>
              <p className="font-heading text-base font-extrabold text-white sm:text-lg">محتاج أكتر من منتج؟</p>
              <p className="text-[13px] leading-relaxed text-slate-300 sm:text-sm">اجمع اللي يناسبك في باقة واحدة وادفع أقل من شراء كل حاجة لوحدها.</p>
            </div>
          </div>
          <Link
            href="/bundle"
            className="rounded-full bg-gradient-to-l from-primary to-[#00CFF0] px-5 py-2.5 font-heading text-sm font-extrabold text-white shadow-md shadow-primary/30 transition duration-300 hover:brightness-110 sm:px-6 sm:py-3 sm:shadow-xl sm:shadow-primary/40"
          >
            كوّن باقتك
          </Link>
        </div>
      </div>

      {parentCat && (
        <button
          type="button"
          onClick={() => setCategory(parentCat.slug)}
          className="mt-5 text-sm font-bold text-primary hover:underline dark:text-accent sm:mt-6 sm:text-base"
        >
          ← {parentCat.name}
        </button>
      )}

      {selectedCat && !selectedCat.parent_id && selectedCat.image_url && (
        <div className="mt-5 overflow-hidden rounded-3xl border border-white/70 shadow-sm dark:border-white/10 sm:mt-6 sm:rounded-[28px] sm:shadow-[0_18px_44px_-24px_rgba(108,77,255,0.45)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={selectedCat.image_url} alt={selectedCat.name} loading="lazy" decoding="async" width={1200} height={448} className="aspect-[16/7] w-full object-cover sm:aspect-auto sm:h-56" />
        </div>
      )}

      {children.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4 lg:grid-cols-4">
          {children.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setCategory(ch.slug)}
              className="group overflow-hidden rounded-2xl border border-white/70 bg-gradient-to-b from-white to-[#FBF9FF] text-right shadow-sm transition duration-300 motion-safe:hover:-translate-y-1 hover:border-primary/40 dark:border-white/10 dark:from-white/[0.07] dark:to-white/[0.04] sm:rounded-[24px] sm:shadow-[0_10px_32px_-18px_rgba(16,16,24,0.3)] sm:hover:shadow-[0_20px_40px_-20px_rgba(108,77,255,0.5)]"
            >
              {ch.image_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={ch.image_url} alt={ch.name} loading="lazy" decoding="async" width={640} height={360} className="aspect-[16/9] w-full object-cover sm:aspect-auto sm:h-32" />
              ) : (
                <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-primary-light to-[#dff6fc] dark:from-primary/30 dark:to-[#00CFF0]/15 sm:aspect-auto sm:h-32">
                  <span className="border border-white/80 bg-gradient-to-br from-white/90 via-[#EFE9FF]/70 to-primary/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-white/20 dark:from-white/15 dark:via-primary/20 dark:to-accent/10 flex h-10 w-10 items-center justify-center rounded-2xl text-xl text-primary dark:text-violet-200 sm:h-14 sm:w-14 sm:text-2xl">
                    ✦
                  </span>
                </div>
              )}
              <div className="p-3 sm:p-4">
                <h3 className="font-heading text-sm font-bold leading-snug text-ink dark:text-white sm:text-base">{ch.name}</h3>
                <p className="mt-1 text-xs text-slate-400">{countIn(ch)} منتج</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <p className="mt-6 text-[13px] font-semibold text-secondary dark:text-slate-400 sm:mt-7 sm:text-sm">
        {filtered.length === 0
          ? query.trim() || delivery !== "all" || priceRange !== "all"
            ? "مفيش منتجات مطابقة لبحثك — جرّب كلمة تانية أو غيّر الفلاتر."
            : "لسه مفيش منتجات في التصنيف ده."
          : `عرض ${filtered.length} منتج`}
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {filtered.map((p, i) => (
          <Reveal key={p.id} delay={(i % 3) * 80} className="h-full">
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>

      {/* مقارنة الباقات المجمعة — الأسعار والمحتوى من الكتالوج نفسه */}
      {bundles.length >= 2 && (
        <section className="mt-12 sm:mt-14" aria-label="مقارنة الباقات">
          <h2 className="font-heading text-2xl font-extrabold text-ink dark:text-white">قارن بين الباقات</h2>
          <p className="mt-2 text-sm leading-relaxed text-secondary dark:text-slate-400">
            كل باقة بسعر أقل من شراء مكوناتها لوحدها. باقات التسويق الشهرية تجديدها بعد الشهر الأول بسعر
            الباقة الشهرية، وميزانية الإعلانات غير مشمولة في سعر الإدارة.
          </p>
          <div className="mt-5 overflow-x-auto rounded-3xl border border-white/70 bg-white/80 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <table className="w-full min-w-[640px] text-right text-sm">
              <thead>
                <tr className="border-b border-line/80 dark:border-white/10">
                  <th className="p-4 font-bold text-slate-400">وجه المقارنة</th>
                  {bundles.map((b) => (
                    <th key={b.id} className="p-4 font-heading font-extrabold text-ink dark:text-white">
                      <Link href={`/products/${encodeURIComponent(b.slug)}`} className="hover:text-primary dark:hover:text-violet-300">
                        {b.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line/60 dark:border-white/5">
                  <th className="p-4 font-bold text-slate-400">يدفع الآن</th>
                  {bundles.map((b) => (
                    <td key={b.id} className="p-4 font-extrabold text-primary dark:text-accent">
                      {b.price > 0 ? formatPrice(b.price) : "اطلب عرض سعر"}
                      {b.old_price && b.old_price > b.price && (
                        <span className="mr-2 text-xs font-semibold text-slate-400 line-through">{formatPrice(b.old_price)}</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-line/60 dark:border-white/5">
                  <th className="p-4 font-bold text-slate-400">مدة التسليم</th>
                  {bundles.map((b) => (
                    <td key={b.id} className="p-4 text-secondary dark:text-slate-300">{b.delivery_time ?? "يُتفق عليه عند الطلب"}</td>
                  ))}
                </tr>
                <tr className="border-b border-line/60 align-top dark:border-white/5">
                  <th className="p-4 font-bold text-slate-400">الباقة فيها إيه؟</th>
                  {bundles.map((b) => (
                    <td key={b.id} className="p-4 leading-relaxed text-secondary dark:text-slate-300">
                      {(b.features ?? []).length > 0 ? (
                        <ul className="space-y-1.5">
                          {(b.features ?? []).map((f) => (
                            <li key={f} className="flex items-start gap-1.5">
                              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/20">✓</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        b.short_description
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="p-4 font-bold text-slate-400">الطلب</th>
                  {bundles.map((b) => (
                    <td key={b.id} className="p-4">
                      <Link
                        href={b.price > 0 ? `/checkout/${encodeURIComponent(b.slug)}` : "/consultation"}
                        className="inline-block rounded-full bg-gradient-to-l from-primary to-primary-dark px-4 py-2 text-[13px] font-extrabold text-white shadow-md shadow-primary/25 transition duration-300 hover:brightness-110"
                      >
                        {b.price > 0 ? "اطلب الباقة" : "اطلب عرض سعر"}
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
