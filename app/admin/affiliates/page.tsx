"use client";

import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { whatsappLink } from "@/lib/utils";
import {
  AFFILIATE_STATUS_LABELS,
  COMMISSION_STATUS_LABELS,
  PAYOUT_METHOD_LABELS,
  WITHDRAWAL_STATUS_LABELS,
  formatEgp,
  type AffiliateStatus,
  type CommissionStatus,
  type WithdrawalStatus,
} from "@/lib/affiliate-balance";

interface AdminAffiliate {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  code: string;
  commission_percent: number | string;
  status: AffiliateStatus;
  payout_method: string | null;
  payout_details: string | null;
  visits_count: number | string;
  created_at: string;
  orders_count: number;
  available_balance: number;
  pending_balance: number;
  clients_orders?: number;
  clients_leads?: number;
  clients_total?: number;
  revenue?: number;
  commissions_earned?: number;
  commissions_paid?: number;
}

interface AdminCommission {
  id: string;
  affiliate_id: string;
  affiliate_name: string;
  affiliate_code: string;
  order_number: string | null;
  order_total: number | string;
  commission_percent: number | string;
  commission_amount: number | string;
  status: CommissionStatus;
  created_at: string;
}

interface AdminWithdrawal {
  id: string;
  affiliate_id: string;
  affiliate_name: string;
  affiliate_code: string;
  amount: number | string;
  status: WithdrawalStatus;
  notes: string | null;
  created_at: string;
}

const AFFILIATE_STYLES: Record<AffiliateStatus, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  suspended: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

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

const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white";
const cardClass =
  "rounded-3xl border border-line bg-white p-5 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5";
const actionBtn =
  "rounded-full px-4 py-2 text-sm font-bold transition disabled:opacity-50";
const primaryBtn = `${actionBtn} bg-primary text-white hover:bg-primary-dark`;
const softBtn = `${actionBtn} bg-primary-light text-primary-dark hover:brightness-95 dark:bg-primary/20 dark:text-accent`;
const dangerBtn = `${actionBtn} bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300`;

export default function AdminAffiliatesPage() {
  const [affiliates, setAffiliates] = useState<AdminAffiliate[]>([]);
  const [commissions, setCommissions] = useState<AdminCommission[]>([]);
  const [withdrawals, setWithdrawals] = useState<AdminWithdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AffiliateStatus>("all");
  const [busyId, setBusyId] = useState("");
  const [percentDrafts, setPercentDrafts] = useState<Record<string, string>>({});

  async function load() {
    try {
      const res = await adminFetch("/api/admin/affiliates");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((data as { error?: string }).error ?? "تعذر جلب بيانات الشركاء");
        setAffiliates([]);
        setCommissions([]);
        setWithdrawals([]);
      } else {
        setError("");
        setAffiliates(((data as { affiliates?: AdminAffiliate[] }).affiliates ?? []) as AdminAffiliate[]);
        setCommissions(((data as { commissions?: AdminCommission[] }).commissions ?? []) as AdminCommission[]);
        setWithdrawals(((data as { withdrawals?: AdminWithdrawal[] }).withdrawals ?? []) as AdminWithdrawal[]);
      }
    } catch {
      setError("تعذر الاتصال بالسيرفر — جرّب تاني");
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const filteredAffiliates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return affiliates.filter((affiliate) => {
      if (statusFilter !== "all" && affiliate.status !== statusFilter) return false;
      if (!q) return true;
      return (
        affiliate.name.toLowerCase().includes(q) ||
        affiliate.phone.includes(q) ||
        affiliate.code.toLowerCase().includes(q)
      );
    });
  }, [affiliates, search, statusFilter]);

  const summary = useMemo(
    () => ({
      total: affiliates.length,
      pending: affiliates.filter((a) => a.status === "pending").length,
      pendingWithdrawals: withdrawals.filter((w) => w.status === "pending").length,
      availableTotal: affiliates.reduce((sum, a) => sum + a.available_balance, 0),
    }),
    [affiliates, withdrawals]
  );

  async function patch(path: string, body: Record<string, unknown>, busyKey: string, success: string) {
    if (busyId) return;
    setBusyId(busyKey);
    setNotice("");
    try {
      const res = await adminFetch(path, { method: "PATCH", body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر تنفيذ الإجراء");
      setNotice(success);
      await load();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "تعذر تنفيذ الإجراء — جرّب تاني");
    }
    setBusyId("");
  }

  function savePercent(affiliate: AdminAffiliate) {
    const raw = percentDrafts[affiliate.id];
    const percent = Number(raw);
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
      setNotice("نسبة العمولة لازم تكون رقم أكبر من صفر وأقل من أو يساوي 100");
      return;
    }
    patch(
      `/api/admin/affiliates/${affiliate.id}`,
      { commission_percent: percent },
      `percent-${affiliate.id}`,
      `اتعدلت نسبة عمولة ${affiliate.name} إلى ${percent}%`
    );
  }

  if (loading && affiliates.length === 0 && !error) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">
          شركاء التسويق
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-secondary dark:text-slate-400">
          اعتماد الشركاء وتعديل نسب عمولاتهم ومراجعة العمولات وطلبات السحب. الرصيد المتاح =
          العمولات المتاحة ناقص السحوبات المعتمدة والمدفوعة.
        </p>
      </div>

      {error && (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-500/30 dark:bg-rose-500/10">
          <p className="font-semibold text-rose-600 dark:text-rose-300">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              load();
            }}
            className={`${dangerBtn} mt-3`}
          >
            حاول تاني
          </button>
        </div>
      )}

      {notice && (
        <p className="rounded-2xl bg-primary-light p-3 text-sm font-semibold text-primary-dark dark:bg-primary/15 dark:text-accent">
          {notice}
        </p>
      )}

      {!error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "كل الشركاء", value: String(summary.total) },
              { label: "طلبات قيد المراجعة", value: String(summary.pending) },
              { label: "طلبات سحب قيد المراجعة", value: String(summary.pendingWithdrawals) },
              { label: "إجمالي الأرصدة المتاحة", value: formatEgp(summary.availableTotal) },
            ].map((stat) => (
              <div key={stat.label} className={`${cardClass} text-center`}>
                <p className="text-sm font-bold text-secondary dark:text-slate-400">{stat.label}</p>
                <p className="mt-2 font-heading text-2xl font-extrabold text-ink dark:text-white">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* ترتيب المسوقين: مين جاب عملاء أكتر من لينكه */}
          <section className="space-y-4">
            <div>
              <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">
                ترتيب المسوقين
              </h2>
              <p className="mt-1 text-sm text-secondary dark:text-slate-400">
                مرتبين بعدد العملاء اللي جابوهم من لينكهم الخاص: طلبات وعملاء محتملين.
              </p>
            </div>
            {affiliates.length === 0 ? (
              <div className={cardClass}>
                <p className="text-sm leading-relaxed text-secondary dark:text-slate-400">
                  لسه مفيش مسوقين مسجلين، فمفيش ترتيب يتعرض دلوقتي.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-3xl border border-line bg-white dark:border-white/10 dark:bg-white/[0.03]">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-line text-start text-secondary dark:border-white/10 dark:text-slate-400">
                      <th className="px-4 py-3 font-bold">#</th>
                      <th className="px-4 py-3 font-bold">المسوق</th>
                      <th className="px-4 py-3 font-bold">عملاء جابهم</th>
                      <th className="px-4 py-3 font-bold">طلبات</th>
                      <th className="px-4 py-3 font-bold">عملاء محتملين</th>
                      <th className="px-4 py-3 font-bold">إيرادات طلباته</th>
                      <th className="px-4 py-3 font-bold">عمولات كسبها</th>
                      <th className="px-4 py-3 font-bold">اتصرف له</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...affiliates]
                      .sort(
                        (a, b) =>
                          (b.clients_total ?? 0) - (a.clients_total ?? 0) ||
                          (b.revenue ?? 0) - (a.revenue ?? 0)
                      )
                      .map((affiliate, index) => (
                        <tr
                          key={affiliate.id}
                          className={`border-b border-line/60 last:border-0 dark:border-white/5 ${
                            index === 0 && (affiliate.clients_total ?? 0) > 0
                              ? "bg-primary-light/60 dark:bg-primary/10"
                              : ""
                          }`}
                        >
                          <td className="px-4 py-3 font-heading font-extrabold text-primary dark:text-accent">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-bold text-ink dark:text-white">
                              {affiliate.name}
                            </span>
                            {index === 0 && (affiliate.clients_total ?? 0) > 0 && (
                              <span className="ms-2 inline-block rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-white">
                                أكتر مسوق جاب عملاء
                              </span>
                            )}
                            <span className="block text-xs text-secondary dark:text-slate-400" dir="ltr">
                              ?ref={affiliate.code}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-heading font-extrabold text-ink dark:text-white">
                            {affiliate.clients_total ?? 0}
                          </td>
                          <td className="px-4 py-3 text-secondary dark:text-slate-300">
                            {affiliate.clients_orders ?? 0}
                          </td>
                          <td className="px-4 py-3 text-secondary dark:text-slate-300">
                            {affiliate.clients_leads ?? 0}
                          </td>
                          <td className="px-4 py-3 text-secondary dark:text-slate-300">
                            {formatEgp(affiliate.revenue ?? 0)}
                          </td>
                          <td className="px-4 py-3 text-secondary dark:text-slate-300">
                            {formatEgp(affiliate.commissions_earned ?? 0)}
                          </td>
                          <td className="px-4 py-3 text-secondary dark:text-slate-300">
                            {formatEgp(affiliate.commissions_paid ?? 0)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">الشركاء</h2>
              <div className="flex flex-wrap gap-2">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث بالاسم أو الرقم أو الكود"
                  className={`${inputClass} w-56`}
                  aria-label="بحث في الشركاء"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as "all" | AffiliateStatus)}
                  className={`${inputClass} w-44`}
                  aria-label="تصفية حسب الحالة"
                >
                  <option value="all">كل الحالات</option>
                  <option value="pending">قيد المراجعة</option>
                  <option value="active">مفعّل</option>
                  <option value="suspended">موقوف</option>
                </select>
              </div>
            </div>

            {filteredAffiliates.length === 0 ? (
              <div className={cardClass}>
                <p className="text-sm leading-relaxed text-secondary dark:text-slate-400">
                  {affiliates.length === 0
                    ? "لسه مفيش شركاء مسجلين. أول تسجيل من صفحة «اكسب مع Pixo» هيظهر هنا قيد المراجعة."
                    : "مفيش شركاء مطابقين للبحث أو التصفية الحالية."}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {filteredAffiliates.map((affiliate) => (
                  <article key={affiliate.id} className={cardClass}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-heading font-extrabold text-ink dark:text-white">
                          {affiliate.name}
                        </h3>
                        <p className="mt-0.5 text-sm text-secondary dark:text-slate-400">
                          <span dir="ltr">{affiliate.phone}</span>
                          {affiliate.email ? ` — ${affiliate.email}` : ""}
                        </p>
                        <p className="text-sm text-secondary dark:text-slate-400">
                          الكود{" "}
                          <span className="font-bold tracking-widest text-ink dark:text-white" dir="ltr">
                            {affiliate.code}
                          </span>{" "}
                          — سجّل {formatDate(affiliate.created_at)}
                        </p>
                      </div>
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${AFFILIATE_STYLES[affiliate.status]}`}
                      >
                        {AFFILIATE_STATUS_LABELS[affiliate.status]}
                      </span>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                      <div>
                        <dt className="font-bold text-secondary dark:text-slate-400">الزيارات</dt>
                        <dd className="mt-0.5 font-extrabold text-ink dark:text-white">
                          {Number(affiliate.visits_count ?? 0)}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-bold text-secondary dark:text-slate-400">طلبات بعمولة</dt>
                        <dd className="mt-0.5 font-extrabold text-ink dark:text-white">
                          {affiliate.orders_count}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-bold text-secondary dark:text-slate-400">رصيد متاح</dt>
                        <dd className="mt-0.5 font-extrabold text-ink dark:text-white">
                          {formatEgp(affiliate.available_balance)}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-bold text-secondary dark:text-slate-400">قيد التأكيد</dt>
                        <dd className="mt-0.5 font-extrabold text-ink dark:text-white">
                          {formatEgp(affiliate.pending_balance)}
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-3 text-sm text-secondary dark:text-slate-400">
                      الاستلام:{" "}
                      {affiliate.payout_method
                        ? (PAYOUT_METHOD_LABELS[affiliate.payout_method] ?? affiliate.payout_method)
                        : "مش محدد"}
                      {affiliate.payout_details ? ` — ${affiliate.payout_details}` : ""}
                    </p>

                    <div className="mt-4 flex flex-wrap items-end gap-2">
                      <div>
                        <label
                          htmlFor={`percent-${affiliate.id}`}
                          className="mb-1 block text-xs font-bold text-secondary dark:text-slate-400"
                        >
                          نسبة العمولة %
                        </label>
                        <input
                          id={`percent-${affiliate.id}`}
                          value={percentDrafts[affiliate.id] ?? String(Number(affiliate.commission_percent))}
                          onChange={(e) =>
                            setPercentDrafts((drafts) => ({ ...drafts, [affiliate.id]: e.target.value }))
                          }
                          inputMode="decimal"
                          dir="ltr"
                          className={`${inputClass} w-24 text-center`}
                        />
                      </div>
                      <button
                        type="button"
                        disabled={busyId !== ""}
                        onClick={() => savePercent(affiliate)}
                        className={softBtn}
                      >
                        حفظ النسبة
                      </button>
                      <a
                        href={whatsappLink(
                          affiliate.phone,
                          `أهلاً ${affiliate.name}، معاك فريق Pixo بخصوص حساب الشريك بتاعك (${affiliate.code})`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className={`${actionBtn} inline-block bg-[#25D366] text-white hover:brightness-95`}
                      >
                        واتساب
                      </a>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {affiliate.status === "pending" && (
                        <button
                          type="button"
                          disabled={busyId !== ""}
                          onClick={() =>
                            patch(
                              `/api/admin/affiliates/${affiliate.id}`,
                              { status: "active" },
                              `status-${affiliate.id}`,
                              `اتفعّل حساب ${affiliate.name}`
                            )
                          }
                          className={primaryBtn}
                        >
                          اعتماد وتفعيل
                        </button>
                      )}
                      {affiliate.status === "active" && (
                        <button
                          type="button"
                          disabled={busyId !== ""}
                          onClick={() =>
                            patch(
                              `/api/admin/affiliates/${affiliate.id}`,
                              { status: "suspended" },
                              `status-${affiliate.id}`,
                              `اتوقف حساب ${affiliate.name}`
                            )
                          }
                          className={dangerBtn}
                        >
                          إيقاف الحساب
                        </button>
                      )}
                      {affiliate.status === "suspended" && (
                        <button
                          type="button"
                          disabled={busyId !== ""}
                          onClick={() =>
                            patch(
                              `/api/admin/affiliates/${affiliate.id}`,
                              { status: "active" },
                              `status-${affiliate.id}`,
                              `رجع حساب ${affiliate.name} مفعّل`
                            )
                          }
                          className={primaryBtn}
                        >
                          إعادة تفعيل
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">العمولات</h2>
            {commissions.length === 0 ? (
              <div className={cardClass}>
                <p className="text-sm leading-relaxed text-secondary dark:text-slate-400">
                  لسه مفيش عمولات مسجلة. العمولة بتظهر هنا لما طلب يتم من رابط شريك.
                </p>
              </div>
            ) : (
              <div className={cardClass}>
                <ul className="divide-y divide-line dark:divide-white/10">
                  {commissions.map((commission) => (
                    <li key={commission.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-ink dark:text-white">
                            {commission.affiliate_name}{" "}
                            <span className="text-sm font-semibold tracking-widest text-secondary dark:text-slate-400" dir="ltr">
                              {commission.affiliate_code}
                            </span>
                          </p>
                          <p className="text-sm text-secondary dark:text-slate-400">
                            {commission.order_number ? `طلب ${commission.order_number} — ` : ""}
                            قيمة الطلب {formatEgp(Number(commission.order_total))} بنسبة{" "}
                            {Number(commission.commission_percent)}% — {formatDate(commission.created_at)}
                          </p>
                        </div>
                        <div className="text-left">
                          <p className="font-heading font-extrabold text-ink dark:text-white">
                            {formatEgp(Number(commission.commission_amount))}
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${COMMISSION_STYLES[commission.status]}`}
                          >
                            {COMMISSION_STATUS_LABELS[commission.status]}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {commission.status !== "available" && (
                          <button
                            type="button"
                            disabled={busyId !== ""}
                            onClick={() =>
                              patch(
                                `/api/admin/affiliates/commissions/${commission.id}`,
                                { status: "available" },
                                `commission-${commission.id}`,
                                "بقت العمولة متاحة للسحب"
                              )
                            }
                            className={softBtn}
                          >
                            تأكيد وإتاحتها للسحب
                          </button>
                        )}
                        {commission.status !== "paid" && commission.status !== "cancelled" && (
                          <button
                            type="button"
                            disabled={busyId !== ""}
                            onClick={() =>
                              patch(
                                `/api/admin/affiliates/commissions/${commission.id}`,
                                { status: "paid" },
                                `commission-${commission.id}`,
                                "اتعلمت العمولة كمدفوعة"
                              )
                            }
                            className={softBtn}
                          >
                            تعليم كمدفوعة
                          </button>
                        )}
                        {commission.status !== "cancelled" && (
                          <button
                            type="button"
                            disabled={busyId !== ""}
                            onClick={() =>
                              patch(
                                `/api/admin/affiliates/commissions/${commission.id}`,
                                { status: "cancelled" },
                                `commission-${commission.id}`,
                                "اتلغت العمولة"
                              )
                            }
                            className={dangerBtn}
                          >
                            إلغاء العمولة
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">طلبات السحب</h2>
            {withdrawals.length === 0 ? (
              <div className={cardClass}>
                <p className="text-sm leading-relaxed text-secondary dark:text-slate-400">
                  لسه مفيش طلبات سحب. لما شريك يطلب سحب رصيده هيظهر هنا للمراجعة.
                </p>
              </div>
            ) : (
              <div className={cardClass}>
                <ul className="divide-y divide-line dark:divide-white/10">
                  {withdrawals.map((withdrawal) => (
                    <li key={withdrawal.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-ink dark:text-white">
                            {withdrawal.affiliate_name}{" "}
                            <span className="text-sm font-semibold tracking-widest text-secondary dark:text-slate-400" dir="ltr">
                              {withdrawal.affiliate_code}
                            </span>
                          </p>
                          <p className="text-sm text-secondary dark:text-slate-400">
                            طلب سحب بتاريخ {formatDate(withdrawal.created_at)}
                            {withdrawal.notes ? ` — ${withdrawal.notes}` : ""}
                          </p>
                        </div>
                        <div className="text-left">
                          <p className="font-heading font-extrabold text-ink dark:text-white">
                            {formatEgp(Number(withdrawal.amount))}
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${WITHDRAWAL_STYLES[withdrawal.status]}`}
                          >
                            {WITHDRAWAL_STATUS_LABELS[withdrawal.status]}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {withdrawal.status === "pending" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId !== ""}
                              onClick={() =>
                                patch(
                                  `/api/admin/affiliates/withdrawals/${withdrawal.id}`,
                                  { status: "approved" },
                                  `withdrawal-${withdrawal.id}`,
                                  "اتعتمد طلب السحب"
                                )
                              }
                              className={primaryBtn}
                            >
                              اعتماد السحب
                            </button>
                            <button
                              type="button"
                              disabled={busyId !== ""}
                              onClick={() =>
                                patch(
                                  `/api/admin/affiliates/withdrawals/${withdrawal.id}`,
                                  { status: "rejected" },
                                  `withdrawal-${withdrawal.id}`,
                                  "اترفض طلب السحب"
                                )
                              }
                              className={dangerBtn}
                            >
                              رفض
                            </button>
                          </>
                        )}
                        {withdrawal.status === "approved" && (
                          <button
                            type="button"
                            disabled={busyId !== ""}
                            onClick={() =>
                              patch(
                                `/api/admin/affiliates/withdrawals/${withdrawal.id}`,
                                { status: "paid" },
                                `withdrawal-${withdrawal.id}`,
                                "اتأكد دفع طلب السحب"
                              )
                            }
                            className={primaryBtn}
                          >
                            تأكيد الدفع
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
