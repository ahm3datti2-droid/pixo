"use client";

import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { formatPrice, whatsappLink } from "@/lib/utils";

type LeadStatus =
  | "new"
  | "contacted"
  | "interested"
  | "quote_sent"
  | "awaiting_payment"
  | "won"
  | "in_progress"
  | "delivered"
  | "not_agreed";

// حالات قديمة قبل تحديث مراحل CRM — بتتطبع للحالات الجديدة عند التحميل
// عشان الصفوف اللي لسه ما اترحلتش في قاعدة البيانات تظهر في عمودها الصح.
const LEGACY_STATUS_MAP: Record<string, LeadStatus> = {
  negotiating: "interested",
  not_interested: "not_agreed",
};

function normalizeLead(lead: Lead): Lead {
  const mapped = LEGACY_STATUS_MAP[lead.status as string];
  return mapped ? { ...lead, status: mapped } : lead;
}

interface Lead {
  id: string;
  name: string;
  phone: string;
  business_type: string | null;
  governorate: string | null;
  city: string | null;
  service: string | null;
  budget: number | string | null;
  source: string | null;
  notes: string | null;
  status: LeadStatus;
  next_followup: string | null;
  created_at: string;
  updated_at: string | null;
}

const STATUS_ORDER: LeadStatus[] = [
  "new",
  "contacted",
  "interested",
  "quote_sent",
  "awaiting_payment",
  "won",
  "in_progress",
  "delivered",
  "not_agreed",
];

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "عميل جديد",
  contacted: "تم التواصل",
  interested: "مهتم",
  quote_sent: "تم إرسال عرض سعر",
  awaiting_payment: "في انتظار الدفع",
  won: "تم التعاقد",
  in_progress: "قيد التنفيذ",
  delivered: "تم التسليم",
  not_agreed: "لم يتم الاتفاق",
};

const STATUS_STYLES: Record<LeadStatus, string> = {
  new: "bg-primary-light text-deep dark:bg-primary/15 dark:text-accent",
  contacted: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  interested: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  quote_sent: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  awaiting_payment: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  won: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  in_progress: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
  delivered: "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300",
  not_agreed: "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300",
};

interface LeadForm {
  name: string;
  phone: string;
  business_type: string;
  governorate: string;
  city: string;
  service: string;
  budget: string;
  source: string;
  notes: string;
  status: LeadStatus;
  next_followup: string;
}

const EMPTY_FORM: LeadForm = {
  name: "",
  phone: "",
  business_type: "",
  governorate: "",
  city: "",
  service: "",
  budget: "",
  source: "website",
  notes: "",
  status: "new",
  next_followup: "",
};

function formFromLead(lead: Lead): LeadForm {
  return {
    name: lead.name ?? "",
    phone: lead.phone ?? "",
    business_type: lead.business_type ?? "",
    governorate: lead.governorate ?? "",
    city: lead.city ?? "",
    service: lead.service ?? "",
    budget: lead.budget === null || lead.budget === undefined ? "" : String(lead.budget),
    source: lead.source ?? "website",
    notes: lead.notes ?? "",
    status: lead.status,
    next_followup: lead.next_followup ?? "",
  };
}

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function followupState(date: string | null): "overdue" | "today" | "upcoming" | null {
  if (!date) return null;
  const today = todayKey();
  if (date < today) return "overdue";
  if (date === today) return "today";
  return "upcoming";
}

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white";
const labelClass = "mb-1.5 block text-sm font-bold text-ink dark:text-white";

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [dragOverStatus, setDragOverStatus] = useState<LeadStatus | null>(null);
  const [movingId, setMovingId] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<LeadForm>(EMPTY_FORM);
  const [addBusy, setAddBusy] = useState(false);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [editForm, setEditForm] = useState<LeadForm>(EMPTY_FORM);
  const [editBusy, setEditBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await adminFetch("/api/admin/leads");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((data as { error?: string }).error ?? "تعذر جلب العملاء المحتملين");
        setLeads([]);
      } else {
        setError("");
        setLeads((((data as { leads?: Lead[] }).leads ?? []) as Lead[]).map(normalizeLead));
      }
    } catch {
      setError("تعذر الاتصال بالسيرفر — جرّب تاني");
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return leads;
    const digits = q.replace(/\D/g, "");
    return leads.filter((lead) => {
      if (lead.name.toLowerCase().includes(q)) return true;
      if (digits && lead.phone.replace(/\D/g, "").includes(digits)) return true;
      return false;
    });
  }, [leads, search]);

  async function moveLead(lead: Lead, status: LeadStatus) {
    if (lead.status === status || movingId) return;
    const previous = leads;
    setNotice("");
    setMovingId(lead.id);
    setLeads((current) => current.map((l) => (l.id === lead.id ? { ...l, status } : l)));
    try {
      const res = await adminFetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر نقل العميل");
      const updated = (data as { lead?: Lead }).lead;
      if (updated) setLeads((current) => current.map((l) => (l.id === lead.id ? normalizeLead(updated) : l)));
    } catch (err) {
      setLeads(previous);
      setNotice(err instanceof Error ? err.message : "تعذر نقل العميل — رجعنا الحالة زي ما كانت");
    }
    setMovingId("");
  }

  async function submitAdd(event: React.FormEvent) {
    event.preventDefault();
    if (!addForm.name.trim() || !addForm.phone.trim()) {
      setNotice("الاسم ورقم الهاتف مطلوبين");
      return;
    }
    setAddBusy(true);
    setNotice("");
    try {
      const res = await adminFetch("/api/admin/leads", {
        method: "POST",
        body: JSON.stringify({
          name: addForm.name.trim(),
          phone: addForm.phone.trim(),
          business_type: addForm.business_type.trim() || null,
          governorate: addForm.governorate.trim() || null,
          city: addForm.city.trim() || null,
          service: addForm.service.trim() || null,
          budget: addForm.budget === "" ? null : Number(addForm.budget),
          source: addForm.source.trim() || "website",
          notes: addForm.notes.trim() || null,
          status: addForm.status,
          next_followup: addForm.next_followup || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر إضافة العميل");
      const lead = (data as { lead?: Lead }).lead;
      if (lead) setLeads((current) => [normalizeLead(lead), ...current]);
      setAddForm(EMPTY_FORM);
      setShowAdd(false);
      setNotice("تمت إضافة العميل المحتمل");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "تعذر إضافة العميل");
    }
    setAddBusy(false);
  }

  function openLead(lead: Lead) {
    setSelected(lead);
    setEditForm(formFromLead(lead));
    setConfirmDelete(false);
    setNotice("");
  }

  async function submitEdit(event: React.FormEvent) {
    event.preventDefault();
    if (!selected) return;
    if (!editForm.name.trim() || !editForm.phone.trim()) {
      setNotice("الاسم ورقم الهاتف مطلوبين");
      return;
    }
    setEditBusy(true);
    setNotice("");
    try {
      const res = await adminFetch(`/api/admin/leads/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editForm.name.trim(),
          phone: editForm.phone.trim(),
          business_type: editForm.business_type.trim() || null,
          governorate: editForm.governorate.trim() || null,
          city: editForm.city.trim() || null,
          service: editForm.service.trim() || null,
          budget: editForm.budget === "" ? null : Number(editForm.budget),
          source: editForm.source.trim() || "website",
          notes: editForm.notes.trim() || null,
          status: editForm.status,
          next_followup: editForm.next_followup || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر حفظ التعديلات");
      const updated = (data as { lead?: Lead }).lead;
      if (updated) {
        const normalized = normalizeLead(updated);
        setLeads((current) => current.map((l) => (l.id === normalized.id ? normalized : l)));
        setSelected(normalized);
        setEditForm(formFromLead(normalized));
      }
      setNotice("تم حفظ التعديلات");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "تعذر حفظ التعديلات");
    }
    setEditBusy(false);
  }

  async function deleteLead() {
    if (!selected) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setEditBusy(true);
    setNotice("");
    try {
      const res = await adminFetch(`/api/admin/leads/${selected.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر حذف العميل");
      setLeads((current) => current.filter((l) => l.id !== selected.id));
      setSelected(null);
      setConfirmDelete(false);
      setNotice("تم حذف العميل المحتمل");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "تعذر حذف العميل");
    }
    setEditBusy(false);
  }

  function exportCsv() {
    const headers = [
      "الاسم",
      "الهاتف",
      "نوع النشاط",
      "المحافظة",
      "المدينة",
      "الخدمة",
      "الميزانية",
      "المصدر",
      "الحالة",
      "المتابعة القادمة",
      "ملاحظات",
      "تاريخ الإنشاء",
    ];
    const rows = filtered.map((lead) =>
      [
        lead.name,
        lead.phone,
        lead.business_type,
        lead.governorate,
        lead.city,
        lead.service,
        lead.budget,
        lead.source,
        STATUS_LABELS[lead.status] ?? lead.status,
        lead.next_followup,
        lead.notes,
        lead.created_at ? new Date(lead.created_at).toLocaleString("ar-EG") : "",
      ]
        .map(csvCell)
        .join(",")
    );
    const csv = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pixo-leads-${todayKey()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function renderFormFields(
    form: LeadForm,
    setForm: React.Dispatch<React.SetStateAction<LeadForm>>,
    includeStatus: boolean
  ) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor={`lead-name-${includeStatus ? "edit" : "add"}`}>الاسم *</label>
          <input
            id={`lead-name-${includeStatus ? "edit" : "add"}`}
            className={inputClass}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`lead-phone-${includeStatus ? "edit" : "add"}`}>الهاتف *</label>
          <input
            id={`lead-phone-${includeStatus ? "edit" : "add"}`}
            className={inputClass}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            inputMode="tel"
            dir="ltr"
            required
          />
        </div>
        <div>
          <label className={labelClass}>نوع النشاط</label>
          <input
            className={inputClass}
            value={form.business_type}
            onChange={(e) => setForm({ ...form, business_type: e.target.value })}
            placeholder="مطعم، صيدلية، محل ملابس"
          />
        </div>
        <div>
          <label className={labelClass}>الخدمة المطلوبة</label>
          <input
            className={inputClass}
            value={form.service}
            onChange={(e) => setForm({ ...form, service: e.target.value })}
            placeholder="متجر إلكتروني، منيو QR"
          />
        </div>
        <div>
          <label className={labelClass}>المحافظة</label>
          <input
            className={inputClass}
            value={form.governorate}
            onChange={(e) => setForm({ ...form, governorate: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>المدينة</label>
          <input
            className={inputClass}
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>الميزانية (ج.م)</label>
          <input
            className={inputClass}
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
            inputMode="numeric"
            type="number"
            min="0"
            dir="ltr"
          />
        </div>
        <div>
          <label className={labelClass}>المصدر</label>
          <input
            className={inputClass}
            value={form.source}
            onChange={(e) => setForm({ ...form, source: e.target.value })}
            placeholder="website، facebook، whatsapp"
          />
        </div>
        {includeStatus && (
          <div>
            <label className={labelClass}>الحالة</label>
            <select
              className={inputClass}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}
            >
              {STATUS_ORDER.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className={labelClass}>المتابعة القادمة</label>
          <input
            className={inputClass}
            value={form.next_followup}
            onChange={(e) => setForm({ ...form, next_followup: e.target.value })}
            type="date"
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>ملاحظات</label>
          <textarea
            className={inputClass}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={3}
          />
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const overdueCount = leads.filter(
    (lead) => followupState(lead.next_followup) === "overdue" && lead.status !== "won" && lead.status !== "delivered" && lead.status !== "not_agreed"
  ).length;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink dark:text-white">
            العملاء المحتملون ({leads.length})
          </h1>
          <p className="mt-2 text-secondary dark:text-slate-400">
            تابع كل عميل من أول تواصل لحد التعاقد — اسحب الكارت لعمود تاني أو غيّر الحالة من القائمة.
            {overdueCount > 0 ? ` فيه ${overdueCount} متابعة فات معادها.` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-deep"
          >
            + عميل جديد
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-bold text-ink transition hover:border-primary hover:text-primary disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-white"
          >
            تصدير Excel
          </button>
        </div>
      </div>

      <div className="mt-5">
        <input
          className={inputClass + " max-w-md"}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث بالاسم أو رقم الهاتف"
          aria-label="بحث في العملاء المحتملين"
        />
      </div>

      {error && (
        <div className="mt-4 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          <p>{error}</p>
          <button type="button" onClick={load} className="mt-2 rounded-full bg-rose-600 px-4 py-1.5 text-sm font-bold text-white">
            إعادة المحاولة
          </button>
        </div>
      )}
      {notice && !error && (
        <p className="mt-4 rounded-2xl bg-primary-light p-4 text-sm font-semibold text-deep dark:bg-primary/10 dark:text-accent">
          {notice}
        </p>
      )}

      {showAdd && (
        <form
          onSubmit={submitAdd}
          className="mt-6 rounded-3xl border border-line bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5"
        >
          <h2 className="mb-4 font-heading text-lg font-extrabold text-ink dark:text-white">إضافة عميل محتمل</h2>
          {renderFormFields(addForm, setAddForm, false)}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={addBusy}
              className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-deep disabled:opacity-60"
            >
              {addBusy ? "جاري الحفظ" : "حفظ العميل"}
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

      {!error && leads.length === 0 && (
        <p className="mt-6 rounded-3xl border border-dashed border-line p-10 text-center text-secondary dark:border-white/15 dark:text-slate-400">
          مفيش عملاء محتملين لسه — ضيف أول عميل من زرار «عميل جديد».
        </p>
      )}
      {!error && leads.length > 0 && filtered.length === 0 && (
        <p className="mt-6 rounded-3xl border border-dashed border-line p-10 text-center text-secondary dark:border-white/15 dark:text-slate-400">
          مفيش نتائج مطابقة لبحثك.
        </p>
      )}

      {filtered.length > 0 && (
        <div className="mt-6 flex gap-4 overflow-x-auto pb-4">
          {STATUS_ORDER.map((status) => {
            const columnLeads = filtered.filter((lead) => lead.status === status);
            return (
              <section
                key={status}
                aria-label={STATUS_LABELS[status]}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStatus(status);
                }}
                onDragLeave={() => setDragOverStatus((current) => (current === status ? null : current))}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStatus(null);
                  const id = e.dataTransfer.getData("text/plain");
                  const lead = leads.find((l) => l.id === id);
                  if (lead) moveLead(lead, status);
                }}
                className={`flex w-72 shrink-0 flex-col rounded-3xl border p-3 transition ${
                  dragOverStatus === status
                    ? "border-primary bg-primary-light/60 dark:bg-primary/15"
                    : "border-line bg-mist dark:border-white/10 dark:bg-white/5"
                }`}
              >
                <header className="mb-3 flex items-center justify-between gap-2 px-1">
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${STATUS_STYLES[status]}`}>
                    {STATUS_LABELS[status]}
                  </span>
                  <span className="text-sm font-bold text-secondary dark:text-slate-400">{columnLeads.length}</span>
                </header>
                <div className="flex flex-col gap-3">
                  {columnLeads.map((lead) => {
                    const state = followupState(lead.next_followup);
                    const budget = lead.budget === null || lead.budget === undefined ? null : Number(lead.budget);
                    return (
                      <article
                        key={lead.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", lead.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onClick={(e) => {
                          if ((e.target as HTMLElement).closest("a,select,button")) return;
                          openLead(lead);
                        }}
                        className="cursor-pointer rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:border-primary/50 dark:border-white/10 dark:bg-night"
                      >
                        <h3 className="font-heading font-extrabold text-ink dark:text-white">{lead.name}</h3>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                          <a href={`tel:${lead.phone}`} dir="ltr" className="font-bold text-primary hover:underline dark:text-accent">
                            {lead.phone}
                          </a>
                          <a
                            href={whatsappLink(lead.phone, `أهلاً ${lead.name}، أنا من Pixo وبنتابع معاك بخصوص طلبك.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-[#1da851] hover:underline"
                          >
                            واتساب
                          </a>
                        </div>
                        {(lead.business_type || lead.service) && (
                          <p className="mt-2 text-sm text-secondary dark:text-slate-400">
                            {[lead.business_type, lead.service].filter(Boolean).join(" — ")}
                          </p>
                        )}
                        {(lead.governorate || lead.city) && (
                          <p className="mt-1 text-sm text-secondary dark:text-slate-400">
                            {[lead.governorate, lead.city].filter(Boolean).join(" — ")}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-secondary dark:text-slate-400">
                          {budget !== null && Number.isFinite(budget) && (
                            <span className="font-bold text-ink dark:text-white">{formatPrice(budget)}</span>
                          )}
                          {lead.source && <span>المصدر: {lead.source}</span>}
                        </div>
                        {lead.next_followup && (
                          <p
                            className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-bold ${
                              state === "overdue"
                                ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                                : state === "today"
                                  ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                                  : "bg-mist text-secondary dark:bg-white/10 dark:text-slate-300"
                            }`}
                          >
                            {state === "overdue" ? "متابعة فاتت: " : state === "today" ? "متابعة النهاردة: " : "المتابعة: "}
                            {lead.next_followup}
                          </p>
                        )}
                        <select
                          aria-label={`نقل ${lead.name} لحالة تانية`}
                          value={lead.status}
                          disabled={movingId === lead.id}
                          onChange={(e) => moveLead(lead, e.target.value as LeadStatus)}
                          className="mt-3 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
                        >
                          {STATUS_ORDER.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                      </article>
                    );
                  })}
                  {columnLeads.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-line p-4 text-center text-xs text-secondary dark:border-white/15 dark:text-slate-500">
                      مفيش عملاء هنا
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-night/60 p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`تفاصيل ${selected.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl dark:bg-night sm:rounded-3xl sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">{selected.name}</h2>
                <p className="mt-1 text-sm text-secondary dark:text-slate-400">
                  اتضاف {selected.created_at ? new Date(selected.created_at).toLocaleString("ar-EG") : ""}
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
                href={whatsappLink(selected.phone, `أهلاً ${selected.name}، أنا من Pixo وبنتابع معاك بخصوص طلبك.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white"
              >
                واتساب
              </a>
            </div>
            <form onSubmit={submitEdit}>
              {renderFormFields(editForm, setEditForm, true)}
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
                  onClick={deleteLead}
                  className={`rounded-full px-6 py-2.5 text-sm font-bold text-white transition disabled:opacity-60 ${
                    confirmDelete ? "bg-rose-700" : "bg-rose-500 hover:bg-rose-600"
                  }`}
                >
                  {confirmDelete ? "متأكد؟ احذف" : "حذف العميل"}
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
          </div>
        </div>
      )}
    </div>
  );
}
