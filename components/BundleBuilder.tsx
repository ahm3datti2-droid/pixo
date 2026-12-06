"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/utils";

export default function BundleBuilder({
  products,
  blackFriday,
}: {
  products: Product[];
  blackFriday: Product | null;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const chosen = useMemo(() => products.filter((p) => selected.has(p.id)), [products, selected]);
  const total = useMemo(() => chosen.reduce((sum, p) => sum + p.price, 0), [chosen]);

  const waMessage =
    chosen.length === 0
      ? ""
      : `أهلاً Pixo، عايز أطلب الباقة دي:\n${chosen.map((p) => `- ${p.name}: ${formatPrice(p.price)}`).join("\n")}\nالإجمالي: ${formatPrice(total)}`;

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

      <div className="sticky bottom-4 mt-8 rounded-3xl border border-slate-100 bg-white p-5 shadow-xl dark:border-white/10 dark:bg-night">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-400">
              {chosen.length === 0 ? "مفيش خدمات مختارة لسه" : `${chosen.length} خدمة مختارة`}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-ink dark:text-white">
              الإجمالي: <span className="text-primary dark:text-accent">{formatPrice(total)}</span>
            </p>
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
          </ul>
        )}
      </div>
    </div>
  );
}
