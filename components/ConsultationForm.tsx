"use client";

import { useState } from "react";
import WhatsAppButton from "@/components/WhatsAppButton";
import { readAttribution } from "@/lib/attribution";
import { trackLead, trackSelectPackage } from "@/lib/pixel";

const BUSINESS_TYPES = [
  "مطعم أو كافيه",
  "عيادة أو مركز طبي",
  "محل تجاري",
  "شركة عقارات",
  "مركز تعليمي",
  "متجر إلكتروني",
  "شركة خدمات",
  "مشروع جديد",
  "أخرى",
];

// القيمة هي الحد الأعلى للنطاق بالجنيه — 0 يعني لسه مش محدد وبيتبعت null
const BUDGET_OPTIONS: { value: string; label: string }[] = [
  { value: "2000", label: "أقل من 2,000 ج.م" },
  { value: "5000", label: "2,000 – 5,000 ج.م" },
  { value: "10000", label: "5,000 – 10,000 ج.م" },
  { value: "25000", label: "10,000 – 25,000 ج.م" },
  { value: "50000", label: "أكثر من 25,000 ج.م" },
  { value: "0", label: "لسه مش محدد" },
];

const CALL_TIMES = ["في أي وقت", "الصبح", "بعد الضهر", "بالليل"];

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

export default function ConsultationForm({
  serviceOptions,
  whatsappHref,
  initialService = "",
  initialMessage = "",
}: {
  serviceOptions: string[];
  whatsappHref: string;
  initialService?: string;
  initialMessage?: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [service, setService] = useState(initialService);
  const [budget, setBudget] = useState("");
  const [city, setCity] = useState("");
  const [callTime, setCallTime] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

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
    if (message.trim().length > 1000) return setError("الرسالة طويلة جداً — اختصرها شوية");
    setLoading(true);
    try {
      const budgetNumber = budget === "" ? null : Number(budget);
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizedPhone,
          business_type: businessType || null,
          service: service || null,
          budget: budgetNumber === 0 ? null : budgetNumber,
          city: city.trim() || null,
          call_time: callTime || null,
          message: message.trim() || null,
          website: honeypot,
          // مصدر الزيارة المحفوظ (كود شريك / وسوم حملة) لو موجود ولسه صالح
          ...(readAttribution() ?? {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error || "حصلت مشكلة — حاول تاني");
      // حدث Lead لميتا بعد نجاح إرسال طلب الاستشارة فعلاً
      trackLead(
        {
          contentName: service || undefined,
          value: budgetNumber && budgetNumber > 0 ? budgetNumber : undefined,
        },
        `lead_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
      );
      setSent(true);
    } catch {
      setError("تعذر الاتصال بالسيرفر — حاول تاني أو كلمنا واتساب");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-emerald-500/30 dark:bg-emerald-500/10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h2 className="mt-4 font-heading text-xl font-extrabold text-ink dark:text-white">وصلنا طلبك</h2>
        <p className="mt-2 text-secondary dark:text-slate-300">
          شكراً {name.trim()}، هنكلمك في الوقت المناسب ليك ونرشح لك الحل الأنسب لبيزنسك.
        </p>
        <p className="mt-1 text-sm text-secondary dark:text-slate-400">
          مستعجل؟ كلمنا واتساب دلوقتي وهنرد عليك على طول.
        </p>
        <WhatsAppButton
          href={whatsappHref}
          source="consultation-success"
          className="mt-5 inline-block rounded-full bg-[#25D366] px-6 py-3 font-bold text-white transition hover:brightness-95"
        >
          كلمنا واتساب
        </WhatsAppButton>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-3xl border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cs-name" className={labelCls}>الاسم *</label>
          <input
            id="cs-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
            placeholder="اسمك بالكامل"
            autoComplete="name"
          />
        </div>
        <div>
          <label htmlFor="cs-phone" className={labelCls}>رقم الهاتف *</label>
          <input
            id="cs-phone"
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cs-business" className={labelCls}>نوع النشاط</label>
          <select id="cs-business" value={businessType} onChange={(e) => setBusinessType(e.target.value)} className={inputCls}>
            <option value="">اختار نوع نشاطك</option>
            {BUSINESS_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cs-service" className={labelCls}>الخدمة المطلوبة</label>
          <select
            id="cs-service"
            value={service}
            onChange={(e) => {
              setService(e.target.value);
              if (e.target.value) trackSelectPackage({ contentName: e.target.value });
            }}
            className={inputCls}
          >
            <option value="">اختار الخدمة</option>
            {serviceOptions.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cs-budget" className={labelCls}>الميزانية التقريبية</label>
          <select id="cs-budget" value={budget} onChange={(e) => setBudget(e.target.value)} className={inputCls}>
            <option value="">اختار النطاق الأقرب</option>
            {BUDGET_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cs-city" className={labelCls}>المحافظة / المدينة</label>
          <input
            id="cs-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={inputCls}
            placeholder="مثال: الإسماعيلية"
          />
        </div>
      </div>

      <div>
        <label htmlFor="cs-call-time" className={labelCls}>الوقت المناسب للمكالمة</label>
        <select id="cs-call-time" value={callTime} onChange={(e) => setCallTime(e.target.value)} className={inputCls}>
          <option value="">اختار الوقت المناسب</option>
          {CALL_TIMES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="cs-message" className={labelCls}>رسالة (اختياري)</label>
        <textarea
          id="cs-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className={inputCls}
          placeholder="احكي لنا باختصار عن مشروعك أو اللي محتاجه"
        />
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
        {loading ? "جاري إرسال الطلب" : "اطلب الاستشارة المجانية"}
      </button>
      <p className="text-center text-xs text-secondary dark:text-slate-400">
        الاستشارة مجانية وبدون أي التزام — هنكلمك نسمعك ونرشح لك الأنسب.
      </p>
    </form>
  );
}
