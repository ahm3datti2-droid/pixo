"use client";

import { useId, useState } from "react";
import WhatsAppButton from "@/components/WhatsAppButton";
import { readAttribution } from "@/lib/attribution";
import { trackPixel } from "@/lib/pixel";

/**
 * فورم ليد قصير لصفحات الهبوط (store-offer / website-design).
 * بيبعت على نفس /api/leads بتاع الاستشارات بنفس شكل البيانات،
 * مع حقل source. ملحوظة: الـ API حالياً بيقبل source بقيم
 * chat/consultation بس وبيحوّل أي قيمة تانية لـ consultation،
 * فبنحط مصدر الصفحة كمان في أول الرسالة وفي حقل الخدمة عشان
 * الليد يتعرف مصدره في الأدمن لحد ما الـ whitelist يتوسع.
 */

const DEFAULT_BUSINESS_TYPES = [
  "محل ملابس",
  "محل عطور وتجميل",
  "محل موبايلات وإكسسوارات",
  "مفروشات وأثاث",
  "مطعم أو كافيه",
  "محل تجاري",
  "شركة خدمات",
  "مشروع جديد",
  "أخرى",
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

function newEventId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `lead-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function LeadForm({
  source,
  service,
  whatsappHref,
  title = "سيب بياناتك وهنكلمك",
  subtitle = "اكتب اسمك ورقم موبايلك ونوع نشاطك، وهنرجع لك بالتفاصيل من غير أي التزام.",
  submitLabel = "ابعت وهنكلمك",
  businessTypes = DEFAULT_BUSINESS_TYPES,
}: {
  /** مصدر الليد، مثال: store-offer أو website-design */
  source: string;
  /** اسم الخدمة اللي الليد جاي عشانها، بيتحفظ في حقل service */
  service?: string;
  whatsappHref?: string;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  businessTypes?: string[];
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [notes, setNotes] = useState("");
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
    setLoading(true);
    try {
      const message = [`المصدر: ${source}`, notes.trim()].filter(Boolean).join("\n").slice(0, 1000);
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizedPhone,
          business_type: businessType || null,
          service: service || null,
          message,
          source,
          website: honeypot,
          ...(readAttribution() ?? {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error || "حصلت مشكلة — حاول تاني");
      trackPixel("Lead", { source, content_name: service ?? source }, newEventId());
      setSent(true);
    } catch {
      setError("تعذر الاتصال بالسيرفر — حاول تاني أو كلمنا واتساب");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-500/30 dark:bg-emerald-500/10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h3 className="mt-4 font-heading text-xl font-extrabold text-ink dark:text-white">وصلنا طلبك</h3>
        <p className="mt-2 text-secondary dark:text-slate-300">
          شكراً {name.trim()}، هنكلمك على الرقم اللي سيبته ونرتب معاك الخطوة الجاية.
        </p>
        {whatsappHref && (
          <>
            <p className="mt-1 text-sm text-secondary dark:text-slate-400">
              مستعجل؟ كلمنا واتساب دلوقتي وهنرد عليك على طول.
            </p>
            <WhatsAppButton
              href={whatsappHref}
              source={`${source}-lead-success`}
              className="mt-5 inline-block rounded-full bg-[#25D366] px-6 py-3 font-bold text-white transition hover:brightness-95"
            >
              كلمنا واتساب
            </WhatsAppButton>
          </>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5 sm:p-8"
    >
      <h3 className="font-heading text-xl font-extrabold text-ink dark:text-white">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-secondary dark:text-slate-400">{subtitle}</p>

      <div className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`lf-${uid}-name`} className={labelCls}>الاسم *</label>
            <input
              id={`lf-${uid}-name`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
              placeholder="اسمك بالكامل"
              autoComplete="name"
            />
          </div>
          <div>
            <label htmlFor={`lf-${uid}-phone`} className={labelCls}>رقم الموبايل *</label>
            <input
              id={`lf-${uid}-phone`}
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
          <label htmlFor={`lf-${uid}-business`} className={labelCls}>نوع النشاط</label>
          <select
            id={`lf-${uid}-business`}
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className={inputCls}
          >
            <option value="">اختار نوع نشاطك</option>
            {businessTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`lf-${uid}-notes`} className={labelCls}>ملاحظات (اختياري)</label>
          <textarea
            id={`lf-${uid}-notes`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            maxLength={900}
            className={inputCls}
            placeholder="قولنا باختصار عايز تعمل إيه"
          />
        </div>

        {/* Honeypot — حقل مخفي ضد السبام، الـ API بيجاهل الطلب لو اتملى */}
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
          {loading ? "جاري إرسال الطلب" : submitLabel}
        </button>
        <p className="text-center text-xs text-secondary dark:text-slate-400">
          من غير أي التزام — هنكلمك نسمعك ونقولك الأنسب لنشاطك.
        </p>
      </div>
    </form>
  );
}
