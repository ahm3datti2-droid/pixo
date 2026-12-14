"use client";

import { useState } from "react";
import Link from "next/link";
import {
  COMMISSION_STATUS_LABELS,
  PAYOUT_METHOD_LABELS,
  WITHDRAWAL_STATUS_LABELS,
  formatEgp,
  type CommissionStatus,
  type WithdrawalStatus,
} from "@/lib/affiliate-balance";

interface DashboardCommission {
  id: string;
  order_number: string | null;
  order_total: number | string;
  commission_percent: number | string;
  commission_amount: number | string;
  status: CommissionStatus;
  created_at: string;
}

interface DashboardWithdrawal {
  id: string;
  amount: number | string;
  status: WithdrawalStatus;
  notes: string | null;
  created_at: string;
}

interface DashboardData {
  affiliate: {
    name: string;
    code: string;
    status: "pending" | "active" | "suspended";
    commission_percent: number;
    payout_method: string | null;
    visits_count: number;
    referral_link: string;
    created_at: string;
  };
  orders_count: number;
  available_balance: number;
  pending_balance: number;
  commissions: DashboardCommission[];
  withdrawals: DashboardWithdrawal[];
}

const COMMISSION_STYLES: Record<CommissionStatus, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  available: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  paid: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  cancelled: "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300",
};

const WITHDRAWAL_STYLES: Record<WithdrawalStatus, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  approved: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  rejected: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  paid: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
}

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

export default function AffiliateDashboardPage() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<DashboardData | null>(null);
  const [copied, setCopied] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawBusy, setWithdrawBusy] = useState(false);
  const [withdrawError, setWithdrawError] = useState("");
  const [withdrawNotice, setWithdrawNotice] = useState("");

  const inputCls =
    "w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/15 dark:bg-white/5 dark:text-white";
  const labelCls = "mb-1.5 block text-sm font-bold text-ink dark:text-white";
  const cardCls =
    "rounded-3xl border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5";

  async function callDashboard(body: Record<string, unknown>): Promise<DashboardData> {
    const res = await fetch("/api/affiliates/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(payload.error || "حصلت مشكلة — حاول تاني");
    return payload as DashboardData;
  }

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setWithdrawError("");
    setWithdrawNotice("");
    const normalizedPhone = normalizeEgyptianMobile(phone);
    if (!/^01[0125]\d{8}$/.test(normalizedPhone)) {
      return setError("رقم الموبايل غير صحيح — اكتبه بصيغة 01xxxxxxxxx");
    }
    if (!code.trim()) return setError("اكتب كود الشريك بتاعك");
    setLoading(true);
    try {
      const result = await callDashboard({ phone: normalizedPhone, code: code.trim() });
      setData(result);
      setCopied(false);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : "تعذر الاتصال بالسيرفر — حاول تاني");
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.affiliate.referral_link);
      setCopied(true);
    } catch {
      setCopied(false);
      setWithdrawError("تعذر نسخ الرابط تلقائياً — انسخه يدوياً من الخانة اللي فوق");
    }
  }

  async function requestWithdrawal(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    setWithdrawError("");
    setWithdrawNotice("");
    const amount = Number(withdrawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return setWithdrawError("اكتب مبلغ سحب صحيح أكبر من صفر");
    }
    if (amount > data.available_balance) {
      return setWithdrawError(
        `مبلغ السحب أكبر من رصيدك المتاح (${formatEgp(data.available_balance)})`
      );
    }
    setWithdrawBusy(true);
    try {
      const result = await callDashboard({
        phone: normalizeEgyptianMobile(phone),
        code: code.trim(),
        action: "withdraw",
        amount,
      });
      setData(result);
      setWithdrawAmount("");
      setWithdrawNotice("وصلنا طلب السحب، هيتراجع من الإدارة قبل الصرف وهتلاقي حالته في سجل السحوبات تحت");
    } catch (err) {
      setWithdrawError(err instanceof Error ? err.message : "تعذر تسجيل طلب السحب — حاول تاني");
    } finally {
      setWithdrawBusy(false);
    }
  }

  const affiliate = data?.affiliate;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-block rounded-full bg-primary-light px-4 py-1.5 text-sm font-bold text-primary-dark dark:bg-primary/20 dark:text-accent">
          لوحة الشريك
        </span>
        <h1 className="mt-4 font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
          عمولاتك في Pixo
        </h1>
        <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">
          اكتب رقم موبايلك وكود الشريك بتاعك عشان تشوف رابط الإحالة وعمولاتك ورصيدك وتطلب سحب.
        </p>
        <p className="mt-3 text-sm text-secondary dark:text-slate-400">
          لسه مسجلتش؟{" "}
          <Link href="/affiliate" className="font-bold text-primary-dark underline dark:text-accent">
            انضم لبرنامج الشركاء
          </Link>
        </p>
      </div>

      <form onSubmit={lookup} className={`${cardCls} mx-auto mt-10 max-w-2xl space-y-4`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ad-phone" className={labelCls}>رقم الموبايل *</label>
            <input
              id="ad-phone"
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
          <div>
            <label htmlFor="ad-code" className={labelCls}>كود الشريك *</label>
            <input
              id="ad-code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className={inputCls}
              placeholder="PXABC123"
              dir="ltr"
              style={{ textAlign: "right" }}
              autoComplete="off"
            />
          </div>
        </div>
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
          {loading ? "جاري جلب بياناتك" : "اعرض حسابي"}
        </button>
      </form>

      {data && affiliate && affiliate.status === "pending" && (
        <div className="mx-auto mt-8 max-w-2xl rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-amber-500/30 dark:bg-amber-500/10">
          <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">
            حسابك قيد المراجعة
          </h2>
          <p className="mt-2 leading-relaxed text-secondary dark:text-slate-300">
            أهلاً {affiliate.name}، طلبك وصلنا ولسه بنراجعه. الخطوة اللي جاية هي تفعيل الحساب
            من عندنا، وبعدها لينكك الخاص هيبدأ يحسب لك العملاء وهتلاقي عمولاتك هنا. كود
            الشريك بتاعك هو{" "}
            <span className="font-extrabold tracking-widest text-ink dark:text-white" dir="ltr">
              {affiliate.code}
            </span>
            .
          </p>
          <p className="mt-3 break-all rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-ink dark:border-amber-500/30 dark:bg-white/5 dark:text-white" dir="ltr">
            https://www.pixoeg.store/?ref={affiliate.code}
          </p>
          <p className="mt-2 text-sm text-secondary dark:text-slate-400">
            ده لينكك الخاص، احتفظ بيه وشاركه بعد التفعيل.
          </p>
          <a
            href={`https://wa.me/201117543009?text=${encodeURIComponent(
              `أنا سجلت في التسويق بالعمولة، اسمي ${affiliate.name} وكودي ${affiliate.code}، عايز تفعيل الحساب`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block rounded-full bg-emerald-500 px-6 py-3 font-extrabold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-600"
          >
            ابعتلنا واتساب لتفعيل الحساب بسرعة
          </a>
        </div>
      )}

      {data && affiliate && affiliate.status !== "pending" && (
        <div className="mt-8 space-y-6">
          {affiliate.status === "suspended" && (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
              <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">
                حسابك موقوف حالياً
              </h2>
              <p className="mt-2 leading-relaxed text-secondary dark:text-slate-300">
                أهلاً {affiliate.name}، حساب الشريك بتاعك موقوف دلوقتي فمش هتقدر تطلب سحب جديد.
                أرصدتك وسجلاتك اللي تحت زي ما هي، ولو شايف إن الإيقاف ده بالغلط كلمنا واتساب
                وهنراجع الحالة معاك.
              </p>
            </div>
          )}

          {affiliate.status === "active" && (
            <div className={cardCls}>
              <h2 className="font-heading font-extrabold text-ink dark:text-white">
                أهلاً {affiliate.name}، ده رابط الإحالة بتاعك
              </h2>
              <p className="mt-1 text-sm text-secondary dark:text-slate-400">
                شارك الرابط ده، وكل طلب يتأكد ويتحصّل من خلاله بتتحسب عليه عمولتك بنسبة{" "}
                {affiliate.commission_percent}%.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input
                  readOnly
                  value={affiliate.referral_link}
                  dir="ltr"
                  className={`${inputCls} flex-1 text-left`}
                  aria-label="رابط الإحالة"
                  onFocus={(e) => e.target.select()}
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="rounded-full bg-primary px-6 py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
                >
                  {copied ? "اتنسخ الرابط" : "انسخ الرابط"}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `لو محتاج متجر إلكتروني أو موقع لبيزنسك، شوف Pixo من اللينك ده: ${affiliate.referral_link}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-emerald-600/40 px-6 py-3 font-bold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-400/40 dark:text-emerald-300 dark:hover:bg-emerald-400/10"
                >
                  شارك على واتساب
                </a>
              </div>
              <p className="mt-3 text-sm text-secondary dark:text-slate-400">
                ده لينكك الخاص بيك لوحدك، وأي عميل يدخل منه ويطلب بيتحسب لك حتى لو طلب بعد
                فترة من زيارته الأولى.
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "زيارات رابطك", value: String(affiliate.visits_count) },
              { label: "طلبات مسجلة بعمولة", value: String(data.orders_count) },
              { label: "رصيد متاح للسحب", value: formatEgp(data.available_balance) },
              { label: "عمولات قيد التأكيد", value: formatEgp(data.pending_balance) },
            ].map((stat) => (
              <div key={stat.label} className={`${cardCls} text-center`}>
                <p className="text-sm font-bold text-secondary dark:text-slate-400">{stat.label}</p>
                <p className="mt-2 font-heading text-2xl font-extrabold text-ink dark:text-white">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {affiliate.status === "active" && (
            <form onSubmit={requestWithdrawal} className={`${cardCls} space-y-4`}>
              <div>
                <h2 className="font-heading font-extrabold text-ink dark:text-white">اطلب سحب رصيدك</h2>
                <p className="mt-1 text-sm leading-relaxed text-secondary dark:text-slate-400">
                  رصيدك المتاح دلوقتي {formatEgp(data.available_balance)}.
                  {affiliate.payout_method
                    ? ` الصرف بيتم على ${PAYOUT_METHOD_LABELS[affiliate.payout_method] ?? affiliate.payout_method} بعد مراجعة الإدارة لطلبك.`
                    : " الصرف بيتم بعد مراجعة الإدارة لطلبك، وهنحتاج نأكد معاك طريقة الاستلام."}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex-1">
                  <label htmlFor="ad-amount" className={labelCls}>مبلغ السحب بالجنيه *</label>
                  <input
                    id="ad-amount"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className={inputCls}
                    placeholder="مثال: 500"
                    inputMode="decimal"
                    dir="ltr"
                    style={{ textAlign: "right" }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={withdrawBusy || data.available_balance <= 0}
                  className="self-end rounded-full bg-primary px-6 py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
                >
                  {withdrawBusy ? "جاري تسجيل الطلب" : "ابعت طلب السحب"}
                </button>
              </div>
              {data.available_balance <= 0 && (
                <p className="text-sm text-secondary dark:text-slate-400">
                  لسه مفيش رصيد متاح للسحب، العمولة بتبقى متاحة بعد تأكيد الطلب وتحصيل قيمته وانتهاء فترة الاسترجاع.
                </p>
              )}
              {withdrawError && (
                <p className="rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                  {withdrawError}
                </p>
              )}
              {withdrawNotice && (
                <p className="rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                  {withdrawNotice}
                </p>
              )}
            </form>
          )}

          <div className={cardCls}>
            <h2 className="font-heading font-extrabold text-ink dark:text-white">عمولاتك</h2>
            {data.commissions.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-secondary dark:text-slate-400">
                لسه مفيش عمولات مسجلة على حسابك. أول طلب يتسجل من رابطك هيظهر هنا بحالته.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line dark:divide-white/10">
                {data.commissions.map((commission) => (
                  <li key={commission.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="font-bold text-ink dark:text-white">
                        {commission.order_number ? `طلب ${commission.order_number}` : "طلب من رابطك"}
                      </p>
                      <p className="text-sm text-secondary dark:text-slate-400">
                        قيمة الطلب {formatEgp(Number(commission.order_total))} بنسبة{" "}
                        {Number(commission.commission_percent)}% — {formatDate(commission.created_at)}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="font-heading font-extrabold text-ink dark:text-white">
                        {formatEgp(Number(commission.commission_amount))}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${COMMISSION_STYLES[commission.status] ?? COMMISSION_STYLES.pending}`}
                      >
                        {COMMISSION_STATUS_LABELS[commission.status] ?? commission.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={cardCls}>
            <h2 className="font-heading font-extrabold text-ink dark:text-white">سجل السحوبات</h2>
            {data.withdrawals.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-secondary dark:text-slate-400">
                لسه معملتش أي طلب سحب. لما تطلب سحب هيظهر هنا ونتابع حالته معاك.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line dark:divide-white/10">
                {data.withdrawals.map((withdrawal) => (
                  <li key={withdrawal.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="font-bold text-ink dark:text-white">
                        طلب سحب {formatEgp(Number(withdrawal.amount))}
                      </p>
                      <p className="text-sm text-secondary dark:text-slate-400">
                        {formatDate(withdrawal.created_at)}
                        {withdrawal.notes ? ` — ${withdrawal.notes}` : ""}
                      </p>
                    </div>
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${WITHDRAWAL_STYLES[withdrawal.status] ?? WITHDRAWAL_STYLES.pending}`}
                    >
                      {WITHDRAWAL_STATUS_LABELS[withdrawal.status] ?? withdrawal.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
