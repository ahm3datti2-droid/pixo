import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";
import { isMissingAffiliateTableError } from "@/lib/affiliate-balance";
import { logAdminActivity } from "@/lib/admin-activity";

export const dynamic = "force-dynamic";

const AFFILIATE_STATUSES = ["pending", "active", "suspended"] as const;

const TABLES_MISSING_ERROR =
  "جداول برنامج الشركاء لسه مش موجودة في قاعدة البيانات — طبّق ترحيل المرحلة التالتة الأول";

/** اعتماد / إيقاف / إعادة تفعيل شريك، وتعديل نسبة عمولته */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const payload: Record<string, unknown> = {};

  if ("status" in body) {
    if (
      typeof body.status !== "string" ||
      !(AFFILIATE_STATUSES as readonly string[]).includes(body.status)
    ) {
      return NextResponse.json({ error: "حالة الشريك غير صحيحة" }, { status: 400 });
    }
    payload.status = body.status;
  }

  if ("commission_percent" in body) {
    const percent = Number(body.commission_percent);
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
      return NextResponse.json(
        { error: "نسبة العمولة لازم تكون رقم أكبر من صفر وأقل من أو يساوي 100" },
        { status: 400 }
      );
    }
    payload.commission_percent = Math.round(percent * 100) / 100;
  }

  if (Object.keys(payload).length === 0) {
    return NextResponse.json({ error: "مفيش بيانات للتحديث" }, { status: 400 });
  }
  payload.updated_at = new Date().toISOString();

  const { data, error } = await guard.admin
    .from("affiliates")
    .update(payload)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) {
    if (isMissingAffiliateTableError(error)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json({ error: "تعذر تحديث الشريك" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "الشريك مش موجود" }, { status: 404 });
  void logAdminActivity(guard.admin, guard.email, "update", "affiliate", id, {
    ...(payload.status ? { status: payload.status } : {}),
    ...(payload.commission_percent != null
      ? { commission_percent: payload.commission_percent }
      : {}),
  });
  return NextResponse.json({ affiliate: data });
}
