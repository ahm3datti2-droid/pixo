"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-client";

interface ActivityRow {
  id: string;
  admin_email: string;
  action: string;
  entity: string;
  entity_id: string | null;
  details: Record<string, unknown> | string | null;
  created_at: string;
}

const ENTITY_LABELS: Record<string, string> = {
  product: "منتج",
  order: "طلب",
  lead: "عميل محتمل",
  subscription: "اشتراك",
  affiliate: "مسوق",
  commission: "عمولة",
  withdrawal: "طلب سحب",
  expense: "مصروف",
  settings: "إعدادات",
  user: "مستخدم",
};

const ACTION_LABELS: Record<string, string> = {
  create: "إنشاء",
  update: "تعديل",
  delete: "حذف",
  payment: "تسجيل دفعة",
};

const FILTERS: Array<{ key: string; label: string }> = [
  { key: "", label: "الكل" },
  { key: "product", label: "منتج" },
  { key: "order", label: "طلب" },
  { key: "lead", label: "عميل محتمل" },
  { key: "subscription", label: "اشتراك" },
  { key: "affiliate", label: "مسوق" },
  { key: "expense", label: "مصروف" },
  { key: "settings", label: "إعدادات" },
  { key: "user", label: "مستخدم" },
];

const DETAIL_LABELS: Record<string, string> = {
  name: "الاسم",
  status: "الحالة",
  old_price: "السعر قبل",
  new_price: "السعر بعد",
  email: "الإيميل",
  role: "الصلاحية",
  old_role: "الصلاحية قبل",
  new_role: "الصلاحية بعد",
  amount: "المبلغ",
  method: "طريقة الدفع",
  client_name: "العميل",
  plan_name: "الخطة",
  code: "الكود",
  commission_percent: "نسبة العمولة",
  fields: "الحقول المعدلة",
  duplicated_from: "منسوخ من منتج",
  payment_id: "رقم الدفعة",
  admin_notes_updated: "تعديل ملحوظات الأدمن",
};

function detailsSummary(details: ActivityRow["details"]): string {
  if (details == null) return "—";
  if (typeof details === "string") {
    try {
      const parsed = JSON.parse(details) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return detailsSummary(parsed as Record<string, unknown>);
      }
    } catch {
      // نص عادي مش JSON — اعرضه زي ما هو
    }
    return details || "—";
  }
  const parts = Object.entries(details).map(([key, value]) => {
    const label = DETAIL_LABELS[key] ?? key;
    if (value === true) return label;
    const text = Array.isArray(value) ? value.join("، ") : String(value);
    return `${label}: ${text}`;
  });
  return parts.length > 0 ? parts.join(" • ") : "—";
}

export default function AdminActivityPage() {
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (entity: string) => {
    setLoading(true);
    setError("");
    const path = entity ? `/api/admin/activity?entity=${encodeURIComponent(entity)}` : "/api/admin/activity";
    const res = await adminFetch(path);
    if (res.ok) {
      const data = await res.json();
      setRows((data.activity ?? []) as ActivityRow[]);
    } else {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "تعذر جلب سجل النشاط");
      setRows([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load(filter);
  }, [filter, load]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-ink dark:text-white">سجل النشاط</h1>
      <p className="mt-1 text-sm text-secondary dark:text-slate-400">
        آخر الحركات في لوحة التحكم: مين عمل إيه وإمتى. بيظهر أحدث 200 حركة.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key || "all"}
            type="button"
            onClick={() => setFilter(f.key)}
            className={
              filter === f.key
                ? "rounded-full bg-primary px-4 py-2 text-sm font-bold text-white shadow-lg shadow-primary/30"
                : "rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
            }
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-600 dark:bg-rose-500/10">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : !error && rows.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-slate-100 bg-white p-10 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
          <p className="font-bold text-ink dark:text-white">مفيش حركات مسجلة لسه</p>
          <p className="mt-1 text-sm text-secondary dark:text-slate-400">
            {filter
              ? "مفيش حركات من النوع ده في السجل. جرّب تصفية تانية أو «الكل»."
              : "أي تعديل في لوحة التحكم هيتسجل هنا أول ما يحصل."}
          </p>
        </div>
      ) : rows.length > 0 ? (
        <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-100 bg-white shadow-sm dark:border-white/10 dark:bg-white/5">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-right dark:border-white/10">
                <th className="px-5 py-4 font-extrabold text-ink dark:text-white">الوقت</th>
                <th className="px-5 py-4 font-extrabold text-ink dark:text-white">الأدمن</th>
                <th className="px-5 py-4 font-extrabold text-ink dark:text-white">الحركة</th>
                <th className="px-5 py-4 font-extrabold text-ink dark:text-white">النوع</th>
                <th className="px-5 py-4 font-extrabold text-ink dark:text-white">التفاصيل</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-50 last:border-0 dark:border-white/5">
                  <td className="whitespace-nowrap px-5 py-3.5 text-secondary dark:text-slate-400">
                    {new Date(row.created_at).toLocaleString("ar-EG")}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-ink dark:text-white" dir="ltr">
                    {row.admin_email}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-bold text-ink dark:text-white">
                    {ACTION_LABELS[row.action] ?? row.action}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-secondary dark:text-slate-300">
                    {ENTITY_LABELS[row.entity] ?? row.entity}
                  </td>
                  <td className="px-5 py-3.5 text-secondary dark:text-slate-300">
                    {detailsSummary(row.details)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
