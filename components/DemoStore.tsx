"use client";

import { useMemo, useState } from "react";

/**
 * متجر تجريبي — نسخة عرض بس. مفيش طلبات حقيقية بتتسجل، ومفيش أي
 * رسالة واتساب بتتبعت فعلاً: شاشة «إتمام الطلب» بتعرض بس نص الرسالة
 * اللي كانت هتتبعت لو ده متجر حقيقي. كل الأسعار هنا تجريبية.
 */

interface DemoProduct {
  id: string;
  name: string;
  price: number;
  emoji: string;
}

const DEMO_PRODUCTS: DemoProduct[] = [
  { id: "demo-tshirt", name: "تيشيرت قطن أبيض (تجريبي)", price: 250, emoji: "👕" },
  { id: "demo-mug", name: "كوب قهوة سيراميك (تجريبي)", price: 150, emoji: "☕" },
  { id: "demo-bag", name: "شنطة قماش (تجريبي)", price: 300, emoji: "👜" },
  { id: "demo-cap", name: "كاب قطن (تجريبي)", price: 200, emoji: "🧢" },
];

export default function DemoStore() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const items = useMemo(
    () => DEMO_PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => ({ ...p, qty: cart[p.id] })),
    [cart]
  );
  const total = useMemo(() => items.reduce((sum, i) => sum + i.price * i.qty, 0), [items]);
  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items]);

  function setQty(id: string, qty: number) {
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  }

  const message =
    items.length === 0
      ? ""
      : `أهلاً، عايز أطلب من المتجر التجريبي:\n${items.map((i) => `- ${i.name} × ${i.qty} = ${i.price * i.qty} ج.م`).join("\n")}\nالإجمالي: ${total} ج.م\nالاسم: ${name || "—"}\nالموبايل: ${phone || "—"}`;

  function copyMessage() {
    navigator.clipboard?.writeText(message).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {DEMO_PRODUCTS.map((p) => {
          const qty = cart[p.id] ?? 0;
          return (
            <div key={p.id} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
              <div className="flex h-20 items-center justify-center rounded-2xl bg-mist text-5xl dark:bg-white/10">{p.emoji}</div>
              <h3 className="mt-3 font-bold leading-snug text-ink dark:text-white">{p.name}</h3>
              <p className="mt-1 text-lg font-extrabold text-primary dark:text-accent">
                {p.price} ج.م <span className="text-xs font-bold text-slate-400">(سعر تجريبي)</span>
              </p>
              {qty === 0 ? (
                <button
                  type="button"
                  onClick={() => setQty(p.id, 1)}
                  className="mt-3 w-full rounded-full bg-primary py-2.5 text-sm font-bold text-white transition hover:bg-primary-dark"
                >
                  أضف للسلة
                </button>
              ) : (
                <div className="mt-3 flex items-center justify-between rounded-full border border-slate-200 px-2 py-1.5 dark:border-white/15">
                  <button type="button" onClick={() => setQty(p.id, qty + 1)} aria-label="زيادة الكمية" className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
                    +
                  </button>
                  <span className="font-extrabold text-ink dark:text-white">{qty}</span>
                  <button type="button" onClick={() => setQty(p.id, qty - 1)} aria-label="تقليل الكمية" className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-lg font-bold text-ink dark:bg-white/10 dark:text-white">
                    −
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
        <h3 className="text-lg font-extrabold text-ink dark:text-white">السلة ({count})</h3>
        {items.length === 0 ? (
          <p className="mt-2 text-slate-400">السلة فاضية — ضيف منتج من اللي فوق عشان تجرب.</p>
        ) : (
          <>
            <ul className="mt-3 space-y-2">
              {items.map((i) => (
                <li key={i.id} className="flex justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <span>
                    {i.name} × {i.qty}
                  </span>
                  <span className="font-bold">{i.price * i.qty} ج.م</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex justify-between border-t border-slate-100 pt-3 font-extrabold text-ink dark:border-white/10 dark:text-white">
              <span>الإجمالي</span>
              <span>{total} ج.م (تجريبي)</span>
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اسمك (تجريبي — مش بيتبعت)"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="موبايلك (تجريبي — مش بيتبعت)"
                inputMode="tel"
                dir="ltr"
                style={{ textAlign: "right" }}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="mt-4 w-full rounded-full bg-primary py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
            >
              إتمام الطلب (تجريبي)
            </button>
          </>
        )}

        {showPreview && items.length > 0 && (
          <div className="mt-5 rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-500/10">
            <p className="font-extrabold text-emerald-700 dark:text-emerald-300">
              دي الرسالة اللي كانت هتتبعت على واتساب لو ده متجر حقيقي:
            </p>
            <pre dir="rtl" className="mt-3 whitespace-pre-wrap rounded-xl bg-white p-4 text-sm leading-relaxed text-ink dark:bg-night dark:text-white">
              {message}
            </pre>
            <p className="mt-3 text-sm font-bold text-amber-700 dark:text-amber-300">
              الرسالة دي تجريبية — مش بتتبعت فعلاً، ومفيش أي طلب اتسجل.
            </p>
            <button
              type="button"
              onClick={copyMessage}
              className="mt-3 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 dark:bg-white dark:text-ink"
            >
              {copied ? "تم النسخ ✓" : "نسخ نص الرسالة"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
