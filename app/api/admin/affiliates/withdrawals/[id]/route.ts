import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";
import {
  computeAffiliateBalances,
  isMissingAffiliateTableError,
} from "@/lib/affiliate-balance";
import { logAdminActivity } from "@/lib/admin-activity";

export const dynamic = "force-dynamic";

const WITHDRAWAL_STATUSES = ["pending", "approved", "rejected", "paid"] as const;

const TABLES_MISSING_ERROR =
  "جداول برنامج الشركاء لسه مش موجودة في قاعدة البيانات — طبّق ترحيل المرحلة التالتة الأول";

/** مراجعة طلب سحب: اعتماد / رفض / تأكيد الدفع، مع ملحوظة اختيارية */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const hasStatus = "status" in body;
  const hasNotes = "notes" in body;
  if (!hasStatus && !hasNotes) {
    return NextResponse.json({ error: "مفيش بيانات للتحديث" }, { status: 400 });
  }
  if (
    hasStatus &&
    (typeof body.status !== "string" ||
      !(WITHDRAWAL_STATUSES as readonly string[]).includes(body.status))
  ) {
    return NextResponse.json({ error: "حالة طلب السحب غير صحيحة" }, { status: 400 });
  }
  if (hasNotes && body.notes !== null && typeof body.notes !== "string") {
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  }

  const { data: withdrawal, error: fetchError } = await guard.admin
    .from("affiliate_withdrawals")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (fetchError) {
    if (isMissingAffiliateTableError(fetchError)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json({ error: "تعذر جلب طلب السحب" }, { status: 500 });
  }
  if (!withdrawal) return NextResponse.json({ error: "طلب السحب مش موجود" }, { status: 404 });

  const nextStatus = hasStatus ? (body.status as string) : (withdrawal.status as string);

  // قبل الاعتماد أو الدفع: اتأكد إن مبلغ السحب لسه في حدود الرصيد المتاح.
  // لو الطلب كان معتمد أو مدفوع أصلاً فمبلغه مخصوم من الرصيد، فمش بنعيد الفحص.
  const alreadyDeducted = withdrawal.status === "approved" || withdrawal.status === "paid";
  if ((nextStatus === "approved" || nextStatus === "paid") && !alreadyDeducted) {
    const [commissionsRes, withdrawalsRes] = await Promise.all([
      guard.admin
        .from("affiliate_commissions")
        .select("commission_amount, status")
        .eq("affiliate_id", withdrawal.affiliate_id),
      guard.admin
        .from("affiliate_withdrawals")
        .select("amount, status")
        .eq("affiliate_id", withdrawal.affiliate_id),
    ]);
    const balanceError = commissionsRes.error ?? withdrawalsRes.error;
    if (balanceError) {
      if (isMissingAffiliateTableError(balanceError)) {
        return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
      }
      return NextResponse.json({ error: "تعذر حساب رصيد الشريك" }, { status: 500 });
    }
    const { available_balance } = computeAffiliateBalances(
      commissionsRes.data ?? [],
      withdrawalsRes.data ?? []
    );
    if (Number(withdrawal.amount) > available_balance) {
      return NextResponse.json(
        {
          error: `مبلغ السحب (${withdrawal.amount} ج.م) أكبر من الرصيد المتاح للشريك (${available_balance} ج.م) — راجع عمولاته قبل الاعتماد`,
        },
        { status: 400 }
      );
    }
  }

  const payload: Record<string, unknown> = {
    status: nextStatus,
    updated_at: new Date().toISOString(),
  };
  if (hasNotes) {
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    payload.notes = notes ? notes.slice(0, 500) : null;
  }

  const { data, error } = await guard.admin
    .from("affiliate_withdrawals")
    .update(payload)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) {
    if (isMissingAffiliateTableError(error)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json({ error: "تعذر تحديث طلب السحب" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "طلب السحب مش موجود" }, { status: 404 });
  void logAdminActivity(guard.admin, guard.email, "update", "withdrawal", id, {
    status: nextStatus,
    amount: withdrawal.amount,
  });
  return NextResponse.json({ withdrawal: data });
}
