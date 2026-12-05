import { createClient, type SupabaseClient } from "@supabase/supabase-js";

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

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return adminEmails().includes(email.toLowerCase());
}

/**
 * التحقق من صلاحية الأدمن من التوكن اللي جاي في Authorization header.
 * بيرجع { user } لو الإيميل في ADMIN_EMAILS، غير كده { error }.
 *
 * لو الحساب مفعّل عليه التحقق بخطوتين (TOTP)، الجلسة لازم تكون aal2 —
 * توكن aal1 مرفوض حتى لو الإيميل أدمن. الفحص ده على السيرفر عشان فحص
 * المتصفح لوحده مش كفاية: أي حد معاه كلمة السر يقدر ينادي الـ API
 * مباشرة من غير ما يعدّي على صفحة الدخول.
 */
export async function requireAdmin(req: Request): Promise<{ email: string } | { error: string; status: number }> {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return { error: "غير مصرّح — سجّل الدخول الأول", status: 401 };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return { error: "Supabase غير مفعّل على السيرفر", status: 503 };

  const client = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user?.email) return { error: "جلسة غير صالحة — سجّل الدخول من جديد", status: 401 };
  if (!isAdminEmail(data.user.email)) return { error: "الإيميل ده مش أدمن", status: 403 };

  const aal = decodeJwtAal(token);
  if (aal === "aal1" && (await hasVerifiedTotpFactor(data.user.id))) {
    return { error: "التحقق بخطوتين مطلوب — اكتب الكود من تطبيق الـ Authenticator", status: 401 };
  }
  return { email: data.user.email };
}

/** بيقرأ الـ aal claim من التوكن — بعد ما getUser أكّد توقيعه. */
function decodeJwtAal(token: string): string | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")) as {
      aal?: unknown;
    };
    return typeof payload.aal === "string" ? payload.aal : null;
  } catch {
    return null;
  }
}

/**
 * هل اليوزر ده عنده عامل TOTP متفعّل؟ لو مفيش service key مش قادرين
 * نعرف — بنسمح (نفس سلوك النهاردة، من غير ما نكسر الدخول).
 */
async function hasVerifiedTotpFactor(userId: string): Promise<boolean> {
  const admin = getAdminClient();
  if (!admin) return false;
  try {
    const { data, error } = await admin.auth.admin.mfa.listFactors({ userId });
    if (error || !data) return false;
    return (data.factors ?? []).some((f) => f.factor_type === "totp" && f.status === "verified");
  } catch {
    return false;
  }
}
