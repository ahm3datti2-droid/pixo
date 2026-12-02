"use client";

import { useEffect, useState } from "react";
import { adminFetch, adminUpload } from "@/lib/admin-client";
import type { Category } from "@/lib/types";

const inputCls =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [newParent, setNewParent] = useState("");
  const [newImage, setNewImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingParent, setEditingParent] = useState("");
  const [editingImage, setEditingImage] = useState("");

  const mains = categories.filter((c) => !c.parent_id).sort((a, b) => a.sort_order - b.sort_order);
  const childrenOf = (parentId: string) =>
    categories.filter((c) => c.parent_id === parentId).sort((a, b) => a.sort_order - b.sort_order);

  async function load() {
    const res = await adminFetch("/api/admin/categories");
    if (res.ok) {
      const data = await res.json();
      setCategories((data.categories ?? []) as Category[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function uploadImage(file: File): Promise<string | null> {
    setUploading(true);
    try {
      const result = await adminUpload(file, "public-images");
      return result.url ?? null;
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر رفع الصورة");
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function add() {
    if (!newName.trim()) return;
    const siblings = newParent ? childrenOf(newParent) : mains;
    const sort_order = siblings.length > 0 ? Math.max(...siblings.map((c) => c.sort_order)) + 1 : 1;
    const res = await adminFetch("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify({ name: newName.trim(), parent_id: newParent || null, image_url: newImage || null, sort_order }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "تعذر إضافة التصنيف");
      return;
    }
    setNewName("");
    setNewParent("");
    setNewImage("");
    setError("");
    await load();
  }

  function startEdit(c: Category) {
    setEditingId(c.id);
    setEditingName(c.name);
    setEditingParent(c.parent_id ?? "");
    setEditingImage(c.image_url ?? "");
  }

  async function saveEdit(id: string) {
    if (!editingName.trim()) return;
    const res = await adminFetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name: editingName.trim(), parent_id: editingParent || null, image_url: editingImage || null }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "تعذر حفظ التعديل");
      return;
    }
    setEditingId(null);
    setError("");
    await load();
  }

  async function move(id: string, dir: -1 | 1) {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;
    const siblings = cat.parent_id ? childrenOf(cat.parent_id) : mains;
    const idx = siblings.findIndex((c) => c.id === id);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= siblings.length) return;
    const other = siblings[swapIdx];
    await adminFetch(`/api/admin/categories/${id}`, { method: "PATCH", body: JSON.stringify({ sort_order: other.sort_order }) });
    await adminFetch(`/api/admin/categories/${other.id}`, { method: "PATCH", body: JSON.stringify({ sort_order: cat.sort_order }) });
    await load();
  }

  async function remove(id: string, name: string) {
    if (!confirm(`متأكد إنك عايز تمسح التصنيف «${name}»؟`)) return;
    const res = await adminFetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "تعذر حذف التصنيف");
      return;
    }
    await load();
  }

  function row(c: Category, siblings: Category[], isChild: boolean) {
    const idx = siblings.findIndex((s) => s.id === c.id);
    const hasChildren = childrenOf(c.id).length > 0;
    return (
      <div
        key={c.id}
        className={`flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5 ${isChild ? "mr-6 border-r-4 border-r-primary/40" : ""}`}
      >
        {editingId === c.id ? (
          <div className="w-full space-y-3">
            <div className="flex flex-1 flex-wrap gap-2">
              <input
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                className="min-w-40 flex-1 rounded-2xl border border-slate-200 px-4 py-2.5 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
                placeholder="اسم التصنيف"
              />
              <select
                value={editingParent}
                onChange={(e) => setEditingParent(e.target.value)}
                disabled={hasChildren}
                title={hasChildren ? "التصنيف ده تحته فروع — مينفعش يبقى فرع" : ""}
                className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm text-ink outline-none focus:border-primary disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-white"
              >
                <option value="">تصنيف رئيسي</option>
                {mains
                  .filter((m) => m.id !== c.id)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      فرع داخل: {m.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {editingImage ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={editingImage} alt="" className="h-16 w-24 rounded-xl border border-slate-200 object-cover dark:border-white/15" />
                  <button type="button" onClick={() => setEditingImage("")} className="rounded-full border border-slate-200 px-3 py-2 text-xs font-bold dark:border-white/15">
                    إزالة الصورة
                  </button>
                </>
              ) : (
                <label className="cursor-pointer rounded-full bg-primary-light px-4 py-2 text-xs font-bold text-primary dark:bg-primary/20 dark:text-violet-300">
                  {uploading ? "جاري الرفع…" : "+ رفع صورة للتصنيف"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadImage(f);
                      if (url) setEditingImage(url);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
              <div className="flex gap-2">
                <button type="button" onClick={() => saveEdit(c.id)} disabled={uploading} className="shrink-0 rounded-full bg-primary px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                  حفظ
                </button>
                <button type="button" onClick={() => setEditingId(null)} className="shrink-0 rounded-full border border-slate-200 px-4 py-2 text-sm font-bold dark:border-white/15">
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              {c.image_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={c.image_url} alt="" className="h-12 w-16 rounded-xl border border-slate-200 object-cover dark:border-white/15" />
              ) : null}
              <span className="font-bold text-ink dark:text-white">
                {c.name}
                {isChild && <span className="mr-2 rounded-full bg-primary-light px-2 py-0.5 text-xs font-bold text-primary dark:bg-primary/20 dark:text-violet-300">فرع</span>}
              </span>
            </div>
            <div className="flex gap-2">
              <button type="button" disabled={idx === 0} onClick={() => move(c.id, -1)} className="rounded-full border border-slate-200 px-3 py-2 text-sm font-bold disabled:opacity-40 dark:border-white/15" aria-label="تحريك لأعلى">
                ↑
              </button>
              <button type="button" disabled={idx === siblings.length - 1} onClick={() => move(c.id, 1)} className="rounded-full border border-slate-200 px-3 py-2 text-sm font-bold disabled:opacity-40 dark:border-white/15" aria-label="تحريك لأسفل">
                ↓
              </button>
              <button type="button" onClick={() => startEdit(c)} className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-white">
                تعديل
              </button>
              <button type="button" onClick={() => remove(c.id, c.name)} className="rounded-full bg-rose-500 px-4 py-2 text-sm font-bold text-white">
                حذف
              </button>
            </div>
          </>
        )}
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

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-ink dark:text-white">التصنيفات</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">التصنيف الرئيسي بيظهر على الرئيسية، والفروع بتظهر جوّاه في صفحة المنتجات — وتقدر تضيف منتجات لأي تصنيف أو فرع من صفحة المنتجات.</p>
      {error && <p className="mt-4 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-600 dark:bg-rose-500/10">{error}</p>}

      <div className="mt-6 space-y-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
        <div className="flex flex-wrap gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            placeholder="اسم تصنيف جديد… مثال: خدمات سوشيال ميديا"
            className="min-w-52 flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white"
          />
          <select value={newParent} onChange={(e) => setNewParent(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-ink outline-none focus:border-primary dark:border-white/15 dark:bg-white/5 dark:text-white">
            <option value="">تصنيف رئيسي</option>
            {mains.map((m) => (
              <option key={m.id} value={m.id}>
                فرع داخل: {m.name}
              </option>
            ))}
          </select>
          <button type="button" onClick={add} disabled={uploading} className="shrink-0 rounded-full bg-primary px-5 py-3 font-bold text-white disabled:opacity-60">
            إضافة
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {newImage ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={newImage} alt="" className="h-16 w-24 rounded-xl border border-slate-200 object-cover dark:border-white/15" />
              <button type="button" onClick={() => setNewImage("")} className="rounded-full border border-slate-200 px-3 py-2 text-xs font-bold dark:border-white/15">
                إزالة الصورة
              </button>
            </>
          ) : (
            <label className="cursor-pointer rounded-full bg-primary-light px-4 py-2 text-xs font-bold text-primary dark:bg-primary/20 dark:text-violet-300">
              {uploading ? "جاري الرفع…" : "+ رفع صورة للتصنيف (اختياري)"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const url = await uploadImage(f);
                  if (url) setNewImage(url);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {mains.map((m) => (
          <div key={m.id} className="space-y-3">
            {row(m, mains, false)}
            {childrenOf(m.id).map((ch) => row(ch, childrenOf(m.id), true))}
          </div>
        ))}
        {categories.length === 0 && <p className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-400 dark:border-white/15">مفيش تصنيفات لسه.</p>}
      </div>
    </div>
  );
}
