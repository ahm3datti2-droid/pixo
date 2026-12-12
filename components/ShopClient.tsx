"use client";

import { useMemo, useState } from "react";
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
    "w-full rounded-[20px] border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/15 dark:bg-white/5 dark:text-white";

  return (
    <div>
      <div className="rounded-[28px] border border-line bg-white p-4 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5 sm:p-5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن منتج مثال: متجر، لوجو، منيو"
          className={inputCls}
          aria-label="ابحث عن منتج"
        />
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
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${category === "all" ? "bg-primary text-white" : "bg-mist text-secondary hover:bg-primary-light dark:bg-white/10 dark:text-slate-300"}`}
          >
            الكل
          </button>
          {mains.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.slug)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${category === c.slug || parentCat?.slug === c.slug ? "bg-primary text-white" : "bg-mist text-secondary hover:bg-primary-light dark:bg-white/10 dark:text-slate-300"}`}
            >
              {c.name}
            </button>
          ))}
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
        <div className="mt-6 overflow-hidden rounded-[28px] border border-line shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10">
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
              className="group overflow-hidden rounded-[28px] border border-line bg-white text-right shadow-sm transition motion-safe:hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg dark:border-white/10 dark:bg-white/5"
            >
              {ch.image_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={ch.image_url} alt={ch.name} className="h-32 w-full object-cover transition group-hover:scale-105" />
              ) : (
                <div className="flex h-32 w-full items-center justify-center bg-primary-light text-4xl dark:bg-primary/25">✦</div>
              )}
              <div className="p-4">
                <h3 className="font-heading font-bold text-ink dark:text-white">{ch.name}</h3>
                <p className="mt-1 text-xs text-slate-400">{countIn(ch)} منتج</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <p className="mt-6 text-sm text-secondary dark:text-slate-400">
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
