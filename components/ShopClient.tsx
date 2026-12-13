"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Category, Product } from "@/lib/types";
import { DELIVERY_TYPE_LABELS } from "@/lib/utils";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";

type Sort = "newest" | "price-asc" | "price-desc";

export default function ShopClient({
  products,
  categories,
  initialCategory,
}: {
  products: Product[];
  categories: Category[];
  initialCategory: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [delivery, setDelivery] = useState<string>("all");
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
    let list = products.filter((p) => {
      const q = query.trim();
      const matchesQuery =
        !q || p.name.includes(q) || p.short_description.includes(q) || (p.category_name ?? "").includes(q);
      const matchesCategory =
        category === "all" ||
        !selectedCat ||
        visibleCats.some((vc) => p.category_id === vc.id || p.category_name === vc.name);
      const matchesDelivery = delivery === "all" || p.delivery_type === delivery;
      return matchesQuery && matchesCategory && matchesDelivery;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "newest") list = [...list].sort((a, b) => a.sort_order - b.sort_order);
    return list;
  }, [products, query, category, delivery, sort, selectedCat, visibleCats]);

  const inputCls =
    "w-full rounded-full border border-white/70 bg-white/80 px-5 py-3 text-sm text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] outline-none backdrop-blur transition focus:border-primary focus:ring-2 focus:ring-primary/25 dark:border-white/15 dark:bg-white/[0.07] dark:text-white dark:shadow-none";

  const chipCls = (active: boolean) =>
    active
      ? "rounded-full bg-gradient-to-l from-primary to-primary-dark px-4 py-2 text-sm font-extrabold text-white shadow-lg shadow-primary/35 transition duration-300"
      : "glass-icon rounded-full px-4 py-2 text-sm font-bold text-secondary transition duration-300 hover:text-primary dark:text-slate-200 dark:hover:text-white";

  return (
    <div>
      {/* لوحة البحث والفلاتر — زجاجية */}
      <div className="rounded-[28px] border border-white/70 bg-white/60 p-4 shadow-[0_18px_44px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05] dark:shadow-[0_18px_44px_-24px_rgba(0,0,0,0.9)] sm:p-5">
        <div className="relative">
          <span className="glass-icon pointer-events-none absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-primary dark:text-violet-200">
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
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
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
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={inputCls} aria-label="الترتيب">
            <option value="newest">الأحدث</option>
            <option value="price-asc">السعر: من الأقل للأعلى</option>
            <option value="price-desc">السعر: من الأعلى للأقل</option>
          </select>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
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
      <div className="relative mt-5 overflow-hidden rounded-[28px] bg-[#0B0B14] px-5 py-5 sm:px-7">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_120%_at_90%_50%,rgba(108,77,255,0.55),transparent_65%),radial-gradient(ellipse_40%_120%_at_5%_50%,rgba(0,207,240,0.3),transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="glass-icon-dark flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
                <path d="M3 8l9 5 9-5" />
                <path d="M12 13v8" />
              </svg>
            </span>
            <div>
              <p className="font-heading text-lg font-extrabold text-white">محتاج أكتر من منتج؟</p>
              <p className="text-sm text-slate-300">اجمع اللي يناسبك في باقة واحدة وادفع أقل من شراء كل حاجة لوحدها.</p>
            </div>
          </div>
          <Link
            href="/bundle"
            className="rounded-full bg-gradient-to-l from-primary to-[#00CFF0] px-6 py-3 font-heading text-sm font-extrabold text-white shadow-xl shadow-primary/40 transition duration-300 hover:brightness-110"
          >
            كوّن باقتك
          </Link>
        </div>
      </div>

      {parentCat && (
        <button
          type="button"
          onClick={() => setCategory(parentCat.slug)}
          className="mt-6 font-bold text-primary hover:underline dark:text-accent"
        >
          ← {parentCat.name}
        </button>
      )}

      {selectedCat && !selectedCat.parent_id && selectedCat.image_url && (
        <div className="mt-6 overflow-hidden rounded-[28px] border border-white/70 shadow-[0_18px_44px_-24px_rgba(108,77,255,0.45)] dark:border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={selectedCat.image_url} alt={selectedCat.name} className="h-44 w-full object-cover sm:h-56" />
        </div>
      )}

      {children.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {children.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setCategory(ch.slug)}
              className="group overflow-hidden rounded-[24px] border border-white/70 bg-white/70 text-right shadow-[0_10px_32px_-18px_rgba(16,16,24,0.3)] backdrop-blur-xl transition duration-300 motion-safe:hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_20px_40px_-20px_rgba(108,77,255,0.5)] dark:border-white/10 dark:bg-white/[0.06]"
            >
              {ch.image_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={ch.image_url} alt={ch.name} className="h-32 w-full object-cover" />
              ) : (
                <div className="flex h-32 w-full items-center justify-center bg-gradient-to-br from-primary-light to-[#dff6fc] dark:from-primary/30 dark:to-[#00CFF0]/15">
                  <span className="glass-icon flex h-14 w-14 items-center justify-center rounded-2xl text-2xl text-primary dark:text-violet-200">
                    ✦
                  </span>
                </div>
              )}
              <div className="p-4">
                <h3 className="font-heading font-bold text-ink dark:text-white">{ch.name}</h3>
                <p className="mt-1 text-xs text-slate-400">{countIn(ch)} منتج</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <p className="mt-7 text-sm font-semibold text-secondary dark:text-slate-400">
        {filtered.length === 0
          ? query.trim() || delivery !== "all"
            ? "مفيش منتجات مطابقة لبحثك — جرّب كلمة تانية أو غيّر الفلاتر."
            : "لسه مفيش منتجات في التصنيف ده."
          : `عرض ${filtered.length} منتج`}
      </p>

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p, i) => (
          <Reveal key={p.id} delay={(i % 3) * 80} className="h-full">
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
