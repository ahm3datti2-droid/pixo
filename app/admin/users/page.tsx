"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-client";

type AdminRole = "owner" | "editor" | "viewer";

interface AdminUser {
  id: string;
  email: string;
  role: AdminRole;
  created_at: string;
}

const ROLE_LABELS: Record<AdminRole, string> = {
  owner: "مالك",
  editor: "محرر",
  viewer: "مشاهدة فقط",
};

const ROLE_HINTS: Record<AdminRole, string> = {
  owner: "كل الصلاحيات، بما فيها إدارة مستخدمي الأدمن",
  editor: "يعدّل المنتجات والطلبات والمحتوى، من غير إدارة المستخدمين",
  viewer: "يشوف اللوحة بس، ومش بيقدر يعدّل أي حاجة",
};

const inputCls =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [envOwners, setEnvOwners] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<AdminRole>("editor");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch("/api/admin/users");
    if (res.ok) {
      const data = await res.json();
      setUsers((data.users ?? []) as AdminUser[]);
      setEnvOwners((data.envOwners ?? []) as string[]);
      setForbidden(false);
    } else if (res.status === 403) {
      setForbidden(true);
    } else {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "تعذر جلب مستخدمي الأدمن");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function addUser() {
    setAdding(true);
    setError("");
    setSaved("");
    const res = await adminFetch("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({ email: newEmail.trim(), role: newRole }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "تعذر إضافة المستخدم");
    } else {
      setSaved("تم حفظ المستخدم بنجاح ✓");
      setNewEmail("");
      await load();
    }
    setAdding(false);
  }

  async function changeRole(user: AdminUser, role: AdminRole) {
    setBusyId(user.id);
    setError("");
    setSaved("");
    const res = await adminFetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "تعذر تحديث صلاحية المستخدم");
    } else {
      setSaved("تم تحديث الصلاحية بنجاح ✓");
    }
    await load();
    setBusyId("");
  }

  async function removeUser(user: AdminUser) {
    setBusyId(user.id);
    setError("");
    setSaved("");
    const res = await adminFetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "تعذر حذف المستخدم");
    } else {
      setSaved("تم حذف المستخدم من الأدمن ✓");
    }
    setConfirmDeleteId("");
    await load();
    setBusyId("");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (forbidden) {
    return (
      <div>
        <h1 className="text-2xl font-extrabold text-ink dark:text-white">مستخدمو الأدمن</h1>
        <div className="mt-6 rounded-3xl border border-slate-100 bg-white p-10 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
          <p className="font-bold text-ink dark:text-white">الصفحة دي لمالك الحساب بس</p>
          <p className="mt-1 text-sm text-secondary dark:text-slate-400">
            صلاحيتك الحالية مش بتسمح بإدارة مستخدمي الأدمن.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-ink dark:text-white">مستخدمو الأدمن</h1>
      <p className="mt-1 text-sm text-secondary dark:text-slate-400">
        مين يقدر يدخل لوحة التحكم وبأي صلاحية: مالك، محرر، أو مشاهدة فقط.
      </p>

      {error && (
        <p className="mt-4 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-600 dark:bg-rose-500/10">
          {error}
        </p>
      )}
      {saved && (
        <p className="mt-4 rounded-2xl bg-emerald-50 p-3 text-sm font-bold text-emerald-600 dark:bg-emerald-500/10">
          {saved}
        </p>
      )}

      <div className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
        <h2 className="font-extrabold text-ink dark:text-white">إضافة مستخدم</h2>
        <p className="mt-1 text-sm text-secondary dark:text-slate-400">
          المستخدم لازم يكون عنده حساب Supabase Auth بنفس الإيميل عشان يقدر يسجّل الدخول —
          الإضافة هنا بتدي الصلاحية بس، ومش بتنشئ حساب الدخول.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_220px_auto] sm:items-end">
          <div>
            <label htmlFor="new-admin-email" className="mb-1.5 block text-sm font-bold text-ink dark:text-white">
              الإيميل
            </label>
            <input
              id="new-admin-email"
              type="email"
              dir="ltr"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="name@example.com"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="new-admin-role" className="mb-1.5 block text-sm font-bold text-ink dark:text-white">
              الصلاحية
            </label>
            <select
              id="new-admin-role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as AdminRole)}
              className={inputCls}
            >
              {(Object.keys(ROLE_LABELS) as AdminRole[]).map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={addUser}
            disabled={adding || !newEmail.trim()}
            className="rounded-full bg-primary px-8 py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
          >
            {adding ? "بيتحفظ" : "إضافة"}
          </button>
        </div>
        <p className="mt-3 text-xs text-secondary dark:text-slate-400">{ROLE_HINTS[newRole]}</p>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
        <h2 className="font-extrabold text-ink dark:text-white">مالكو إعدادات السيرفر</h2>
        <p className="mt-1 text-sm text-secondary dark:text-slate-400">
          دول مالكين من إعدادات السيرفر (ADMIN_EMAILS) وصلاحيتهم ثابتة — مش بتتعدل ولا بتتحذف من هنا.
        </p>
        {envOwners.length === 0 ? (
          <p className="mt-4 text-sm text-secondary dark:text-slate-400">
            مفيش مالكين في إعدادات السيرفر حالياً.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {envOwners.map((email) => (
              <li
                key={email}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 px-4 py-3 dark:border-white/10"
              >
                <span className="font-semibold text-ink dark:text-white" dir="ltr">
                  {email}
                </span>
                <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-bold text-deep dark:bg-primary/15 dark:text-accent">
                  مالك (إعدادات السيرفر)
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
        <h2 className="font-extrabold text-ink dark:text-white">مستخدمو اللوحة</h2>
        {users.length === 0 ? (
          <p className="mt-3 text-sm text-secondary dark:text-slate-400">
            مفيش مستخدمين مضافين لسه — ضيف أول مستخدم من النموذج اللي فوق.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {users.map((user) => (
              <li
                key={user.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 px-4 py-3 dark:border-white/10"
              >
                <span className="min-w-0 flex-1 font-semibold text-ink dark:text-white" dir="ltr">
                  {user.email}
                </span>
                <select
                  aria-label={`صلاحية ${user.email}`}
                  value={user.role}
                  disabled={busyId === user.id}
                  onChange={(e) => void changeRole(user, e.target.value as AdminRole)}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-ink outline-none focus:border-primary disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-white"
                >
                  {(Object.keys(ROLE_LABELS) as AdminRole[]).map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
                {confirmDeleteId === user.id ? (
                  <>
                    <button
                      type="button"
                      disabled={busyId === user.id}
                      onClick={() => void removeUser(user)}
                      className="rounded-full bg-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
                    >
                      تأكيد الحذف
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId("")}
                      className="rounded-full border border-line px-4 py-2 text-sm font-bold text-secondary dark:border-white/15 dark:text-slate-300"
                    >
                      إلغاء
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === user.id}
                    onClick={() => setConfirmDeleteId(user.id)}
                    className="rounded-full border border-rose-200 px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-500/30 dark:hover:bg-rose-500/10"
                  >
                    حذف
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
