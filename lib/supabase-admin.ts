import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { envAdminEmails, getAdminRole, isEnvAdminEmail, type AdminRole } from "@/lib/admin-roles";

export type { AdminRole };

/**
 * عميل Service Role — للسيرفر بس. ممنوع يظهر في المتصفح أبداً.
 * بيرجع null لو المفتاح مش مضبوط.
 */
export function getAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** إيميلات المالكين من إعدادات السيرفر — تعريفها في lib/admin-roles.ts */
export function adminEmails(): string[] {
  return envAdminEmails();
}

/** هل الإيميل ده مالك من إعدادات السيرفر؟ (مش شامل مستخدمي جدول admin_users) */
export function isAdminEmail(email?: string | null): boolean {
  return isEnvAdminEmail(email);
}

/**
 * التحقق من صلاحية الأدمن من التوكن اللي جاي في Authorization header.
 * بيرجع { email, role } لو الإيميل أدمن، غير كده { error }.
 *
 * الصلاحية: اللي في ADMIN_EMAILS مالك (owner) دايماً. غيرهم بنسأل
 * جدول admin_users — لو الجدول لسه مش موجود أو الإيميل مش فيه،
 * مفيش دخول (نفس سلوك قبل الصلاحيات بالظبط).
 */
export async function requireAdmin(
  req: Request
): Promise<{ email: string; role: AdminRole } | { error: string; status: number }> {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return { error: "غير مصرّح — سجّل الدخول الأول", status: 401 };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return { error: "Supabase غير مفعّل على السيرفر", status: 503 };

  const client = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user?.email) return { error: "جلسة غير صالحة — سجّل الدخول من جديد", status: 401 };

  const role = await getAdminRole(getAdminClient(), data.user.email);
  if (!role) return { error: "الإيميل ده مش أدمن", status: 403 };
  return { email: data.user.email, role };
}
