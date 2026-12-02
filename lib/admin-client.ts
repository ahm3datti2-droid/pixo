"use client";

import { getBrowserClient } from "@/lib/supabase";

/** fetch لأي رابط أدمن — بيضيف توكن الجلسة تلقائياً */
export async function adminFetch(path: string, init?: RequestInit): Promise<Response> {
  const supabase = getBrowserClient();
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  const token = session?.access_token;
  return fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

export async function adminLogout(): Promise<void> {
  const supabase = getBrowserClient();
  if (supabase) await supabase.auth.signOut();
}

/** رفع ملف من لوحة الأدمن (صور) — بيرجع الرابط العام للصورة */
export async function adminUpload(file: File, bucket: "public-images" | "downloads" = "public-images"): Promise<{ url?: string; path?: string }> {
  const supabase = getBrowserClient();
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  const fd = new FormData();
  fd.append("file", file);
  fd.append("bucket", bucket);
  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: fd,
    headers: session ? { Authorization: `Bearer ${session.access_token}` } : {},
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? "تعذر رفع الملف");
  return data as { url?: string; path?: string };
}
