import { NextResponse } from "next/server";
import { adminGuard, readJson, requireOwner } from "@/lib/admin-api";
import { isMissingTableError, logAdminActivity } from "@/lib/admin-activity";
import { envAdminEmails, isAdminRole, isEnvAdminEmail } from "@/lib/admin-roles";

export const dynamic = "force-dynamic";

const MISSING_TABLE =
  "جدول مستخدمي الأدمن لسه مش جاهز على قاعدة البيانات — شغّل هجرة المرحلة الرابعة الأول وبعدين جرّب تاني";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * إدارة مستخدمي الأدمن — للمالك بس.
 * مالكو إعدادات السيرفر (ADMIN_EMAILS) بيترجعوا في envOwners وصلاحيتهم
 * ثابتة، ومستخدمو الجدول في users.
 */
export async function GET(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const ownerError = requireOwner(guard);
  if (ownerError) return ownerError;

  const { data, error } = await guard.admin
    .from("admin_users")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) {
    if (isMissingTableError(error)) return NextResponse.json({ error: MISSING_TABLE }, { status: 503 });
    return NextResponse.json({ error: "تعذر جلب مستخدمي الأدمن" }, { status: 500 });
  }
  return NextResponse.json({ users: data ?? [], envOwners: envAdminEmails() });
}

/** إضافة مستخدم أدمن أو تحديث صلاحيته لو الإيميل موجود أصلاً (upsert بالإيميل) */
export async function POST(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const ownerError = requireOwner(guard);
  if (ownerError) return ownerError;

  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "الإيميل غير صحيح — اكتبه بصيغة name@example.com" }, { status: 400 });
  }
  if (!isAdminRole(body.role)) {
    return NextResponse.json({ error: "الصلاحية غير صحيحة — اختار مالك أو محرر أو مشاهدة فقط" }, { status: 400 });
  }
  if (isEnvAdminEmail(email)) {
    return NextResponse.json(
      { error: "ده مالك من إعدادات السيرفر — صلاحيته ثابتة ومش بتتعدل من هنا" },
      { status: 400 }
    );
  }

  const { data, error } = await guard.admin
    .from("admin_users")
    .upsert({ email, role: body.role }, { onConflict: "email" })
    .select("*")
    .single();
  if (error) {
    if (isMissingTableError(error)) return NextResponse.json({ error: MISSING_TABLE }, { status: 503 });
    return NextResponse.json({ error: "تعذر حفظ مستخدم الأدمن" }, { status: 500 });
  }
  void logAdminActivity(guard.admin, guard.email, "create", "user", String(data.id), {
    email,
    role: body.role,
  });
  return NextResponse.json({ user: data }, { status: 201 });
}
