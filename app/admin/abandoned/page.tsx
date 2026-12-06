"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/admin-client";
import type { AbandonedCheckout } from "@/lib/types";
import { whatsappLink } from "@/lib/utils";

export default function AdminAbandonedPage() {
  const [items, setItems] = useState<AbandonedCheckout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  async function load() {
    const res = await adminFetch("/api/admin/abandoned");
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "تعذر جلب الطلبات غير المكتملة");
    } else {
      const data = await res.json();
      setItems((data.abandoned ?? []) as AbandonedCheckout[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleContacted(id: string, contacted: boolean) {
    setBusy(id);
    await adminFetch(`/api/admin/abandoned/${id}`, { method: "PATCH", body: JSON.stringify({ contacted }) });
    await load();
    setBusy("");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const pending = items.filter((i) => !i.contacted).length;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-ink dark:text-white">
        طلبات لم تكتمل ({items.length}){pending > 0 ? ` — ${pending} لسه متابعتش` : ""}
      </h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        عملاء كتبوا رقم موبايلهم في صفحة الدفع ومشوا من غير ما يكملوا الطلب — تابعهم على واتساب قبل ما يبردوا.
      </p>
      {error && <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">{error}</p>}
      <div className="mt-6 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`rounded-3xl border p-5 shadow-sm ${
              item.contacted
                ? "border-slate-100 bg-white dark:border-white/10 dark:bg-white/5"
                : "border-primary/40 bg-primary-light/40 dark:bg-primary/10"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-ink dark:text-white" dir="ltr">
                {item.phone}
              </span>
              <span className="text-xs text-slate-400">{new Date(item.created_at).toLocaleString("ar-EG")}</span>
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              المنتج:{" "}
              <Link
                href={`/products/${encodeURIComponent(item.product_slug)}`}
                target="_blank"
                className="font-bold text-primary hover:underline dark:text-accent"
              >
                {item.product_slug}
              </Link>
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={whatsappLink(
                  item.phone,
                  `أهلاً، أنا من Pixo — لاحظنا إنك كنت بتطلب ${item.product_slug} ومكملتش الطلب. لو محتاج أي مساعدة في الطلب أو الدفع، أنا معاك.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white"
              >
                متابعة واتساب
              </a>
              <button
                type="button"
                disabled={busy === item.id}
                onClick={() => toggleContacted(item.id, !item.contacted)}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 dark:border-white/15 dark:text-slate-300"
              >
                {item.contacted ? "تعليم كلم يتم التواصل" : "تم التواصل"}
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-400 dark:border-white/15">
            مفيش طلبات غير مكتملة لسه.
          </p>
        )}
      </div>
    </div>
  );
}
