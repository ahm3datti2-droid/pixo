"use client";

import { useState } from "react";
import { formatPrice, whatsappLink } from "@/lib/utils";

type SubscriptionStatus = "active" | "paused" | "expired" | "cancelled";

interface SubscriptionResult {
  code: string;
  client_name: string;
  plan_name: string;
  monthly_price: number;
  status: SubscriptionStatus;
  start_date: string;
  end_date: string;
  days_remaining: number | null;
  renewal_requested_at: string | null;
}

interface PaymentResult {
  id: string;
  amount: number;
  method: string;
  period_start: string;
  period_end: string;
  paid_at: string;
}

const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  active: "نشط",
  paused: "موقوف مؤقتاً",
  expired: "منتهي",
  cancelled: "ملغي",
};

const STATUS_STYLES: Record<SubscriptionStatus, string> = {
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  paused: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  expired: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  cancelled: "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300",
};

const METHOD_LABELS: Record<string, string> = {
  instapay: "InstaPay",
  vodafone_cash: "Vodafone Cash",
  cash: "نقدي",
  transfer: "تحويل",
};

const inputCls =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/15 dark:bg-white/5 dark:text-white";

function formatDate(value: string): string {
  if (!value) return "غير مسجل";
  const dateOnly = value.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateOnly) && !value.includes("T")) {
    return new Intl.DateTimeFormat("ar-EG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${dateOnly}T00:00:00Z`));
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "غير مسجل";
  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Cairo",
  }).format(parsed);
}

function daysText(days: number | null): string {
  if (days === null) return "غير محدد";
  if (days < 0) return `انتهى من ${Math.abs(days)} يوم`;
  if (days === 0) return "بيخلص النهاردة";
  if (days === 1) return "باقي يوم واحد";
  if (days === 2) return "باقي يومين";
  return `باقي ${days} يوم`;
}

export default function MySubscriptionPage() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [subscription, setSubscription] = useState<SubscriptionResult | null>(null);
  const [payments, setPayments] = useState<PaymentResult[]>([]);
  const [renewBusy, setRenewBusy] = useState(false);
  const [renewNotice, setRenewNotice] = useState("");
  const [renewError, setRenewError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubscription(null);
    setPayments([]);
    setRenewNotice("");
    setRenewError("");
    if (!phone.trim() || !code.trim()) {
      setError("اكتب رقم موبايلك وكود الاشتراك");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/subscriptions/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim(), code: code.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((data as { error?: string }).error ?? "مش لاقيين اشتراك بالبيانات دي");
        return;
      }
      setSubscription((data as { subscription: SubscriptionResult }).subscription);
      setPayments(((data as { payments?: PaymentResult[] }).payments ?? []) as PaymentResult[]);
    } catch {
      setError("تعذر الاتصال بالسيرفر — حاول تاني");
    } finally {
      setLoading(false);
    }
  }

  async function requestRenewal() {
    if (!subscription || renewBusy) return;
    setRenewBusy(true);
    setRenewNotice("");
    setRenewError("");
    try {
      const res = await fetch("/api/subscriptions/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "renew", phone: phone.trim(), code: code.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRenewError((data as { error?: string }).error ?? "تعذر تسجيل طلب التجديد — حاول تاني");
        return;
      }
      setSubscription({
        ...subscription,
        renewal_requested_at:
          (data as { renewal_requested_at?: string }).renewal_requested_at ??
          new Date().toISOString(),
      });
      setRenewNotice("وصلنا طلب التجديد، وهنكلمك قريب لتأكيده. تقدر كمان تكلمنا على واتساب على طول من الزرار اللي تحت.");
    } catch {
      setRenewError("تعذر الاتصال بالسيرفر — حاول تاني");
    } finally {
      setRenewBusy(false);
    }
  }

  const renewWhatsApp = subscription
    ? whatsappLink(
        "01117543009",
        `أهلاً Pixo، عايز أجدد اشتراكي. كود الاشتراك: ${subscription.code} — الخطة: ${subscription.plan_name}`
      )
    : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14">
      <h1 className="text-center font-heading text-3xl font-extrabold text-ink dark:text-white">
        اشتراكي في Pixo
      </h1>
      <p className="mx-auto mt-2 max-w-xl text-center leading-relaxed text-secondary dark:text-slate-400">
        اكتب رقم موبايلك وكود الاشتراك اللي وصلك مننا، وهتشوف حالة اشتراكك ومدفوعاتك وتقدر تطلب التجديد.
        من غير حساب ومن غير كلمة سر.
      </p>

      <div className="mx-auto mt-8 max-w-2xl">
        <form
          onSubmit={submit}
          className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sub-phone" className="mb-1.5 block text-sm font-bold text-ink dark:text-white">
                رقم الموبايل *
              </label>
              <input
                id="sub-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputCls}
                placeholder="01xxxxxxxxx"
                inputMode="tel"
                dir="ltr"
                style={{ textAlign: "right" }}
              />
            </div>
            <div>
              <label htmlFor="sub-code" className="mb-1.5 block text-sm font-bold text-ink dark:text-white">
                كود الاشتراك *
              </label>
              <input
                id="sub-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={inputCls}
                placeholder="PX-SUB-XXXX"
                dir="ltr"
                style={{ textAlign: "right" }}
              />
            </div>
          </div>
          {error && (
            <p className="mt-4 rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-full bg-primary py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
          >
            {loading ? "جاري البحث" : "عرض اشتراكي"}
          </button>
        </form>

        {subscription && (
          <section className="mt-6 animate-fade-up rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-400">كود الاشتراك</p>
                <p className="text-xl font-extrabold text-ink dark:text-white" dir="ltr">
                  {subscription.code}
                </p>
              </div>
              <span
                className={`rounded-full px-4 py-2 text-sm font-bold ${STATUS_STYLES[subscription.status] ?? STATUS_STYLES.cancelled}`}
              >
                {STATUS_LABELS[subscription.status] ?? subscription.status}
              </span>
            </div>

            <div className="mt-5 space-y-2 text-sm">
              <p className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-400">الخطة</span>
                <span className="font-bold text-ink dark:text-white">{subscription.plan_name}</span>
              </p>
              <p className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-400">السعر الشهري</span>
                <span className="font-bold text-ink dark:text-white">
                  {formatPrice(subscription.monthly_price)} / شهر
                </span>
              </p>
              <p className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-400">بدأ</span>
                <span className="font-bold text-ink dark:text-white">{formatDate(subscription.start_date)}</span>
              </p>
              <p className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-400">بيخلص</span>
                <span className="font-bold text-ink dark:text-white">{formatDate(subscription.end_date)}</span>
              </p>
              <p className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-400">المتبقي</span>
                <span
                  className={`font-extrabold ${
                    subscription.days_remaining !== null && subscription.days_remaining <= 7
                      ? "text-rose-600 dark:text-rose-300"
                      : "text-ink dark:text-white"
                  }`}
                >
                  {daysText(subscription.days_remaining)}
                </span>
              </p>
            </div>

            {subscription.status === "cancelled" ? (
              <p className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                الاشتراك ده ملغي. لو عايز ترجع تفعّله، كلمنا على واتساب وهنساعدك.
              </p>
            ) : (
              <div className="mt-6">
                {subscription.renewal_requested_at && !renewNotice && (
                  <p className="mb-3 rounded-2xl bg-primary-light p-4 text-sm font-semibold text-deep dark:bg-primary/10 dark:text-accent">
                    طلب التجديد بتاعك وصلنا بالفعل، وهنكلمك قريب لتأكيده.
                  </p>
                )}
                {renewNotice && (
                  <p className="mb-3 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                    {renewNotice}
                  </p>
                )}
                {renewError && (
                  <p className="mb-3 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                    {renewError}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={requestRenewal}
                    disabled={renewBusy}
                    className="rounded-full bg-primary px-7 py-3 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
                  >
                    {renewBusy ? "جاري تسجيل الطلب" : "اطلب التجديد"}
                  </button>
                  <a
                    href={renewWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-[#25D366] px-7 py-3 font-extrabold text-white shadow-lg transition hover:brightness-95"
                  >
                    التجديد على واتساب
                  </a>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-secondary dark:text-slate-400">
                  التجديد بيكون بالسعر الشهري المعلن، ولا يتم تلقائياً دون موافقتك.
                </p>
              </div>
            )}

            <h2 className="mt-8 font-heading text-lg font-extrabold text-ink dark:text-white">
              سجل المدفوعات
            </h2>
            {payments.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-line p-5 text-center text-sm text-secondary dark:border-white/15 dark:text-slate-400">
                لسه مفيش مدفوعات مسجلة على الاشتراك ده.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-line dark:divide-white/10">
                {payments.map((payment) => (
                  <li key={payment.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <p className="font-extrabold text-ink dark:text-white">{formatPrice(payment.amount)}</p>
                      <p className="mt-0.5 text-sm text-secondary dark:text-slate-400">
                        عن فترة {formatDate(payment.period_start)} إلى {formatDate(payment.period_end)}
                      </p>
                      <p className="mt-0.5 text-sm text-secondary dark:text-slate-400">
                        اتدفعت {formatDate(payment.paid_at)}
                        {METHOD_LABELS[payment.method] ? ` — ${METHOD_LABELS[payment.method]}` : ""}
                      </p>
                    </div>
                    <a
                      href={`/invoice/${payment.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-line px-4 py-2 text-sm font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:text-white dark:hover:text-accent"
                    >
                      الفاتورة
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
