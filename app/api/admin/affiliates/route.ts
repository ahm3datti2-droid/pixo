import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-api";
import {
  computeAffiliateBalances,
  isMissingAffiliateTableError,
} from "@/lib/affiliate-balance";

export const dynamic = "force-dynamic";

const TABLES_MISSING_ERROR =
  "جداول برنامج الشركاء لسه مش موجودة في قاعدة البيانات — طبّق ترحيل المرحلة التالتة الأول";

export async function GET(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;

  const [affiliatesRes, commissionsRes, withdrawalsRes] = await Promise.all([
    guard.admin.from("affiliates").select("*").order("created_at", { ascending: false }),
    guard.admin
      .from("affiliate_commissions")
      .select("*")
      .order("created_at", { ascending: false }),
    guard.admin
      .from("affiliate_withdrawals")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const firstError = affiliatesRes.error ?? commissionsRes.error ?? withdrawalsRes.error;
  if (firstError) {
    if (isMissingAffiliateTableError(firstError)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json({ error: "تعذر جلب بيانات الشركاء" }, { status: 500 });
  }

  const commissions = commissionsRes.data ?? [];
  const withdrawals = withdrawalsRes.data ?? [];

  const affiliates = (affiliatesRes.data ?? []).map((affiliate) => {
    const ownCommissions = commissions.filter((c) => c.affiliate_id === affiliate.id);
    const ownWithdrawals = withdrawals.filter((w) => w.affiliate_id === affiliate.id);
    const balances = computeAffiliateBalances(ownCommissions, ownWithdrawals);
    return {
      ...affiliate,
      orders_count: ownCommissions.length,
      available_balance: balances.available_balance,
      pending_balance: balances.pending_balance,
    };
  });

  const affiliateById = new Map(
    (affiliatesRes.data ?? []).map((a) => [a.id, { name: a.name, code: a.code }])
  );
  const withAffiliate = <T extends { affiliate_id: string }>(rows: T[]) =>
    rows.map((row) => ({
      ...row,
      affiliate_name: affiliateById.get(row.affiliate_id)?.name ?? "شريك محذوف",
      affiliate_code: affiliateById.get(row.affiliate_id)?.code ?? "",
    }));

  return NextResponse.json({
    affiliates,
    commissions: withAffiliate(commissions),
    withdrawals: withAffiliate(withdrawals),
  });
}
