import { NextResponse } from "next/server";
import { getAdminClient, requireAdmin } from "@/lib/supabase-admin";
import type { AdminRole } from "@/lib/admin-roles";
import type { SupabaseClient } from "@supabase/supabase-js";

export type { AdminRole };

export interface AdminContext {
  admin: SupabaseClient;
  email: string;
  role: AdminRole;
}

/**
 * تحقق مشترك لكل روابط الأدمن: لازم توكن صالح + صلاحية أدمن
 * (مالك من ADMIN_EMAILS أو مستخدم في جدول admin_users)،
 * ولازم Service Role Key يكون مضبوط. بيرجع الـ context أو Response بالخطأ.
 *
 * صلاحية «مشاهدة فقط» (viewer) تقدر تقرأ بس: أي طلب غير GET/HEAD
 * بيترفض هنا على السيرفر، فمفيش تعديل بيعدّي من أي رابط أدمن.
 */
export async function adminGuard(req: Request): Promise<AdminContext | NextResponse> {
  const auth = await requireAdmin(req);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Supabase غير مفعّل على السيرفر — كمّل الإعداد من README" }, { status: 503 });
  }
  if (auth.role === "viewer" && req.method !== "GET" && req.method !== "HEAD") {
    return NextResponse.json(
      { error: "صلاحيتك للعرض فقط — مش مسموح بالتعديل" },
      { status: 403 }
    );
  }
  return { admin, email: auth.email, role: auth.role };
}

/**
 * للصفحات والروابط الخاصة بمالك الحساب بس (زي إدارة مستخدمي الأدمن).
 * بيرجع null لو مالك، أو Response 403 لو غير كده.
 */
export function requireOwner(ctx: AdminContext): NextResponse | null {
  if (ctx.role === "owner") return null;
  return NextResponse.json({ error: "الصفحة دي لمالك الحساب بس" }, { status: 403 });
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    return (await req.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}
