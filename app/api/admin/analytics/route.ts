import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

// سقف صفوف لكل جدول — التجميع بيتم هنا في JS، ولو أي جدول وصل للسقف
// بنرجّع اسمه في truncatedTables عشان الواجهة تنبّه إن الأرقام جزئية.
const ROW_CAP = 10000;
const MAX_RANGE_DAYS = 366;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_ZONE = "Africa/Cairo";

type Period = "today" | "7d" | "30d" | "month" | "custom";

const PERIOD_LABELS: Record<Period, string> = {
  today: "النهاردة",
  "7d": "آخر 7 أيام",
  "30d": "آخر 30 يوم",
  month: "الشهر الحالي حتى النهاردة",
  custom: "فترة مخصصة",
};

interface DbError {
  code?: string;
  message?: string;
}

/** الجدول لسه متعملش (الهجرة ما اتشغلتش) */
function isMissingTable(error: DbError | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const message = (error.message ?? "").toLowerCase();
  return (
    message.includes("could not find the table") ||
    message.includes("does not exist") ||
    message.includes("schema cache")
  );
}

function toAmount(value: number | string | null | undefined): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

/* ---------- تواريخ بتوقيت القاهرة ---------- */

const cairoParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** تاريخ YYYY-MM-DD بتوقيت القاهرة للحظة معينة */
function cairoDateOf(instant: Date): string {
  const parts = Object.fromEntries(
    cairoParts.formatToParts(instant).map((p) => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** فرق توقيت القاهرة عن UTC بالمللي ثانية عند لحظة معينة (بيتغير مع التوقيت الصيفي) */
function cairoOffsetMs(instant: Date): number {
  const parts = Object.fromEntries(
    cairoParts.formatToParts(instant).map((p) => [p.type, Number(p.value)])
  );
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour % 24,
    parts.minute,
    parts.second
  );
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** لحظة بداية اليوم (00:00 بتوقيت القاهرة) كـ ISO UTC */
function cairoDayStartIso(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const utcMidnight = Date.UTC(y, m - 1, d);
  let start = utcMidnight - cairoOffsetMs(new Date(utcMidnight));
  // إعادة حساب مرة تانية عشان أيام تغيير التوقيت الصيفي
  start = utcMidnight - cairoOffsetMs(new Date(start));
  return new Date(start).toISOString();
}

/** إضافة أيام لتاريخ YYYY-MM-DD (حساب تقويمي بحت) */
function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function isValidDateStr(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000) + 1;
}

/* ---------- أشكال الصفوف ---------- */

interface OrderRow {
  product_name: string | null;
  total: number | string | null;
  status: string | null;
  affiliate_code: string | null;
  utm_source: string | null;
  created_at: string;
}

interface PaymentRow {
  amount: number | string | null;
  paid_at: string | null;
}

interface ExpenseRow {
  amount: number | string | null;
  expense_date: string | null;
}

interface CommissionRow {
  status: string | null;
  commission_amount: number | string | null;
}

interface WithdrawalRow {
  status: string | null;
  amount: number | string | null;
  created_at: string | null;
}

interface SubscriptionRow {
  status: string | null;
  end_date: string | null;
  monthly_price: number | string | null;
}

export async function GET(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { admin } = guard;

  const url = new URL(req.url);
  const periodParam = url.searchParams.get("period") ?? "30d";
  if (!(["today", "7d", "30d", "month", "custom"] as string[]).includes(periodParam)) {
    return NextResponse.json({ error: "الفترة المطلوبة غير صحيحة" }, { status: 400 });
  }
  const period = periodParam as Period;

  const today = cairoDateOf(new Date());
  let from: string;
  let to: string;
  if (period === "today") {
    from = today;
    to = today;
  } else if (period === "7d") {
    from = addDays(today, -6);
    to = today;
  } else if (period === "30d") {
    from = addDays(today, -29);
    to = today;
  } else if (period === "month") {
    from = `${today.slice(0, 7)}-01`;
    to = today;
  } else {
    const fromParam = url.searchParams.get("from") ?? "";
    const toParam = url.searchParams.get("to") ?? "";
    if (!isValidDateStr(fromParam) || !isValidDateStr(toParam)) {
      return NextResponse.json(
        { error: "لازم تحدد تاريخ بداية ونهاية صحيحين للفترة المخصصة" },
        { status: 400 }
      );
    }
    if (fromParam > toParam) {
      return NextResponse.json(
        { error: "تاريخ البداية لازم يكون قبل تاريخ النهاية أو في نفس اليوم" },
        { status: 400 }
      );
    }
    if (daysBetween(fromParam, toParam) > MAX_RANGE_DAYS) {
      return NextResponse.json(
        { error: `الفترة المخصصة أقصاها ${MAX_RANGE_DAYS} يوم` },
        { status: 400 }
      );
    }
    from = fromParam;
    to = toParam;
  }

  const fromIso = cairoDayStartIso(from);
  const toExclusiveIso = cairoDayStartIso(addDays(to, 1));
  const toExclusiveDate = addDays(to, 1);

  // نطاق الملخص الشهري: من أول الشهر اللي فات لحد النهاردة
  const currentMonthStart = `${today.slice(0, 7)}-01`;
  const previousMonthStart = addDays(currentMonthStart, -1).slice(0, 7) + "-01";
  const monthlyFromIso = cairoDayStartIso(previousMonthStart);
  const monthlyToExclusiveIso = cairoDayStartIso(addDays(today, 1));

  const [
    ordersRes,
    leadsRes,
    visitsRes,
    paymentsRes,
    expensesRes,
    commissionsRes,
    withdrawalsRes,
    subscriptionsRes,
    monthlyOrdersRes,
    monthlyPaymentsRes,
  ] = await Promise.all([
    admin
      .from("orders")
      .select("product_name, total, status, affiliate_code, utm_source, created_at")
      .gte("created_at", fromIso)
      .lt("created_at", toExclusiveIso)
      .order("created_at", { ascending: true })
      .limit(ROW_CAP),
    admin
      .from("leads")
      .select("created_at")
      .gte("created_at", fromIso)
      .lt("created_at", toExclusiveIso)
      .limit(ROW_CAP),
    admin
      .from("campaign_visits")
      .select("created_at")
      .gte("created_at", fromIso)
      .lt("created_at", toExclusiveIso)
      .limit(ROW_CAP),
    admin
      .from("subscription_payments")
      .select("amount, paid_at")
      .gte("paid_at", from)
      .lt("paid_at", toExclusiveDate)
      .limit(ROW_CAP),
    admin
      .from("expenses")
      .select("amount, expense_date")
      .gte("expense_date", from)
      .lte("expense_date", to)
      .limit(ROW_CAP),
    admin.from("affiliate_commissions").select("status, commission_amount").limit(ROW_CAP),
    admin.from("affiliate_withdrawals").select("status, amount, created_at").limit(ROW_CAP),
    admin.from("subscriptions").select("status, end_date, monthly_price").limit(ROW_CAP),
    admin
      .from("orders")
      .select("total, status, created_at")
      .gte("created_at", monthlyFromIso)
      .lt("created_at", monthlyToExclusiveIso)
      .limit(ROW_CAP),
    admin
      .from("subscription_payments")
      .select("amount, paid_at")
      .gte("paid_at", previousMonthStart)
      .lte("paid_at", today)
      .limit(ROW_CAP),
  ]);

  // الطلبات هي أساس التقرير — لو وقعت بنرد بخطأ صريح بدل أرقام ناقصة
  if (ordersRes.error) {
    if (isMissingTable(ordersRes.error)) {
      return NextResponse.json(
        { error: "جدول الطلبات لسه مش جاهز في قاعدة البيانات", tables_missing: true },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "تعذر جلب بيانات التحليلات" }, { status: 500 });
  }

  const truncatedTables: string[] = [];
  const unavailable: string[] = [];
  function track(name: string, rows: unknown[] | null, error: DbError | null): boolean {
    if (error) {
      unavailable.push(name);
      return false;
    }
    if (rows && rows.length >= ROW_CAP) truncatedTables.push(name);
    return true;
  }

  const orders = (ordersRes.data ?? []) as OrderRow[];
  if (orders.length >= ROW_CAP) truncatedTables.push("orders");

  const leadsOk = track("leads", leadsRes.data, leadsRes.error);
  const visitsOk = track("campaign_visits", visitsRes.data, visitsRes.error);
  const paymentsOk = track("subscription_payments", paymentsRes.data, paymentsRes.error);
  const commissionsOk = track("affiliate_commissions", commissionsRes.data, commissionsRes.error);
  const withdrawalsOk = track("affiliate_withdrawals", withdrawalsRes.data, withdrawalsRes.error);
  const subscriptionsOk = track("subscriptions", subscriptionsRes.data, subscriptionsRes.error);
  track("monthly_orders", monthlyOrdersRes.data, monthlyOrdersRes.error);
  track("monthly_subscription_payments", monthlyPaymentsRes.data, monthlyPaymentsRes.error);

  // المصروفات: الجدول ممكن يكون لسه ما اتعملش (هجرة المرحلة الرابعة)
  const expensesTableMissing = isMissingTable(expensesRes.error);
  if (expensesRes.error && !expensesTableMissing) unavailable.push("expenses");
  if (!expensesRes.error && (expensesRes.data?.length ?? 0) >= ROW_CAP) {
    truncatedTables.push("expenses");
  }

  /* ---------- الإيرادات ---------- */

  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const cancelledOrders = orders.length - activeOrders.length;
  const ordersRevenue = roundMoney(activeOrders.reduce((sum, o) => sum + toAmount(o.total), 0));

  const payments = paymentsOk ? ((paymentsRes.data ?? []) as PaymentRow[]) : [];
  const subscriptionRevenue = paymentsOk
    ? roundMoney(payments.reduce((sum, p) => sum + toAmount(p.amount), 0))
    : null;
  const totalRevenue =
    subscriptionRevenue === null ? null : roundMoney(ordersRevenue + subscriptionRevenue);

  /* ---------- السلسلة اليومية (أو الأسبوعية للفترات الطويلة) ---------- */

  const totalDays = daysBetween(from, to);
  const granularity: "day" | "week" = totalDays > 62 ? "week" : "day";
  const bucketDays = granularity === "week" ? 7 : 1;
  const bucketCount = Math.ceil(totalDays / bucketDays);
  const buckets = Array.from({ length: bucketCount }, (_, i) => ({
    date: addDays(from, i * bucketDays),
    orders: 0,
    subscriptions: 0,
    total: 0,
  }));
  function bucketIndexFor(dateStr: string): number {
    const diff = Math.round(
      (Date.parse(`${dateStr}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000
    );
    return Math.floor(diff / bucketDays);
  }
  for (const order of activeOrders) {
    const idx = bucketIndexFor(cairoDateOf(new Date(order.created_at)));
    if (buckets[idx]) buckets[idx].orders += toAmount(order.total);
  }
  for (const payment of payments) {
    if (!payment.paid_at) continue;
    const idx = bucketIndexFor(payment.paid_at.slice(0, 10));
    if (buckets[idx]) buckets[idx].subscriptions += toAmount(payment.amount);
  }
  const daily = buckets.map((b) => ({
    date: b.date,
    orders: roundMoney(b.orders),
    subscriptions: roundMoney(b.subscriptions),
    total: roundMoney(b.orders + b.subscriptions),
  }));

  /* ---------- الملخص الشهري: الشهر الحالي واللي قبله ---------- */

  let monthly: {
    current: { month: string; ordersRevenue: number; subscriptionRevenue: number; totalRevenue: number };
    previous: { month: string; ordersRevenue: number; subscriptionRevenue: number; totalRevenue: number };
  } | null = null;
  if (!monthlyOrdersRes.error && !monthlyPaymentsRes.error) {
    const mOrders = (monthlyOrdersRes.data ?? []) as Array<{
      total: number | string | null;
      status: string | null;
      created_at: string;
    }>;
    const mPayments = (monthlyPaymentsRes.data ?? []) as PaymentRow[];
    const summarize = (monthStart: string, monthEndExclusive: string) => {
      const oRev = mOrders
        .filter((o) => o.status !== "cancelled")
        .filter((o) => {
          const d = cairoDateOf(new Date(o.created_at));
          return d >= monthStart && d < monthEndExclusive;
        })
        .reduce((sum, o) => sum + toAmount(o.total), 0);
      const sRev = mPayments
        .filter((p) => {
          const d = (p.paid_at ?? "").slice(0, 10);
          return d >= monthStart && d < monthEndExclusive;
        })
        .reduce((sum, p) => sum + toAmount(p.amount), 0);
      return {
        month: monthStart.slice(0, 7),
        ordersRevenue: roundMoney(oRev),
        subscriptionRevenue: roundMoney(sRev),
        totalRevenue: roundMoney(oRev + sRev),
      };
    };
    monthly = {
      current: summarize(currentMonthStart, addDays(today, 1)),
      previous: summarize(previousMonthStart, currentMonthStart),
    };
  }

  /* ---------- المصروفات والعمولات وصافي الربح ---------- */

  const expenseRows = expensesRes.error ? [] : ((expensesRes.data ?? []) as ExpenseRow[]);
  const expensesTotal = roundMoney(expenseRows.reduce((sum, e) => sum + toAmount(e.amount), 0));

  const commissions = commissionsOk ? ((commissionsRes.data ?? []) as CommissionRow[]) : [];
  const withdrawals = withdrawalsOk ? ((withdrawalsRes.data ?? []) as WithdrawalRow[]) : [];
  const isCashOut = (w: WithdrawalRow) => w.status === "approved" || w.status === "paid";

  // العمولات المدفوعة فعلياً في الفترة = سحوبات الشركاء المعتمدة أو المدفوعة
  // اللي اتعملت في الفترة (ده النقد الخارج الحقيقي، مش حالة العمولة الإدارية)
  const commissionsOut = withdrawalsOk
    ? roundMoney(
        withdrawals
          .filter(isCashOut)
          .filter((w) => {
            if (!w.created_at) return false;
            const d = cairoDateOf(new Date(w.created_at));
            return d >= from && d <= to;
          })
          .reduce((sum, w) => sum + toAmount(w.amount), 0)
      )
    : null;

  const netProfit =
    totalRevenue === null || commissionsOut === null
      ? null
      : roundMoney(totalRevenue - expensesTotal - commissionsOut);
  // الصافي ناقص لو جدول المصروفات لسه ما اتعملش (المصروفات محسوبة صفر)
  const netProfitComplete = netProfit !== null && !expensesTableMissing && !unavailable.includes("expenses");

  /* ---------- مؤشرات الأداء ---------- */

  const newOrders = orders.length;
  const newLeads = leadsOk ? (leadsRes.data?.length ?? 0) : null;
  const visits = visitsOk ? (visitsRes.data?.length ?? 0) : null;

  const subscriptions = subscriptionsOk ? ((subscriptionsRes.data ?? []) as SubscriptionRow[]) : [];
  const activeSubs = subscriptions.filter(
    (s) => s.status === "active" && (!s.end_date || s.end_date.slice(0, 10) >= today)
  );
  const expiringLimit = addDays(today, 7);
  const activeSubscriptions = subscriptionsOk ? activeSubs.length : null;
  const expiringSoon = subscriptionsOk
    ? activeSubs.filter((s) => {
        const end = (s.end_date ?? "").slice(0, 10);
        return end >= today && end <= expiringLimit;
      }).length
    : null;
  const monthlyRecurringRevenue = subscriptionsOk
    ? roundMoney(activeSubs.reduce((sum, s) => sum + toAmount(s.monthly_price), 0))
    : null;

  const commissionsPending = commissionsOk
    ? roundMoney(
        commissions
          .filter((c) => c.status === "pending")
          .reduce((sum, c) => sum + toAmount(c.commission_amount), 0)
      )
    : null;
  const commissionsAvailable =
    commissionsOk && withdrawalsOk
      ? roundMoney(
          Math.max(
            0,
            commissions
              .filter((c) => c.status === "available")
              .reduce((sum, c) => sum + toAmount(c.commission_amount), 0) -
              withdrawals.filter(isCashOut).reduce((sum, w) => sum + toAmount(w.amount), 0)
          )
        )
      : null;

  /* ---------- أفضل المنتجات والمصادر وتقسيمة الشركاء ---------- */

  const byProduct = new Map<string, { product_name: string; orders: number; revenue: number }>();
  const bySource = new Map<string, { source: string; orders: number; revenue: number }>();
  const affiliateSplit = {
    affiliate: { orders: 0, revenue: 0 },
    direct: { orders: 0, revenue: 0 },
  };
  for (const order of activeOrders) {
    const amount = toAmount(order.total);
    const productName = order.product_name?.trim() || "منتج غير مسمى";
    const product = byProduct.get(productName) ?? { product_name: productName, orders: 0, revenue: 0 };
    product.orders += 1;
    product.revenue += amount;
    byProduct.set(productName, product);

    const sourceName = order.utm_source?.trim() || "مباشر";
    const source = bySource.get(sourceName) ?? { source: sourceName, orders: 0, revenue: 0 };
    source.orders += 1;
    source.revenue += amount;
    bySource.set(sourceName, source);

    const bucket = order.affiliate_code?.trim() ? affiliateSplit.affiliate : affiliateSplit.direct;
    bucket.orders += 1;
    bucket.revenue += amount;
  }
  const bestSellers = [...byProduct.values()]
    .map((p) => ({ ...p, revenue: roundMoney(p.revenue) }))
    .sort((a, b) => b.revenue - a.revenue || b.orders - a.orders)
    .slice(0, 5);
  const sources = [...bySource.values()]
    .map((s) => ({ ...s, revenue: roundMoney(s.revenue) }))
    .sort((a, b) => b.revenue - a.revenue || b.orders - a.orders)
    .slice(0, 20);
  affiliateSplit.affiliate.revenue = roundMoney(affiliateSplit.affiliate.revenue);
  affiliateSplit.direct.revenue = roundMoney(affiliateSplit.direct.revenue);

  return NextResponse.json({
    range: { from, to, label: PERIOD_LABELS[period], period },
    revenue: { ordersRevenue, subscriptionRevenue, totalRevenue },
    daily,
    granularity,
    monthly,
    expensesTotal,
    expensesTableMissing,
    // سحوبات شركاء معتمدة/مدفوعة في الفترة — النقد الخارج فعلياً للعمولات
    commissionsOut,
    netProfit,
    netProfitComplete,
    profitBreakdown: {
      totalRevenue,
      expensesTotal,
      commissionsOut,
      netProfit,
    },
    kpis: {
      newOrders,
      cancelledOrders,
      newLeads,
      visits,
      conversionOrdersLeads:
        newLeads === null || newLeads === 0 ? null : roundMoney((newOrders / newLeads) * 100),
      conversionOrdersVisits:
        visits === null || visits === 0 ? null : roundMoney((newOrders / visits) * 100),
      activeSubscriptions,
      expiringSoon,
      monthlyRecurringRevenue,
      commissionsPending,
      commissionsAvailable,
    },
    bestSellers,
    sources,
    affiliateSplit,
    unavailable,
    truncatedTables,
    rowCap: ROW_CAP,
  });
}
