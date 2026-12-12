"use client";

import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { formatPrice, whatsappLink } from "@/lib/utils";

type SubscriptionStatus = "active" | "paused" | "expired" | "cancelled";
type PaymentMethod = "instapay" | "vodafone_cash" | "cash" | "transfer";

interface Subscription {
  id: string;
  code: string;
  client_name: string;
  phone: string;
  product_id: string | null;
  plan_name: string;
  monthly_price: number | string;
  status: SubscriptionStatus;
  start_date: string;
  end_date: string;
  renewal_requested_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string | null;
}

interface PlanOption {
  key: string;
  product_id: string | null;
  plan_name: string;
  monthly_price: number;
}

interface Payment {
  id: string;
  subscription_id: string;
  amount: number | string;
  method: string;
  period_start: string;
  period_end: string;
  paid_at: string;
  notes: string | null;
  created_at: string;
}

const STATUS_ORDER: SubscriptionStatus[] = ["active", "paused", "expired", "cancelled"];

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

const METHOD_LABELS: Record<PaymentMethod, string> = {
  instapay: "InstaPay",
  vodafone_cash: "Vodafone Cash",
  cash: "نقدي",
  transfer: "تحويل",
};

const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white";
const labelClass = "mb-1.5 block text-sm font-bold text-ink dark:text-white";

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addMonthsKey(key: string, months: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1 + months, d));
  return date.toISOString().slice(0, 10);
}

function daysRemaining(endDate: string): number {
  const end = new Date(`${endDate.slice(0, 10)}T00:00:00Z`).getTime();
  const today = new Date(`${todayKey()}T00:00:00Z`).getTime();
  return Math.round((end - today) / 86_400_000);
}

function formatDate(value: string | null): string {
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

function daysText(days: number): string {
  if (days < 0) return `انتهى من ${Math.abs(days)} يوم`;
  if (days === 0) return "بيخلص النهاردة";
  if (days === 1) return "باقي يوم واحد";
  if (days === 2) return "باقي يومين";
  return `باقي ${days} يوم`;
}

type ExpiryState = "expired" | "soon" | null;

function expiryState(sub: Subscription): ExpiryState {
  if (sub.status === "expired") return "expired";
  if (sub.status !== "active" && sub.status !== "paused") return null;
  const days = daysRemaining(sub.end_date);
  if (days < 0) return "expired";
  if (days <= 7) return "soon";
  return null;
}

interface CreateForm {
  client_name: string;
  phone: string;
  plan_key: string;
  custom_plan_name: string;
  monthly_price: string | null;
  start_date: string;
  end_date: string;
  notes: string;
}

function emptyCreateForm(): CreateForm {
  const today = todayKey();
  return {
    client_name: "",
    phone: "",
    plan_key: "",
    custom_plan_name: "",
    monthly_price: null,
    start_date: today,
    end_date: addMonthsKey(today, 1),
    notes: "",
  };
}

interface EditForm {
  client_name: string;
  phone: string;
  plan_name: string;
  monthly_price: string;
  status: SubscriptionStatus;
  start_date: string;
  end_date: string;
  notes: string;
}

function formFromSubscription(sub: Subscription): EditForm {
  return {
    client_name: sub.client_name ?? "",
    phone: sub.phone ?? "",
    plan_name: sub.plan_name ?? "",
    monthly_price: String(sub.monthly_price ?? ""),
    status: sub.status,
    start_date: (sub.start_date ?? "").slice(0, 10),
    end_date: (sub.end_date ?? "").slice(0, 10),
    notes: sub.notes ?? "",
  };
}

interface PaymentForm {
  amount: string;
  method: PaymentMethod;
  period_start: string;
  period_end: string;
  paid_at: string;
  notes: string;
}

function paymentFormFor(sub: Subscription): PaymentForm {
  const today = todayKey();
  const end = (sub.end_date ?? "").slice(0, 10);
  const periodStart = end && end >= today ? end : today;
  return {
    amount: String(sub.monthly_price ?? ""),
    method: "instapay",
    period_start: periodStart,
    period_end: addMonthsKey(periodStart, 1),
    paid_at: today,
    notes: "",
  };
}

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [createForm, setCreateForm] = useState<CreateForm>(emptyCreateForm);
  const [createBusy, setCreateBusy] = useState(false);
  const [selected, setSelected] = useState<Subscription | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [editBusy, setEditBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [paymentsError, setPaymentsError] = useState("");
  const [paymentForm, setPaymentForm] = useState<PaymentForm | null>(null);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState("");
  const [clearingId, setClearingId] = useState("");

  async function fetchSubscriptions(): Promise<{
    error: string;
    subscriptions: Subscription[];
    plans: PlanOption[];
  }> {
    try {
      const res = await adminFetch("/api/admin/subscriptions");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          error: (data as { error?: string }).error ?? "تعذر جلب الاشتراكات",
          subscriptions: [],
          plans: [],
        };
      }
      return {
        error: "",
        subscriptions: ((data as { subscriptions?: Subscription[] }).subscriptions ?? []) as Subscription[],
        plans: ((data as { plans?: PlanOption[] }).plans ?? []) as PlanOption[],
      };
    } catch {
      return { error: "تعذر الاتصال بالسيرفر — جرّب تاني", subscriptions: [], plans: [] };
    }
  }

  function applyLoad(result: { error: string; subscriptions: Subscription[]; plans: PlanOption[] }) {
    setError(result.error);
    setSubscriptions(result.subscriptions);
    if (!result.error) setPlans(result.plans);
    setLoading(false);
  }

  async function load() {
    applyLoad(await fetchSubscriptions());
  }

  useEffect(() => {
    let cancelled = false;
    fetchSubscriptions().then((result) => {
      if (!cancelled) applyLoad(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscriptions;
    const digits = q.replace(/\D/g, "");
    return subscriptions.filter((sub) => {
      if (sub.client_name.toLowerCase().includes(q)) return true;
      if (sub.code.toLowerCase().includes(q)) return true;
      if (digits && sub.phone.replace(/\D/g, "").includes(digits)) return true;
      return false;
    });
  }, [subscriptions, search]);

  const alerts = useMemo(() => {
    return subscriptions
      .filter(
        (sub) =>
          sub.status !== "cancelled" &&
          (Boolean(sub.renewal_requested_at) || expiryState(sub) === "soon")
      )
      .sort((a, b) => {
        const aRequested = a.renewal_requested_at ? 0 : 1;
        const bRequested = b.renewal_requested_at ? 0 : 1;
        if (aRequested !== bRequested) return aRequested - bRequested;
        return daysRemaining(a.end_date) - daysRemaining(b.end_date);
      });
  }, [subscriptions]);

  const selectedPlan =
    createForm.plan_key === "custom"
      ? null
      : (plans.find((p) => p.key === createForm.plan_key) ?? plans[0] ?? null);
  const createPrice =
    createForm.monthly_price ??
    (selectedPlan ? String(selectedPlan.monthly_price) : "");

  function replaceSubscription(updated: Subscription) {
    setSubscriptions((current) =>
      current
        .map((s) => (s.id === updated.id ? updated : s))
        .sort((a, b) => a.end_date.localeCompare(b.end_date))
    );
    setSelected((current) => (current && current.id === updated.id ? updated : current));
  }

  async function submitCreate(event: React.FormEvent) {
    event.preventDefault();
    const planName =
      createForm.plan_key === "custom" ? createForm.custom_plan_name.trim() : (selectedPlan?.plan_name ?? "");
    if (!createForm.client_name.trim() || !createForm.phone.trim()) {
      setNotice("اسم العميل ورقم الموبايل مطلوبين");
      return;
    }
    if (!planName) {
      setNotice("اختار خطة أو اكتب اسم خطة مخصصة");
      return;
    }
    if (createPrice === "" || Number.isNaN(Number(createPrice))) {
      setNotice("اكتب السعر الشهري");
      return;
    }
    setCreateBusy(true);
    setNotice("");
    try {
      const res = await adminFetch("/api/admin/subscriptions", {
        method: "POST",
        body: JSON.stringify({
          client_name: createForm.client_name.trim(),
          phone: createForm.phone.trim(),
          product_id: createForm.plan_key === "custom" ? null : (selectedPlan?.product_id ?? null),
          plan_name: planName,
          monthly_price: Number(createPrice),
          start_date: createForm.start_date,
          end_date: createForm.end_date,
          notes: createForm.notes.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر إنشاء الاشتراك");
      const created = (data as { subscription?: Subscription }).subscription;
      if (created) {
        setSubscriptions((current) =>
          [created, ...current].sort((a, b) => a.end_date.localeCompare(b.end_date))
        );
        setNotice(
          `تم إنشاء الاشتراك وكوده ${created.code} — ابعته للعميل عشان يتابع اشتراكه من صفحة «اشتراكي»`
        );
      }
      setCreateForm(emptyCreateForm());
      setShowAdd(false);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "تعذر إنشاء الاشتراك");
    }
    setCreateBusy(false);
  }

  async function loadPayments(sub: Subscription) {
    setPaymentsLoading(true);
    setPaymentsError("");
    try {
      const res = await adminFetch(`/api/admin/subscriptions/${sub.id}/payments`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPaymentsError((data as { error?: string }).error ?? "تعذر جلب المدفوعات");
        setPayments([]);
      } else {
        setPayments(((data as { payments?: Payment[] }).payments ?? []) as Payment[]);
      }
    } catch {
      setPaymentsError("تعذر الاتصال بالسيرفر — جرّب تاني");
    }
    setPaymentsLoading(false);
  }

  function openSubscription(sub: Subscription) {
    setSelected(sub);
    setEditForm(formFromSubscription(sub));
    setPaymentForm(paymentFormFor(sub));
    setPayments([]);
    setPaymentNotice("");
    setConfirmDelete(false);
    setNotice("");
    loadPayments(sub);
  }

  async function submitEdit(event: React.FormEvent) {
    event.preventDefault();
    if (!selected || !editForm) return;
    setEditBusy(true);
    setNotice("");
    try {
      const res = await adminFetch(`/api/admin/subscriptions/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          client_name: editForm.client_name.trim(),
          phone: editForm.phone.trim(),
          plan_name: editForm.plan_name.trim(),
          monthly_price: Number(editForm.monthly_price),
          status: editForm.status,
          start_date: editForm.start_date,
          end_date: editForm.end_date,
          notes: editForm.notes.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر حفظ التعديلات");
      const updated = (data as { subscription?: Subscription }).subscription;
      if (updated) {
        replaceSubscription(updated);
        setEditForm(formFromSubscription(updated));
      }
      setNotice("تم حفظ التعديلات");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "تعذر حفظ التعديلات");
    }
    setEditBusy(false);
  }

  async function deleteSubscription() {
    if (!selected) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setEditBusy(true);
    setNotice("");
    try {
      const res = await adminFetch(`/api/admin/subscriptions/${selected.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر حذف الاشتراك");
      setSubscriptions((current) => current.filter((s) => s.id !== selected.id));
      setSelected(null);
      setConfirmDelete(false);
      setNotice("تم حذف الاشتراك");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "تعذر حذف الاشتراك");
    }
    setEditBusy(false);
  }

  async function submitPayment(event: React.FormEvent) {
    event.preventDefault();
    if (!selected || !paymentForm) return;
    setPaymentBusy(true);
    setPaymentNotice("");
    try {
      const res = await adminFetch(`/api/admin/subscriptions/${selected.id}/payments`, {
        method: "POST",
        body: JSON.stringify({
          amount: Number(paymentForm.amount),
          method: paymentForm.method,
          period_start: paymentForm.period_start,
          period_end: paymentForm.period_end,
          paid_at: paymentForm.paid_at,
          notes: paymentForm.notes.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر تسجيل الدفعة");
      const payment = (data as { payment?: Payment }).payment;
      if (payment) setPayments((current) => [payment, ...current]);
      setPaymentForm({ ...paymentForm, notes: "" });
      setPaymentNotice("تم تسجيل الدفعة — الفاتورة جاهزة من رابط «الفاتورة» جنبها");
    } catch (err) {
      setPaymentNotice(err instanceof Error ? err.message : "تعذر تسجيل الدفعة");
    }
    setPaymentBusy(false);
  }

  async function clearRenewalRequest(sub: Subscription) {
    if (clearingId) return;
    setClearingId(sub.id);
    setNotice("");
    try {
      const res = await adminFetch(`/api/admin/subscriptions/${sub.id}`, {
        method: "PATCH",
        body: JSON.stringify({ renewal_requested_at: null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر تحديث الاشتراك");
      const updated = (data as { subscription?: Subscription }).subscription;
      if (updated) replaceSubscription(updated);
      setNotice(`تم التعامل مع طلب تجديد ${sub.client_name}`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "تعذر تحديث الاشتراك");
    }
    setClearingId("");
  }

  function renewalWhatsApp(sub: Subscription): string {
    const days = daysRemaining(sub.end_date);
    const message = sub.renewal_requested_at
      ? `أهلاً ${sub.client_name}، وصلنا طلب تجديد اشتراكك في Pixo (${sub.plan_name} — كود ${sub.code}). تحب نجدد من النهاردة؟`
      : `أهلاً ${sub.client_name}، اشتراكك في Pixo (${sub.plan_name} — كود ${sub.code}) ${daysText(days)} وبيخلص يوم ${formatDate(sub.end_date)}. تحب نجدد عشان الخدمة متقفش؟`;
    return whatsappLink(sub.phone, message);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">
            الاشتراكات ({subscriptions.length})
          </h1>
          <p className="mt-2 text-secondary dark:text-slate-400">
            تابع اشتراكات العملاء الشهرية ومدفوعاتها، وكل عميل يقدر يتابع اشتراكه بنفسه برقم موبايله وكود
            الاشتراك من صفحة «اشتراكي».
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-deep"
        >
          + اشتراك جديد
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              load();
            }}
            className="mt-2 rounded-full bg-rose-600 px-4 py-1.5 text-sm font-bold text-white"
          >
            إعادة المحاولة
          </button>
        </div>
      )}
      {notice && !error && (
        <p className="mt-4 rounded-2xl bg-primary-light p-4 text-sm font-semibold text-deep dark:bg-primary/10 dark:text-accent">
          {notice}
        </p>
      )}

      {!error && alerts.length > 0 && (
        <section
          aria-label="تنبيهات التجديد"
          className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/30 dark:bg-amber-500/10"
        >
          <h2 className="font-heading text-lg font-extrabold text-amber-800 dark:text-amber-200">
            تنبيهات التجديد ({alerts.length})
          </h2>
          <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
            اشتراكات بتخلص خلال 7 أيام أو أصحابها طلبوا التجديد بنفسهم.
          </p>
          <ul className="mt-4 space-y-3">
            {alerts.map((sub) => (
              <li
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm dark:bg-night"
              >
                <div>
                  <p className="font-heading font-extrabold text-ink dark:text-white">
                    {sub.client_name}
                    <span className="mr-2 text-sm font-bold text-secondary dark:text-slate-400">
                      {sub.plan_name}
                    </span>
                  </p>
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-secondary dark:text-slate-400">
                    <span dir="ltr" className="font-bold">
                      {sub.code}
                    </span>
                    <span>
                      بيخلص {formatDate(sub.end_date)} — {daysText(daysRemaining(sub.end_date))}
                    </span>
                    {sub.renewal_requested_at && (
                      <span className="font-bold text-primary dark:text-accent">
                        طلب التجديد يوم {formatDate(sub.renewal_requested_at)}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={renewalWhatsApp(sub)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white transition hover:brightness-95"
                  >
                    واتساب العميل
                  </a>
                  <button
                    type="button"
                    onClick={() => openSubscription(sub)}
                    className="rounded-full border border-line px-4 py-2 text-sm font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:text-white"
                  >
                    فتح الاشتراك
                  </button>
                  {sub.renewal_requested_at && (
                    <button
                      type="button"
                      disabled={clearingId === sub.id}
                      onClick={() => clearRenewalRequest(sub)}
                      className="rounded-full border border-line px-4 py-2 text-sm font-bold text-secondary transition hover:border-primary hover:text-primary disabled:opacity-60 dark:border-white/15 dark:text-slate-300"
                    >
                      تم التعامل مع الطلب
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-5">
        <input
          className={inputClass + " max-w-md"}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث بالاسم أو رقم الموبايل أو كود الاشتراك"
          aria-label="بحث في الاشتراكات"
        />
      </div>

      {showAdd && (
        <form
          onSubmit={submitCreate}
          className="mt-6 rounded-3xl border border-line bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5"
        >
          <h2 className="mb-4 font-heading text-lg font-extrabold text-ink dark:text-white">
            إنشاء اشتراك جديد
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="sub-client-name">اسم العميل *</label>
              <input
                id="sub-client-name"
                className={inputClass}
                value={createForm.client_name}
                onChange={(e) => setCreateForm({ ...createForm, client_name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="sub-client-phone">رقم الموبايل *</label>
              <input
                id="sub-client-phone"
                className={inputClass}
                value={createForm.phone}
                onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                placeholder="01xxxxxxxxx"
                inputMode="tel"
                dir="ltr"
                required
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="sub-plan">الخطة الشهرية *</label>
              <select
                id="sub-plan"
                className={inputClass}
                value={createForm.plan_key || (plans[0]?.key ?? "custom")}
                onChange={(e) =>
                  setCreateForm({ ...createForm, plan_key: e.target.value, monthly_price: null })
                }
              >
                {plans.map((plan) => (
                  <option key={plan.key} value={plan.key}>
                    {plan.plan_name} — {formatPrice(plan.monthly_price)} / شهر
                  </option>
                ))}
                <option value="custom">خطة مخصصة</option>
              </select>
              {plans.length === 0 && (
                <p className="mt-1.5 text-xs text-secondary dark:text-slate-400">
                  خطط الكتالوج الشهرية مش متاحة دلوقتي، اكتب خطة مخصصة وسعرها بنفسك.
                </p>
              )}
            </div>
            {createForm.plan_key === "custom" && (
              <div>
                <label className={labelClass} htmlFor="sub-custom-plan">اسم الخطة المخصصة *</label>
                <input
                  id="sub-custom-plan"
                  className={inputClass}
                  value={createForm.custom_plan_name}
                  onChange={(e) => setCreateForm({ ...createForm, custom_plan_name: e.target.value })}
                  required
                />
              </div>
            )}
            <div>
              <label className={labelClass} htmlFor="sub-price">السعر الشهري (ج.م) *</label>
              <input
                id="sub-price"
                className={inputClass}
                value={createPrice}
                onChange={(e) => setCreateForm({ ...createForm, monthly_price: e.target.value })}
                inputMode="numeric"
                type="number"
                min="0"
                dir="ltr"
                required
              />
              <p className="mt-1.5 text-xs text-secondary dark:text-slate-400">
                بيتملى من سعر الكتالوج تلقائياً، وتقدر تعدّله لو العميل على سعر متفق عليه.
              </p>
            </div>
            <div>
              <label className={labelClass} htmlFor="sub-start">تاريخ البداية *</label>
              <input
                id="sub-start"
                className={inputClass}
                value={createForm.start_date}
                onChange={(e) => setCreateForm({ ...createForm, start_date: e.target.value })}
                type="date"
                required
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="sub-end">تاريخ النهاية *</label>
              <input
                id="sub-end"
                className={inputClass}
                value={createForm.end_date}
                onChange={(e) => setCreateForm({ ...createForm, end_date: e.target.value })}
                type="date"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="sub-notes">ملاحظات</label>
              <textarea
                id="sub-notes"
                className={inputClass}
                value={createForm.notes}
                onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={createBusy}
              className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-deep disabled:opacity-60"
            >
              {createBusy ? "جاري الإنشاء" : "إنشاء الاشتراك"}
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-full border border-line px-6 py-2.5 text-sm font-bold text-secondary dark:border-white/15 dark:text-slate-300"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {!error && subscriptions.length === 0 && (
        <p className="mt-6 rounded-3xl border border-dashed border-line p-10 text-center text-secondary dark:border-white/15 dark:text-slate-400">
          مفيش اشتراكات لسه — ضيف أول اشتراك من زرار «اشتراك جديد».
        </p>
      )}
      {!error && subscriptions.length > 0 && filtered.length === 0 && (
        <p className="mt-6 rounded-3xl border border-dashed border-line p-10 text-center text-secondary dark:border-white/15 dark:text-slate-400">
          مفيش نتائج مطابقة لبحثك.
        </p>
      )}

      {filtered.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((sub) => {
            const state = expiryState(sub);
            const days = daysRemaining(sub.end_date);
            return (
              <article
                key={sub.id}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("a,button,select")) return;
                  openSubscription(sub);
                }}
                className={`cursor-pointer rounded-3xl border bg-white p-5 shadow-sm transition hover:border-primary/50 dark:bg-white/5 ${
                  state === "expired"
                    ? "border-rose-300 bg-rose-50/60 dark:border-rose-500/40 dark:bg-rose-500/10"
                    : state === "soon"
                      ? "border-amber-300 bg-amber-50/60 dark:border-amber-500/40 dark:bg-amber-500/10"
                      : "border-line dark:border-white/10"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading font-extrabold text-ink dark:text-white">{sub.client_name}</h3>
                    <p className="mt-0.5 text-sm font-bold text-secondary dark:text-slate-400" dir="ltr">
                      {sub.code}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${STATUS_STYLES[sub.status]}`}>
                    {STATUS_LABELS[sub.status]}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {state === "expired" && (
                    <span className="rounded-full bg-rose-600 px-2.5 py-1 text-xs font-extrabold text-white">
                      منتهي — {daysText(days)}
                    </span>
                  )}
                  {state === "soon" && (
                    <span className="rounded-full bg-amber-500 px-2.5 py-1 text-xs font-extrabold text-white">
                      بيخلص قريب — {daysText(days)}
                    </span>
                  )}
                  {sub.renewal_requested_at && sub.status !== "cancelled" && (
                    <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-extrabold text-white">
                      طلب تجديد
                    </span>
                  )}
                </div>

                <div className="mt-3 space-y-1.5 text-sm">
                  <p className="flex flex-wrap justify-between gap-2">
                    <span className="text-secondary dark:text-slate-400">الخطة</span>
                    <span className="font-bold text-ink dark:text-white">{sub.plan_name}</span>
                  </p>
                  <p className="flex flex-wrap justify-between gap-2">
                    <span className="text-secondary dark:text-slate-400">السعر الشهري</span>
                    <span className="font-bold text-ink dark:text-white">
                      {formatPrice(Number(sub.monthly_price))} / شهر
                    </span>
                  </p>
                  <p className="flex flex-wrap justify-between gap-2">
                    <span className="text-secondary dark:text-slate-400">الفترة</span>
                    <span className="font-bold text-ink dark:text-white">
                      {formatDate(sub.start_date)} إلى {formatDate(sub.end_date)}
                    </span>
                  </p>
                  {!state && sub.status === "active" && (
                    <p className="flex flex-wrap justify-between gap-2">
                      <span className="text-secondary dark:text-slate-400">المتبقي</span>
                      <span className="font-bold text-ink dark:text-white">{daysText(days)}</span>
                    </p>
                  )}
                </div>

                {sub.notes && (
                  <p className="mt-3 line-clamp-2 text-sm text-secondary dark:text-slate-400">{sub.notes}</p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                  <a
                    href={`tel:${sub.phone}`}
                    dir="ltr"
                    className="font-bold text-primary hover:underline dark:text-accent"
                  >
                    {sub.phone}
                  </a>
                  <a
                    href={whatsappLink(
                      sub.phone,
                      `أهلاً ${sub.client_name}، ده كود اشتراكك في Pixo: ${sub.code} — تقدر تتابع اشتراكك وتطلب التجديد من صفحة اشتراكي على موقعنا.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#1da851] hover:underline"
                  >
                    واتساب
                  </a>
                  <button
                    type="button"
                    onClick={() => openSubscription(sub)}
                    className="mr-auto rounded-full border border-line px-4 py-1.5 text-sm font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:text-white"
                  >
                    التفاصيل والمدفوعات
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && editForm && paymentForm && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-night/60 p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`تفاصيل اشتراك ${selected.client_name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl dark:bg-night sm:rounded-3xl sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">
                  {selected.client_name}
                </h2>
                <p className="mt-1 text-sm text-secondary dark:text-slate-400">
                  كود الاشتراك{" "}
                  <span dir="ltr" className="font-bold">
                    {selected.code}
                  </span>{" "}
                  — {selected.plan_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="إغلاق"
                className="rounded-full border border-line px-3 py-1.5 text-sm font-bold text-secondary dark:border-white/15 dark:text-slate-300"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              <a
                href={`tel:${selected.phone}`}
                className="rounded-full border border-line px-4 py-2 text-sm font-bold text-ink dark:border-white/15 dark:text-white"
              >
                اتصال
              </a>
              <a
                href={renewalWhatsApp(selected)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white"
              >
                واتساب
              </a>
              {selected.renewal_requested_at && (
                <button
                  type="button"
                  disabled={clearingId === selected.id}
                  onClick={() => clearRenewalRequest(selected)}
                  className="rounded-full border border-line px-4 py-2 text-sm font-bold text-secondary transition hover:border-primary hover:text-primary disabled:opacity-60 dark:border-white/15 dark:text-slate-300"
                >
                  تم التعامل مع طلب التجديد
                </button>
              )}
            </div>

            <form onSubmit={submitEdit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>اسم العميل *</label>
                  <input
                    className={inputClass}
                    value={editForm.client_name}
                    onChange={(e) => setEditForm({ ...editForm, client_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>رقم الموبايل *</label>
                  <input
                    className={inputClass}
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    inputMode="tel"
                    dir="ltr"
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>الخطة *</label>
                  <input
                    className={inputClass}
                    value={editForm.plan_name}
                    onChange={(e) => setEditForm({ ...editForm, plan_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>السعر الشهري (ج.م) *</label>
                  <input
                    className={inputClass}
                    value={editForm.monthly_price}
                    onChange={(e) => setEditForm({ ...editForm, monthly_price: e.target.value })}
                    inputMode="numeric"
                    type="number"
                    min="0"
                    dir="ltr"
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>الحالة</label>
                  <select
                    className={inputClass}
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value as SubscriptionStatus })}
                  >
                    {STATUS_ORDER.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>تاريخ البداية *</label>
                  <input
                    className={inputClass}
                    value={editForm.start_date}
                    onChange={(e) => setEditForm({ ...editForm, start_date: e.target.value })}
                    type="date"
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>تاريخ النهاية *</label>
                  <input
                    className={inputClass}
                    value={editForm.end_date}
                    onChange={(e) => setEditForm({ ...editForm, end_date: e.target.value })}
                    type="date"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>ملاحظات</label>
                  <textarea
                    className={inputClass}
                    value={editForm.notes}
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={editBusy}
                  className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-deep disabled:opacity-60"
                >
                  {editBusy ? "جاري الحفظ" : "حفظ التعديلات"}
                </button>
                <button
                  type="button"
                  disabled={editBusy}
                  onClick={deleteSubscription}
                  className={`rounded-full px-6 py-2.5 text-sm font-bold text-white transition disabled:opacity-60 ${
                    confirmDelete ? "bg-rose-700" : "bg-rose-500 hover:bg-rose-600"
                  }`}
                >
                  {confirmDelete ? "متأكد؟ احذف الاشتراك ومدفوعاته" : "حذف الاشتراك"}
                </button>
                {confirmDelete && (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-full border border-line px-6 py-2.5 text-sm font-bold text-secondary dark:border-white/15 dark:text-slate-300"
                  >
                    لا، خليه
                  </button>
                )}
              </div>
            </form>

            <section aria-label="مدفوعات الاشتراك" className="mt-8 border-t border-line pt-6 dark:border-white/10">
              <h3 className="font-heading text-lg font-extrabold text-ink dark:text-white">المدفوعات</h3>

              {paymentsLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                </div>
              ) : paymentsError ? (
                <div className="mt-3 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                  <p>{paymentsError}</p>
                  <button
                    type="button"
                    onClick={() => loadPayments(selected)}
                    className="mt-2 rounded-full bg-rose-600 px-4 py-1.5 text-sm font-bold text-white"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : payments.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-dashed border-line p-5 text-center text-sm text-secondary dark:border-white/15 dark:text-slate-400">
                  لسه مفيش مدفوعات مسجلة على الاشتراك ده.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-line dark:divide-white/10">
                  {payments.map((payment) => (
                    <li key={payment.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                      <div>
                        <p className="font-extrabold text-ink dark:text-white">
                          {formatPrice(Number(payment.amount))}
                          <span className="mr-2 text-sm font-bold text-secondary dark:text-slate-400">
                            {METHOD_LABELS[payment.method as PaymentMethod] ?? payment.method}
                          </span>
                        </p>
                        <p className="mt-0.5 text-sm text-secondary dark:text-slate-400">
                          عن فترة {formatDate(payment.period_start)} إلى {formatDate(payment.period_end)} —
                          اتدفعت {formatDate(payment.paid_at)}
                        </p>
                        {payment.notes && (
                          <p className="mt-0.5 text-sm text-secondary dark:text-slate-400">{payment.notes}</p>
                        )}
                      </div>
                      <a
                        href={`/invoice/${payment.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-line px-4 py-2 text-sm font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:text-white"
                      >
                        الفاتورة
                      </a>
                    </li>
                  ))}
                </ul>
              )}

              <form
                onSubmit={submitPayment}
                className="mt-5 rounded-3xl border border-line bg-mist p-4 dark:border-white/10 dark:bg-white/5"
              >
                <h4 className="mb-3 font-heading font-extrabold text-ink dark:text-white">تسجيل دفعة جديدة</h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>المبلغ (ج.م) *</label>
                    <input
                      className={inputClass}
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                      inputMode="numeric"
                      type="number"
                      min="0"
                      dir="ltr"
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>طريقة الدفع *</label>
                    <select
                      className={inputClass}
                      value={paymentForm.method}
                      onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value as PaymentMethod })}
                    >
                      {(Object.keys(METHOD_LABELS) as PaymentMethod[]).map((method) => (
                        <option key={method} value={method}>
                          {METHOD_LABELS[method]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>بداية الفترة *</label>
                    <input
                      className={inputClass}
                      value={paymentForm.period_start}
                      onChange={(e) => setPaymentForm({ ...paymentForm, period_start: e.target.value })}
                      type="date"
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>نهاية الفترة *</label>
                    <input
                      className={inputClass}
                      value={paymentForm.period_end}
                      onChange={(e) => setPaymentForm({ ...paymentForm, period_end: e.target.value })}
                      type="date"
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>تاريخ الدفع *</label>
                    <input
                      className={inputClass}
                      value={paymentForm.paid_at}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paid_at: e.target.value })}
                      type="date"
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>ملاحظات</label>
                    <input
                      className={inputClass}
                      value={paymentForm.notes}
                      onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                    />
                  </div>
                </div>
                {paymentNotice && (
                  <p className="mt-3 rounded-2xl bg-primary-light p-3 text-sm font-semibold text-deep dark:bg-primary/10 dark:text-accent">
                    {paymentNotice}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={paymentBusy}
                  className="mt-4 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-deep disabled:opacity-60"
                >
                  {paymentBusy ? "جاري التسجيل" : "تسجيل الدفعة"}
                </button>
                <p className="mt-2 text-xs leading-relaxed text-secondary dark:text-slate-400">
                  تسجيل الدفعة مش بيغيّر تاريخ نهاية الاشتراك لوحده — عدّل تاريخ النهاية من فوق لو الدفعة دي
                  تجديد لفترة جديدة.
                </p>
              </form>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
