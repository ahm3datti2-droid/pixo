import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";
import { isMissingAffiliateTableError } from "@/lib/affiliate-balance";
import { logAdminActivity } from "@/lib/admin-activity";

export const dynamic = "force-dynamic";

const COMMISSION_STATUSES = ["pending", "available", "paid", "cancelled"] as const;

const TABLES_MISSING_ERROR =
  "جداول برنامج الشركاء لسه مش موجودة في قاعدة البيانات — طبّق ترحيل المرحلة التالتة الأول";

/**
 * تغيير حالة عمولة: متاحة للسحب / مدفوعة / ملغية.
 * ملحوظة: حالة 'paid' حالة إدارية يدوية، وحساب الرصيد المتاح
 * (lib/affiliate-balance.ts) مش بيخصمها مرة تانية.
 */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  if (
    typeof body.status !== "string" ||
    !(COMMISSION_STATUSES as readonly string[]).includes(body.status)
  ) {
    return NextResponse.json({ error: "حالة العمولة غير صحيحة" }, { status: 400 });
  }

  const { data, error } = await guard.admin
    .from("affiliate_commissions")
    .update({ status: body.status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) {
    if (isMissingAffiliateTableError(error)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json({ error: "تعذر تحديث العمولة" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "العمولة مش موجودة" }, { status: 404 });
  void logAdminActivity(guard.admin, guard.email, "update", "commission", id, {
    status: body.status,
  });
  return NextResponse.json({ commission: data });
}
