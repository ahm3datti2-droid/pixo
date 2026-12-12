"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/admin-client";
import { formatPrice } from "@/lib/utils";

type Period = "today" | "7d" | "30d" | "month" | "custom";

const PERIODS: Array<{ value: Period; label: string }> = [
  { value: "today", label: "النهاردة" },
  { value: "7d", label: "آخر 7 أيام" },
  { value: "30d", label: "آخر 30 يوم" },
  { value: "month", label: "الشهر الحالي" },
  { value: "custom", label: "فترة مخصصة" },
];

interface MonthSummary {
  month: string;
  ordersRevenue: number;
  subscriptionRevenue: number;
  totalRevenue: number;
}

interface AnalyticsData {
  range: { from: string; to: string; label: string; period: Period };
  revenue: {
    ordersRevenue: number;
    subscriptionRevenue: number | null;
    totalRevenue: number | null;
  };
  daily: Array<{ date: string; orders: number; subscriptions: number; total: number }>;
  granularity: "day" | "week";
  monthly: { current: MonthSummary; previous: MonthSummary } | null;
  expensesTotal: number;
  expensesTableMissing: boolean;
  commissionsOut: number | null;
  netProfit: number | null;
  netProfitComplete: boolean;
  kpis: {
    newOrders: number;
    cancelledOrders: number;
    newLeads: number | null;
    visits: number | null;
    conversionOrdersLeads: number | null;
    conversionOrdersVisits: number | null;
    activeSubscriptions: number | null;
    expiringSoon: number | null;
    monthlyRecurringRevenue: number | null;
    commissionsPending: number | null;
    commissionsAvailable: number | null;
  };
  bestSellers: Array<{ product_name: string; orders: number; revenue: number }>;
  sources: Array<{ source: string; orders: number; revenue: number }>;
  affiliateSplit: {
    affiliate: { orders: number; revenue: number };
    direct: { orders: number; revenue: number };
  };
  unavailable: string[];
  truncatedTables: string[];
  rowCap: number;
}

const UNAVAILABLE_LABELS: Record<string, string> = {
  leads: "العملاء المحتملون",
  campaign_visits: "زيارات الحملات",
  subscription_payments: "مدفوعات الاشتراكات",
  affiliate_commissions: "عمولات الشركاء",
  affiliate_withdrawals: "سحوبات الشركاء",
  subscriptions: "الاشتراكات",
  expenses: "المصروفات",
  monthly_orders: "طلبات الملخص الشهري",
  monthly_subscription_payments: "مدفوعات الملخص الشهري",
};

const inputClass =
  "rounded-2xl border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white";
const labelClass = "mb-1.5 block text-sm font-bold text-ink dark:text-white";
const cardClass =
  "rounded-3xl border border-line bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5";
const sectionTitleClass = "font-heading text-lg font-extrabold text-ink dark:text-white";

function money(value: number | null): string {
  return value === null ? "غير متاح" : formatPrice(value);
}

function count(value: number | null): string {
  return value === null ? "غير متاح" : value.toLocaleString("ar-EG");
}

function percent(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(1)}٪`;
}

function dateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function shortDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" }).format(
    new Date(Date.UTC(y, m - 1, d))
  );
}

function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  if (!y || !m) return month;
  return new Intl.DateTimeFormat("ar-EG", { month: "long", year: "numeric" }).format(
    new Date(Date.UTC(y, m - 1, 1))
  );
}

function KpiCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={cardClass}>
      <p className="text-sm font-bold text-secondary dark:text-slate-400">{label}</p>
      <p className="mt-2 font-heading text-2xl font-extrabold text-ink dark:text-white">{value}</p>
      {hint && (
        <p className="mt-1 text-xs font-semibold leading-relaxed text-secondary dark:text-slate-400">
          {hint}
        </p>
      )}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState<Period>("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (targetPeriod: Period, from: string, to: string) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ period: targetPeriod });
      if (targetPeriod === "custom") {
        params.set("from", from);
        params.set("to", to);
      }
      const res = await adminFetch(`/api/admin/analytics?${params.toString()}`);
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((payload as { error?: string }).error ?? "تعذر جلب بيانات التحليلات");
        setData(null);
      } else {
        setData(payload as AnalyticsData);
      }
    } catch {
      setError("تعذر الاتصال بالسيرفر — جرّب تاني");
      setData(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (period !== "custom") load(period, "", "");
  }, [period, load]);

  const maxDaily = useMemo(
    () => (data ? Math.max(0, ...data.daily.map((d) => d.total)) : 0),
    [data]
  );

  const allZero =
    data !== null &&
    data.kpis.newOrders === 0 &&
    (data.kpis.newLeads ?? 0) === 0 &&
    (data.kpis.visits ?? 0) === 0 &&
    (data.revenue.totalRevenue ?? 0) === 0 &&
    data.expensesTotal === 0 &&
    (data.commissionsOut ?? 0) === 0;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">
            التحليلات وصافي الربح
          </h1>
          <p className="mt-2 text-secondary dark:text-slate-400">
            أرقام حقيقية من الطلبات والاشتراكات والمصروفات وعمولات الشركاء، محسوبة على السيرفر
            بتوقيت القاهرة.
          </p>
        </div>
        <Link
          href="/admin/expenses"
          className="rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-primary-light hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
        >
          إدارة المصروفات
        </Link>
      </div>

      <section className={`${cardClass} mt-6`}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="اختيار الفترة">
          {PERIODS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setPeriod(item.value)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                period === item.value
                  ? "bg-primary text-white shadow"
                  : "bg-white text-slate-600 hover:bg-primary-light hover:text-primary dark:bg-white/5 dark:text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {period === "custom" && (
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="analytics-from" className={labelClass}>
                من تاريخ
              </label>
              <input
                id="analytics-from"
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="analytics-to" className={labelClass}>
                إلى تاريخ
              </label>
              <input
                id="analytics-to"
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className={inputClass}
              />
            </div>
            <button
              type="button"
              disabled={!customFrom || !customTo || loading}
              onClick={() => load("custom", customFrom, customTo)}
              className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-95 disabled:opacity-50"
            >
              عرض الفترة
            </button>
            <p className="w-full text-xs font-semibold text-secondary dark:text-slate-400">
              أقصى فترة مخصصة 366 يوم.
            </p>
          </div>
        )}

        {data && !loading && (
          <p className="mt-4 text-sm font-bold text-ink dark:text-white">
            الفترة المعروضة: {data.range.label} — من {dateLabel(data.range.from)} إلى{" "}
            {dateLabel(data.range.to)}
          </p>
        )}
      </section>

      {loading ? (
        <p className={`${cardClass} mt-6 text-center text-sm font-semibold text-secondary dark:text-slate-400`}>
          جاري تحميل التحليلات
        </p>
      ) : error ? (
        <p className="mt-6 rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </p>
      ) : !data ? (
        <p className={`${cardClass} mt-6 text-center text-sm font-semibold text-secondary dark:text-slate-400`}>
          اختار تاريخ البداية والنهاية واضغط «عرض الفترة» عشان الأرقام تظهر.
        </p>
      ) : (
        <>
          {data.expensesTableMissing && (
            <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm font-semibold leading-relaxed text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              جدول المصروفات لسه مش جاهز في قاعدة البيانات، فالمصروفات محسوبة صفر وصافي الربح
              المعروض ناقص. طبّق هجرة المرحلة الرابعة وبعدين سجّل المصروفات من{" "}
              <Link href="/admin/expenses" className="font-extrabold underline">
                صفحة المصروفات
              </Link>
              .
            </p>
          )}
          {data.unavailable.length > 0 && (
            <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-semibold leading-relaxed text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              في بيانات ما اتجابتش المرة دي واتعرضت «غير متاح» بدل رقم مخترع:{" "}
              {data.unavailable.map((name) => UNAVAILABLE_LABELS[name] ?? name).join("، ")}.
            </p>
          )}
          {data.truncatedTables.length > 0 && (
            <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-semibold leading-relaxed text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              الأرقام محسوبة من أول {data.rowCap.toLocaleString("ar-EG")} سجل في بعض الجداول،
              فممكن تكون أقل من الإجمالي الحقيقي لو الحجم عدّى السقف ده.
            </p>
          )}

          {allZero && (
            <p className={`${cardClass} mt-6 text-center text-base font-extrabold text-ink dark:text-white`}>
              لسه مفيش بيانات في الفترة دي
              <span className="mt-1 block text-sm font-semibold text-secondary dark:text-slate-400">
                مفيش طلبات ولا عملاء محتملين ولا زيارات ولا مصروفات مسجلة في الفترة المعروضة،
                والأصفار اللي تحت دي هي الحقيقة دلوقتي.
              </span>
            </p>
          )}

          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="إجمالي الإيرادات"
              value={money(data.revenue.totalRevenue)}
              hint={`طلبات ${formatPrice(data.revenue.ordersRevenue)} واشتراكات ${money(data.revenue.subscriptionRevenue)}`}
            />
            <KpiCard
              label="صافي الربح"
              value={money(data.netProfit)}
              hint={
                data.netProfit === null
                  ? "مش محسوب عشان في مكوّن غير متاح"
                  : data.netProfitComplete
                    ? "إيرادات ناقص مصروفات وعمولات مدفوعة"
                    : "رقم ناقص عشان المصروفات لسه مش متسجلة"
              }
            />
            <KpiCard
              label="طلبات جديدة"
              value={count(data.kpis.newOrders)}
              hint={`منها ${count(data.kpis.cancelledOrders)} ملغي، والملغي مش داخل في الإيرادات`}
            />
            <KpiCard
              label="عملاء محتملون جدد"
              value={count(data.kpis.newLeads)}
              hint={`تحويل الطلبات من العملاء المحتملين ${percent(data.kpis.conversionOrdersLeads)}`}
            />
            <KpiCard
              label="زيارات الحملات"
              value={count(data.kpis.visits)}
              hint={`تحويل الطلبات من الزيارات ${percent(data.kpis.conversionOrdersVisits)}`}
            />
            <KpiCard
              label="اشتراكات نشطة"
              value={count(data.kpis.activeSubscriptions)}
              hint={`منها ${count(data.kpis.expiringSoon)} هينتهي خلال 7 أيام`}
            />
            <KpiCard
              label="عمولات قيد التأكيد"
              value={money(data.kpis.commissionsPending)}
              hint="لسه ما بقتش متاحة للسحب"
            />
            <KpiCard
              label="عمولات متاحة للسحب"
              value={money(data.kpis.commissionsAvailable)}
              hint="بعد خصم السحوبات المعتمدة والمدفوعة"
            />
          </section>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <section className={cardClass}>
              <h2 className={sectionTitleClass}>تفصيلة صافي الربح</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-bold text-secondary dark:text-slate-400">
                    إيرادات الطلبات (من غير الملغي)
                  </dt>
                  <dd className="font-extrabold text-ink dark:text-white">
                    {formatPrice(data.revenue.ordersRevenue)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-bold text-secondary dark:text-slate-400">
                    مدفوعات الاشتراكات في الفترة
                  </dt>
                  <dd className="font-extrabold text-ink dark:text-white">
                    {money(data.revenue.subscriptionRevenue)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-line pt-3 dark:border-white/10">
                  <dt className="font-bold text-ink dark:text-white">إجمالي الإيرادات</dt>
                  <dd className="font-extrabold text-ink dark:text-white">
                    {money(data.revenue.totalRevenue)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-bold text-secondary dark:text-slate-400">
                    ناقص المصروفات المسجلة
                  </dt>
                  <dd className="font-extrabold text-rose-600 dark:text-rose-300">
                    {formatPrice(data.expensesTotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-bold text-secondary dark:text-slate-400">
                    ناقص عمولات الشركاء المدفوعة فعلياً
                  </dt>
                  <dd className="font-extrabold text-rose-600 dark:text-rose-300">
                    {money(data.commissionsOut)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-line pt-3 dark:border-white/10">
                  <dt className="font-heading font-extrabold text-ink dark:text-white">
                    صافي الربح
                  </dt>
                  <dd
                    className={`font-heading text-xl font-extrabold ${
                      data.netProfit !== null && data.netProfit < 0
                        ? "text-rose-600 dark:text-rose-300"
                        : "text-emerald-600 dark:text-emerald-300"
                    }`}
                  >
                    {money(data.netProfit)}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-secondary dark:text-slate-400">
                العمولات المدفوعة فعلياً هي سحوبات الشركاء المعتمدة أو المدفوعة اللي اتعملت في
                الفترة، لأن ده النقد اللي خرج فعلاً. المصروفات بتتسجل وتتعدل من{" "}
                <Link href="/admin/expenses" className="font-bold text-primary underline">
                  صفحة المصروفات
                </Link>
                .
              </p>
            </section>

            <section className={cardClass}>
              <h2 className={sectionTitleClass}>الملخص الشهري</h2>
              {data.monthly ? (
                <dl className="mt-4 space-y-4 text-sm">
                  {[
                    { summary: data.monthly.current, note: "الشهر الحالي حتى النهاردة" },
                    { summary: data.monthly.previous, note: "الشهر اللي فات كامل" },
                  ].map(({ summary, note }) => (
                    <div
                      key={summary.month}
                      className="rounded-2xl bg-mist p-4 dark:bg-white/5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <dt className="font-heading font-extrabold text-ink dark:text-white">
                          {monthLabel(summary.month)}
                        </dt>
                        <dd className="font-heading text-lg font-extrabold text-ink dark:text-white">
                          {formatPrice(summary.totalRevenue)}
                        </dd>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-secondary dark:text-slate-400">
                        {note} — طلبات {formatPrice(summary.ordersRevenue)} واشتراكات{" "}
                        {formatPrice(summary.subscriptionRevenue)}
                      </p>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-4 text-sm font-semibold text-secondary dark:text-slate-400">
                  الملخص الشهري غير متاح المرة دي عشان بياناته ما اتجابتش.
                </p>
              )}
              <div className="mt-4 border-t border-line pt-4 text-sm dark:border-white/10">
                <p className="flex items-center justify-between gap-3">
                  <span className="font-bold text-secondary dark:text-slate-400">
                    إيراد شهري متكرر من الاشتراكات النشطة
                  </span>
                  <span className="font-extrabold text-ink dark:text-white">
                    {money(data.kpis.monthlyRecurringRevenue)}
                  </span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-secondary dark:text-slate-400">
                  مجموع السعر الشهري للاشتراكات النشطة دلوقتي، وهو رقم متوقع مش إيراد اتحقق.
                </p>
              </div>
            </section>
          </div>

          <section className={`${cardClass} mt-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className={sectionTitleClass}>
                الإيرادات {data.granularity === "week" ? "أسبوعياً" : "يومياً"}
              </h2>
              <div className="flex flex-wrap gap-4 text-xs font-bold text-secondary dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded bg-primary" aria-hidden="true" />
                  طلبات
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded bg-accent" aria-hidden="true" />
                  اشتراكات
                </span>
              </div>
            </div>
            {maxDaily === 0 ? (
              <p className="mt-4 text-center text-sm font-semibold text-secondary dark:text-slate-400">
                مفيش إيرادات في الفترة دي، فمفيش أعمدة تترسم.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto pb-1">
                <div
                  className="flex h-52 items-end gap-1"
                  style={{ minWidth: `${Math.max(data.daily.length * 18, 320)}px` }}
                  role="img"
                  aria-label={`رسم أعمدة لإيرادات الفترة من ${dateLabel(data.range.from)} إلى ${dateLabel(data.range.to)}`}
                >
                  {data.daily.map((day) => (
                    <div
                      key={day.date}
                      className="flex h-full min-w-[10px] flex-1 flex-col justify-end"
                      title={`${dateLabel(day.date)} — إجمالي ${formatPrice(day.total)}، طلبات ${formatPrice(day.orders)}، اشتراكات ${formatPrice(day.subscriptions)}`}
                    >
                      {day.subscriptions > 0 && (
                        <div
                          className="w-full rounded-t-md bg-accent"
                          style={{ height: `${(day.subscriptions / maxDaily) * 100}%` }}
                        />
                      )}
                      {day.orders > 0 && (
                        <div
                          className={`w-full bg-primary ${day.subscriptions > 0 ? "" : "rounded-t-md"}`}
                          style={{ height: `${(day.orders / maxDaily) * 100}%` }}
                        />
                      )}
                      {day.total === 0 && <div className="h-[2px] w-full bg-line dark:bg-white/15" />}
                    </div>
                  ))}
                </div>
                <div
                  className="mt-2 flex justify-between text-xs font-bold text-secondary dark:text-slate-400"
                  style={{ minWidth: `${Math.max(data.daily.length * 18, 320)}px` }}
                >
                  <span>{shortDateLabel(data.range.from)}</span>
                  <span>{shortDateLabel(data.range.to)}</span>
                </div>
              </div>
            )}
            <p className="mt-2 text-xs leading-relaxed text-secondary dark:text-slate-400">
              الأعمدة ماشية من الأقدم على اليمين للأحدث على الشمال، ووقّف على أي عمود عشان تشوف
              أرقام اليوم بالظبط.
              {data.granularity === "week" &&
                " الفترة طويلة، فكل عمود بيجمع أسبوع كامل بداية من التاريخ المكتوب في تلميحه."}
            </p>
          </section>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <section className={cardClass}>
              <h2 className={sectionTitleClass}>أفضل المنتجات مبيعاً</h2>
              {data.bestSellers.length === 0 ? (
                <p className="mt-4 text-sm font-semibold text-secondary dark:text-slate-400">
                  مفيش طلبات غير ملغية في الفترة دي.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[360px] text-right text-sm">
                    <thead>
                      <tr className="border-b border-line dark:border-white/10">
                        <th className="px-2 py-2 font-extrabold text-ink dark:text-white">المنتج</th>
                        <th className="px-2 py-2 font-extrabold text-ink dark:text-white">الطلبات</th>
                        <th className="px-2 py-2 font-extrabold text-ink dark:text-white">الإيراد</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.bestSellers.map((item) => (
                        <tr
                          key={item.product_name}
                          className="border-b border-line last:border-0 dark:border-white/10"
                        >
                          <td className="px-2 py-3 font-bold text-ink dark:text-white">
                            {item.product_name}
                          </td>
                          <td className="px-2 py-3 font-bold text-ink dark:text-white">
                            {item.orders.toLocaleString("ar-EG")}
                          </td>
                          <td className="whitespace-nowrap px-2 py-3 font-bold text-ink dark:text-white">
                            {formatPrice(item.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className={cardClass}>
              <h2 className={sectionTitleClass}>مصادر الطلبات</h2>
              {data.sources.length === 0 ? (
                <p className="mt-4 text-sm font-semibold text-secondary dark:text-slate-400">
                  مفيش طلبات غير ملغية في الفترة دي.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[360px] text-right text-sm">
                    <thead>
                      <tr className="border-b border-line dark:border-white/10">
                        <th className="px-2 py-2 font-extrabold text-ink dark:text-white">المصدر</th>
                        <th className="px-2 py-2 font-extrabold text-ink dark:text-white">الطلبات</th>
                        <th className="px-2 py-2 font-extrabold text-ink dark:text-white">الإيراد</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.sources.map((item) => (
                        <tr
                          key={item.source}
                          className="border-b border-line last:border-0 dark:border-white/10"
                        >
                          <td className="px-2 py-3 font-bold text-ink dark:text-white">
                            {item.source === "مباشر" ? (
                              "مباشر (من غير رابط حملة)"
                            ) : (
                              <span dir="ltr">{item.source}</span>
                            )}
                          </td>
                          <td className="px-2 py-3 font-bold text-ink dark:text-white">
                            {item.orders.toLocaleString("ar-EG")}
                          </td>
                          <td className="whitespace-nowrap px-2 py-3 font-bold text-ink dark:text-white">
                            {formatPrice(item.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="mt-4 grid gap-3 border-t border-line pt-4 text-sm dark:border-white/10 sm:grid-cols-2">
                <div className="rounded-2xl bg-mist p-4 dark:bg-white/5">
                  <p className="font-bold text-secondary dark:text-slate-400">طلبات من شركاء التسويق</p>
                  <p className="mt-1 font-heading text-lg font-extrabold text-ink dark:text-white">
                    {formatPrice(data.affiliateSplit.affiliate.revenue)}
                  </p>
                  <p className="text-xs font-semibold text-secondary dark:text-slate-400">
                    {data.affiliateSplit.affiliate.orders.toLocaleString("ar-EG")} طلب بكود شريك
                  </p>
                </div>
                <div className="rounded-2xl bg-mist p-4 dark:bg-white/5">
                  <p className="font-bold text-secondary dark:text-slate-400">طلبات مباشرة</p>
                  <p className="mt-1 font-heading text-lg font-extrabold text-ink dark:text-white">
                    {formatPrice(data.affiliateSplit.direct.revenue)}
                  </p>
                  <p className="text-xs font-semibold text-secondary dark:text-slate-400">
                    {data.affiliateSplit.direct.orders.toLocaleString("ar-EG")} طلب من غير كود شريك
                  </p>
                </div>
              </div>
            </section>
          </div>

          <section className={`${cardClass} mt-6`}>
            <h2 className={sectionTitleClass}>الاشتراكات وعمولات الشركاء دلوقتي</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-sm font-bold text-secondary dark:text-slate-400">اشتراكات نشطة</p>
                <p className="mt-1 font-heading text-xl font-extrabold text-ink dark:text-white">
                  {count(data.kpis.activeSubscriptions)}
                </p>
              </div>
              <div>
                <p className="text-sm font-bold text-secondary dark:text-slate-400">
                  هتنتهي خلال 7 أيام
                </p>
                <p className="mt-1 font-heading text-xl font-extrabold text-ink dark:text-white">
                  {count(data.kpis.expiringSoon)}
                </p>
              </div>
              <div>
                <p className="text-sm font-bold text-secondary dark:text-slate-400">
                  عمولات قيد التأكيد
                </p>
                <p className="mt-1 font-heading text-xl font-extrabold text-ink dark:text-white">
                  {money(data.kpis.commissionsPending)}
                </p>
              </div>
              <div>
                <p className="text-sm font-bold text-secondary dark:text-slate-400">
                  عمولات متاحة للسحب
                </p>
                <p className="mt-1 font-heading text-xl font-extrabold text-ink dark:text-white">
                  {money(data.kpis.commissionsAvailable)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-secondary dark:text-slate-400">
              الأرقام دي حالة دلوقتي ومش مربوطة بالفترة المعروضة فوق، ما عدا العمولات المدفوعة
              فعلياً في تفصيلة صافي الربح فهي بتاعة الفترة.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
