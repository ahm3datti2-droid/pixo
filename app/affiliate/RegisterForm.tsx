"use client";

import { useState } from "react";
import Link from "next/link";

const PAYOUT_METHODS: { value: string; label: string }[] = [
  { value: "instapay", label: "إنستاباي" },
  { value: "vodafone_cash", label: "فودافون كاش" },
  { value: "bank_transfer", label: "تحويل بنكي" },
  { value: "cash", label: "كاش" },
];

/** نفس توحيد الرقم اللي في lib/validation.ts — نسخة صغيرة عشان منحمّلش zod في المتصفح */
function normalizeEgyptianMobile(raw: string): string {
  let s = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-()]/g, "");
  if (s.startsWith("+20")) s = `0${s.slice(3)}`;
  else if (s.startsWith("0020")) s = `0${s.slice(4)}`;
  else if (s.startsWith("20") && s.length === 12) s = `0${s.slice(2)}`;
  return s;
}

export default function AffiliateRegisterForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("");
  const [payoutDetails, setPayoutDetails] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const inputCls =
    "w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/15 dark:bg-white/5 dark:text-white";
  const labelCls = "mb-1.5 block text-sm font-bold text-ink dark:text-white";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("اكتب اسمك (حرفين على الأقل)");
    const normalizedPhone = normalizeEgyptianMobile(phone);
    if (!/^01[0125]\d{8}$/.test(normalizedPhone)) {
      return setError("رقم الموبايل غير صحيح — اكتبه بصيغة 01xxxxxxxxx");
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError("الإيميل غير صحيح — راجعه أو سيبه فاضي");
    }
    setLoading(true);
    try {
      const res = await fetch("/api/affiliates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizedPhone,
          email: email.trim() || null,
          payout_method: payoutMethod || null,
          payout_details: payoutDetails.trim() || null,
          website: honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error || "حصلت مشكلة — حاول تاني");
      setCode(typeof data.code === "string" ? data.code : null);
      setSent(true);
    } catch {
      setError("تعذر الاتصال بالسيرفر — حاول تاني أو كلمنا واتساب");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    const personalLink = code ? `https://www.pixoeg.store/?ref=${code}` : null;
    const whatsappText = encodeURIComponent(
      `أنا سجلت في التسويق بالعمولة، اسمي ${name.trim()}${code ? ` وكودي ${code}` : ""}، عايز تفعيل الحساب`
    );
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-emerald-500/30 dark:bg-emerald-500/10 sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h2 className="mt-4 text-center font-heading text-xl font-extrabold text-ink dark:text-white">
          تم التسجيل بنجاح
        </h2>
        <p className="mt-2 text-center leading-relaxed text-secondary dark:text-slate-300">
          شكراً {name.trim()}، دي الخطوات اللي جاية:
        </p>

        <ol className="mx-auto mt-6 max-w-md space-y-4">
          <li className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-sm font-extrabold text-white">1</span>
            <p className="leading-relaxed text-secondary dark:text-slate-300">
              <strong className="text-ink dark:text-white">حسابك قيد المراجعة</strong> وهنفعّله من عندنا، وبعد التفعيل تقدر تتابع عمولاتك من لوحتك برقم موبايلك وكودك.
            </p>
          </li>
          <li className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-sm font-extrabold text-white">2</span>
            <div className="min-w-0 flex-1">
              <p className="leading-relaxed text-secondary dark:text-slate-300">
                <strong className="text-ink dark:text-white">ده لينكك الخاص</strong>، شاركه مع عملائك وبيبدأ يحسب لك العملاء بعد تفعيل الحساب:
              </p>
              {personalLink && (
                <div className="mt-2 flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-xl border border-emerald-200 bg-white px-3 py-2 text-left text-xs font-bold text-ink dark:border-emerald-500/30 dark:bg-white/5 dark:text-white" dir="ltr">
                    {personalLink}
                  </code>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(personalLink);
                        setCopied(true);
                      } catch {
                        setCopied(false);
                      }
                    }}
                    className="shrink-0 rounded-full bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-dark"
                  >
                    {copied ? "اتنسخ" : "انسخ اللينك"}
                  </button>
                </div>
              )}
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-sm font-extrabold text-white">3</span>
            <p className="leading-relaxed text-secondary dark:text-slate-300">
              <strong className="text-ink dark:text-white">ابعتلنا على واتساب</strong> عشان نفعّلك بسرعة بدل ما تستنى المراجعة.
            </p>
          </li>
        </ol>

        {code && (
          <div className="mx-auto mt-6 max-w-xs rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-center dark:border-emerald-500/30 dark:bg-white/5">
            <p className="text-xs font-bold text-secondary dark:text-slate-400">كود الشريك بتاعك، احتفظ بيه</p>
            <p className="mt-1 font-heading text-2xl font-extrabold tracking-widest text-ink dark:text-white" dir="ltr">
              {code}
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-col items-center gap-3">
          <a
            href={`https://wa.me/201117543009?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block w-full max-w-md rounded-full bg-emerald-500 px-6 py-3.5 text-center font-extrabold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-600"
          >
            ابعتلنا واتساب لتفعيل الحساب
          </a>
          <Link
            href="/affiliate/dashboard"
            className="text-sm font-bold text-primary underline-offset-4 transition hover:underline dark:text-white"
          >
            تابع حالة حسابك من لوحة المسوق
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-3xl border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5"
    >
      <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">سجّل كشريك تسويق</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="af-name" className={labelCls}>الاسم *</label>
          <input
            id="af-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
            placeholder="اسمك بالكامل"
            autoComplete="name"
          />
        </div>
        <div>
          <label htmlFor="af-phone" className={labelCls}>رقم الموبايل *</label>
          <input
            id="af-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputCls}
            placeholder="01xxxxxxxxx"
            inputMode="tel"
            dir="ltr"
            style={{ textAlign: "right" }}
            autoComplete="tel"
          />
        </div>
      </div>

      <div>
        <label htmlFor="af-email" className={labelCls}>الإيميل (اختياري)</label>
        <input
          id="af-email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
          placeholder="name@example.com"
          inputMode="email"
          dir="ltr"
          style={{ textAlign: "right" }}
          autoComplete="email"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="af-payout-method" className={labelCls}>طريقة استلام العمولة</label>
          <select
            id="af-payout-method"
            value={payoutMethod}
            onChange={(e) => setPayoutMethod(e.target.value)}
            className={inputCls}
          >
            <option value="">اختار الطريقة المناسبة</option>
            {PAYOUT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="af-payout-details" className={labelCls}>بيانات الاستلام (اختياري)</label>
          <input
            id="af-payout-details"
            value={payoutDetails}
            onChange={(e) => setPayoutDetails(e.target.value)}
            className={inputCls}
            placeholder="رقم المحفظة أو بيانات الحساب"
          />
        </div>
      </div>

      {/* Honeypot — حقل مخفي ضد السبام */}
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {error && (
        <p className="rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-primary py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
      >
        {loading ? "جاري إرسال الطلب" : "سجّل في برنامج الشركاء"}
      </button>
      <p className="text-center text-xs leading-relaxed text-secondary dark:text-slate-400">
        التسجيل مجاني، والحساب بيبدأ قيد المراجعة لحد ما نفعّله من عندنا.
      </p>
    </form>
  );
}
