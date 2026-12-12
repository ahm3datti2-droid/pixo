import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * صلاحيات الأدمن — 3 مستويات:
 * - owner: مالك، كل حاجة بما فيها إدارة مستخدمي الأدمن.
 * - editor: يعدّل المحتوى والطلبات، بس مش بيدير المستخدمين.
 * - viewer: عرض فقط، أي تعديل مرفوض على السيرفر.
 *
 * الإيميلات اللي في ADMIN_EMAILS (إعدادات السيرفر) مالكين دايماً،
 * من غير ما نحتاج نسأل قاعدة البيانات. باقي المستخدمين في جدول
 * admin_users (email, role) وبيتضافوا من صفحة /admin/users.
 */
export type AdminRole = "owner" | "editor" | "viewer";

export const ADMIN_ROLES: AdminRole[] = ["owner", "editor", "viewer"];

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  owner: "مالك",
  editor: "محرر",
  viewer: "مشاهدة فقط",
};

export function isAdminRole(value: unknown): value is AdminRole {
  return value === "owner" || value === "editor" || value === "viewer";
}

/** إيميلات المالكين من إعدادات السيرفر (ADMIN_EMAILS) */
export function envAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isEnvAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return envAdminEmails().includes(email.toLowerCase());
}

/**
 * صلاحية إيميل معين، أو null لو مش أدمن أصلاً.
 * مالك السيرفر (ADMIN_EMAILS) بيرجع owner على طول من غير استعلام.
 * غير كده بنسأل جدول admin_users بعميل الـ Service Role — لو الجدول
 * لسه مش موجود أو حصل أي خطأ بنرجع null (مفيش دخول، زي قبل كده بالظبط).
 */
export async function getAdminRole(
  admin: SupabaseClient | null,
  email: string
): Promise<AdminRole | null> {
  if (isEnvAdminEmail(email)) return "owner";
  if (!admin) return null;
  try {
    const { data, error } = await admin
      .from("admin_users")
      .select("role")
      .eq("email", email.toLowerCase())
      .maybeSingle();
    if (error || !data) return null;
    return isAdminRole(data.role) ? data.role : null;
  } catch {
    return null;
  }
}
