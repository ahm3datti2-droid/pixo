import { NextResponse } from "next/server";
import { adminGuard, readJson, requireOwner, type AdminContext } from "@/lib/admin-api";
import { isMissingTableError, logAdminActivity } from "@/lib/admin-activity";
import { isAdminRole, isEnvAdminEmail } from "@/lib/admin-roles";

export const dynamic = "force-dynamic";

const MISSING_TABLE =
  "جدول مستخدمي الأدمن لسه مش جاهز على قاعدة البيانات — شغّل هجرة المرحلة الرابعة الأول وبعدين جرّب تاني";

interface AdminUserRow {
  id: string;
  email: string;
  role: string;
}

/** بيجيب صف المستخدم ويتأكد إنه مش مالك سيرفر — بيرجع الصف أو Response بالخطأ */
async function loadUser(
  guard: AdminContext,
  id: string
): Promise<AdminUserRow | NextResponse> {
  const { data, error } = await guard.admin
    .from("admin_users")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    if (isMissingTableError(error)) return NextResponse.json({ error: MISSING_TABLE }, { status: 503 });
    return NextResponse.json({ error: "تعذر جلب مستخدم الأدمن" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "مستخدم الأدمن مش موجود" }, { status: 404 });
  const user = data as AdminUserRow;
  if (isEnvAdminEmail(user.email)) {
    return NextResponse.json(
      { error: "ده مالك من إعدادات السيرفر — صلاحيته ثابتة ومش بتتعدل من هنا" },
      { status: 400 }
    );
  }
  return user;
}

/** تغيير صلاحية مستخدم أدمن — للمالك بس */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const ownerError = requireOwner(guard);
  if (ownerError) return ownerError;
  const { id } = await params;

  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  if (!isAdminRole(body.role)) {
    return NextResponse.json({ error: "الصلاحية غير صحيحة — اختار مالك أو محرر أو مشاهدة فقط" }, { status: 400 });
  }

  const user = await loadUser(guard, id);
  if (user instanceof NextResponse) return user;
  if (user.email.toLowerCase() === guard.email.toLowerCase() && body.role !== "owner") {
    return NextResponse.json(
      { error: "مش هتقدر تنزّل صلاحية نفسك — اطلب من مالك تاني يعملها" },
      { status: 400 }
    );
  }

  const { data, error } = await guard.admin
    .from("admin_users")
    .update({ role: body.role })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) {
    if (isMissingTableError(error)) return NextResponse.json({ error: MISSING_TABLE }, { status: 503 });
    return NextResponse.json({ error: "تعذر تحديث صلاحية المستخدم" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "مستخدم الأدمن مش موجود" }, { status: 404 });
  void logAdminActivity(guard.admin, guard.email, "update", "user", id, {
    email: user.email,
    old_role: user.role,
    new_role: body.role,
  });
  return NextResponse.json({ user: data });
}

/** إزالة مستخدم أدمن — للمالك بس. حسابه نفسه في Supabase Auth مبيتمسحش، بس دخوله للوحة بيقف */
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const ownerError = requireOwner(guard);
  if (ownerError) return ownerError;
  const { id } = await params;

  const user = await loadUser(guard, id);
  if (user instanceof NextResponse) return user;
  if (user.email.toLowerCase() === guard.email.toLowerCase()) {
    return NextResponse.json(
      { error: "مش هتقدر تحذف نفسك من الأدمن — اطلب من مالك تاني يعملها" },
      { status: 400 }
    );
  }

  const { error } = await guard.admin.from("admin_users").delete().eq("id", id);
  if (error) {
    if (isMissingTableError(error)) return NextResponse.json({ error: MISSING_TABLE }, { status: 503 });
    return NextResponse.json({ error: "تعذر حذف مستخدم الأدمن" }, { status: 500 });
  }
  void logAdminActivity(guard.admin, guard.email, "delete", "user", id, {
    email: user.email,
    role: user.role,
  });
  return NextResponse.json({ ok: true });
}
