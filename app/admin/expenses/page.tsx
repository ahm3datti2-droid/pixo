"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/admin-client";
import { formatPrice } from "@/lib/utils";

interface Expense {
  id: string;
  title: string;
  category: string | null;
  amount: number | string;
  expense_date: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

const CATEGORY_SUGGESTIONS = [
  "تشغيل",
  "إعلانات",
  "أدوات واشتراكات",
  "رواتب وفريلانس",
  "ضرائب ورسوم",
  "أخرى",
] as const;

const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white";
const labelClass = "mb-1.5 block text-sm font-bold text-ink dark:text-white";
const cardClass =
  "rounded-3xl border border-line bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5";

function currentMonth(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
}

function todayCairo(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("ar-EG", { month: "long", year: "numeric" }).format(
    new Date(Date.UTC(y, m - 1, 1))
  );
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

interface FormState {
  title: string;
  category: string;
  amount: string;
  expense_date: string;
  notes: string;
}

const emptyForm = (): FormState => ({
  title: "",
  category: "",
  amount: "",
  expense_date: todayCairo(),
  notes: "",
});

export default function AdminExpensesPage() {
  const [month, setMonth] = useState(currentMonth());
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);
  const [truncated, setTruncated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tablesMissing, setTablesMissing] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async (targetMonth: string) => {
    setLoading(true);
    try {
      const res = await adminFetch(`/api/admin/expenses?month=${encodeURIComponent(targetMonth)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const payload = data as { error?: string; tables_missing?: boolean };
        setError(payload.error ?? "تعذر جلب المصروفات");
        setTablesMissing(payload.tables_missing === true);
        setExpenses([]);
        setTotal(0);
      } else {
        const payload = data as { expenses?: Expense[]; total?: number; truncated?: boolean };
        setError("");
        setTablesMissing(false);
        setExpenses(payload.expenses ?? []);
        setTotal(payload.total ?? 0);
        setTruncated(payload.truncated === true);
      }
    } catch {
      setError("تعذر الاتصال بالسيرفر — جرّب تاني");
      setTablesMissing(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load(month);
  }, [month, load]);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm());
    setFormError("");
    setNotice("");
    setFormOpen(true);
  }

  function openEditForm(expense: Expense) {
    setEditingId(expense.id);
    setForm({
      title: expense.title,
      category: expense.category ?? "",
      amount: String(expense.amount),
      expense_date: expense.expense_date.slice(0, 10),
      notes: expense.notes ?? "",
    });
    setFormError("");
    setNotice("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setFormError("");
  }

  async function submitForm() {
    setFormError("");
    setNotice("");
    if (!form.title.trim()) {
      setFormError("عنوان المصروف مطلوب");
      return;
    }
    const amount = Number(form.amount);
    if (!form.amount || !Number.isFinite(amount) || amount <= 0) {
      setFormError("مبلغ المصروف لازم يكون رقم أكبر من صفر");
      return;
    }
    if (!form.expense_date) {
      setFormError("تاريخ المصروف مطلوب");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category.trim(),
        amount,
        expense_date: form.expense_date,
        notes: form.notes.trim(),
      };
      const res = editingId
        ? await adminFetch(`/api/admin/expenses/${encodeURIComponent(editingId)}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await adminFetch("/api/admin/expenses", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError((data as { error?: string }).error ?? "تعذر حفظ المصروف");
      } else {
        setNotice(editingId ? "اتعدل المصروف بنجاح" : "اتسجل المصروف بنجاح");
        closeForm();
        // لو المصروف في شهر تاني غير المعروض، نروح لشهره عشان يبان
        const expenseMonth = form.expense_date.slice(0, 7);
        if (expenseMonth !== month) {
          setMonth(expenseMonth);
        } else {
          await load(month);
        }
      }
    } catch {
      setFormError("تعذر الاتصال بالسيرفر — جرّب تاني");
    }
    setSaving(false);
  }

  async function deleteExpense(id: string) {
    setDeletingId(id);
    setError("");
    try {
      const res = await adminFetch(`/api/admin/expenses/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((data as { error?: string }).error ?? "تعذر حذف المصروف");
      } else {
        setNotice("اتحذف المصروف");
        setConfirmDeleteId(null);
        await load(month);
      }
    } catch {
      setError("تعذر الاتصال بالسيرفر — جرّب تاني");
    }
    setDeletingId(null);
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">المصروفات</h1>
          <p className="mt-2 text-secondary dark:text-slate-400">
            سجّل مصروفات التشغيل هنا عشان صافي الربح في صفحة التحليلات يطلع حقيقي.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/analytics"
            className="rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-primary-light hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
          >
            صفحة التحليلات
          </Link>
          {!tablesMissing && (
            <button
              type="button"
              onClick={openAddForm}
              className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-white transition hover:brightness-95"
            >
              إضافة مصروف
            </button>
          )}
        </div>
      </div>

      {notice && (
        <p className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
          {notice}
        </p>
      )}

      {tablesMissing ? (
        <p className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center text-sm font-semibold leading-relaxed text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          {error || "جدول المصروفات لسه مش جاهز في قاعدة البيانات — طبّق هجرة المرحلة الرابعة الأول وبعدين ارجع للصفحة دي"}
        </p>
      ) : (
        <>
          <section className={`${cardClass} mt-6`}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <label htmlFor="expenses-month" className={labelClass}>
                  الشهر المعروض
                </label>
                <input
                  id="expenses-month"
                  type="month"
                  value={month}
                  onChange={(e) => {
                    if (e.target.value) setMonth(e.target.value);
                  }}
                  className={`${inputClass} w-auto`}
                />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-secondary dark:text-slate-400">
                  إجمالي مصروفات {monthLabel(month)}
                </p>
                <p className="font-heading text-3xl font-extrabold text-ink dark:text-white">
                  {formatPrice(total)}
                </p>
                <p className="mt-1 text-xs font-semibold text-secondary dark:text-slate-400">
                  {expenses.length.toLocaleString("ar-EG")} مصروف مسجل في الشهر ده
                </p>
              </div>
            </div>
            {truncated && (
              <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                المعروض أول 1000 مصروف في الشهر، والإجمالي محسوب من المعروض بس.
              </p>
            )}
          </section>

          {formOpen && (
            <section className={`${cardClass} mt-6`}>
              <h2 className="font-heading text-lg font-extrabold text-ink dark:text-white">
                {editingId ? "تعديل مصروف" : "إضافة مصروف جديد"}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label htmlFor="expense-title" className={labelClass}>
                    العنوان
                  </label>
                  <input
                    id="expense-title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="مثال: إعلان فيسبوك"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="expense-amount" className={labelClass}>
                    المبلغ بالجنيه
                  </label>
                  <input
                    id="expense-amount"
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    placeholder="0"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="expense-date" className={labelClass}>
                    التاريخ
                  </label>
                  <input
                    id="expense-date"
                    type="date"
                    value={form.expense_date}
                    onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="expense-category" className={labelClass}>
                    التصنيف
                  </label>
                  <input
                    id="expense-category"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="اختار أو اكتب تصنيف جديد"
                    list="expense-category-suggestions"
                    className={inputClass}
                  />
                  <datalist id="expense-category-suggestions">
                    {CATEGORY_SUGGESTIONS.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="expense-notes" className={labelClass}>
                    ملاحظات (اختياري)
                  </label>
                  <input
                    id="expense-notes"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="أي تفاصيل تساعدك تفتكر المصروف ده"
                    className={inputClass}
                  />
                </div>
              </div>
              {formError && (
                <p className="mt-3 text-sm font-semibold text-rose-600 dark:text-rose-300">{formError}</p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={submitForm}
                  disabled={saving}
                  className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-95 disabled:opacity-50"
                >
                  {saving ? "جاري الحفظ" : editingId ? "حفظ التعديل" : "تسجيل المصروف"}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-full border border-line bg-white px-6 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-primary-light hover:text-primary disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
                >
                  إلغاء
                </button>
              </div>
            </section>
          )}

          <section className="mt-6">
            {loading ? (
              <p className={`${cardClass} text-center text-sm font-semibold text-secondary dark:text-slate-400`}>
                جاري تحميل المصروفات
              </p>
            ) : error ? (
              <p className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </p>
            ) : expenses.length === 0 ? (
              <p className={`${cardClass} text-center text-sm font-semibold leading-relaxed text-secondary dark:text-slate-400`}>
                مفيش مصروفات مسجلة في {monthLabel(month)}. اضغط «إضافة مصروف» وسجّل أول مصروف
                عشان يظهر هنا ويتحسب في صافي الربح.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-3xl border border-line bg-white shadow-sm dark:border-white/10 dark:bg-white/5">
                <table className="w-full min-w-[720px] text-right text-sm">
                  <thead>
                    <tr className="border-b border-line bg-mist dark:border-white/10 dark:bg-white/5">
                      <th className="px-4 py-3 font-extrabold text-ink dark:text-white">المصروف</th>
                      <th className="px-4 py-3 font-extrabold text-ink dark:text-white">التصنيف</th>
                      <th className="px-4 py-3 font-extrabold text-ink dark:text-white">التاريخ</th>
                      <th className="px-4 py-3 font-extrabold text-ink dark:text-white">المبلغ</th>
                      <th className="px-4 py-3 font-extrabold text-ink dark:text-white">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((expense) => (
                      <tr
                        key={expense.id}
                        className="border-b border-line align-top last:border-0 dark:border-white/10"
                      >
                        <td className="px-4 py-4">
                          <p className="font-heading font-extrabold text-ink dark:text-white">
                            {expense.title}
                          </p>
                          {expense.notes && (
                            <p className="mt-0.5 text-xs leading-relaxed text-secondary dark:text-slate-400">
                              {expense.notes}
                            </p>
                          )}
                          {expense.created_by && (
                            <p className="mt-0.5 text-xs text-secondary dark:text-slate-400" dir="ltr">
                              {expense.created_by}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4 font-bold text-ink dark:text-white">
                          {expense.category?.trim() || "أخرى"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 font-bold text-ink dark:text-white">
                          {dateLabel(expense.expense_date)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 font-bold text-ink dark:text-white">
                          {formatPrice(Number(expense.amount) || 0)}
                        </td>
                        <td className="px-4 py-4">
                          {confirmDeleteId === expense.id ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-rose-600 dark:text-rose-300">
                                متأكد من الحذف؟
                              </span>
                              <button
                                type="button"
                                onClick={() => deleteExpense(expense.id)}
                                disabled={deletingId === expense.id}
                                className="rounded-full bg-rose-600 px-4 py-1.5 text-xs font-bold text-white transition hover:brightness-95 disabled:opacity-50"
                              >
                                {deletingId === expense.id ? "جاري الحذف" : "أيوه، احذف"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={deletingId === expense.id}
                                className="rounded-full border border-line bg-white px-4 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-primary-light hover:text-primary disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
                              >
                                تراجع
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => openEditForm(expense)}
                                className="rounded-full border border-line bg-white px-4 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-primary-light hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-slate-300"
                              >
                                تعديل
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(expense.id)}
                                className="rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/30 dark:bg-white/5 dark:text-rose-300 dark:hover:bg-rose-500/10"
                              >
                                حذف
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-line bg-mist dark:border-white/10 dark:bg-white/5">
                      <td className="px-4 py-3 font-extrabold text-ink dark:text-white" colSpan={3}>
                        إجمالي {monthLabel(month)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-extrabold text-ink dark:text-white">
                        {formatPrice(total)}
                      </td>
                      <td className="px-4 py-3" />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
