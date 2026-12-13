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

  const [affiliatesRes, commissionsRes, withdrawalsRes, ordersRes, leadsRes] =
    await Promise.all([
      guard.admin.from("affiliates").select("*").order("created_at", { ascending: false }),
      guard.admin
        .from("affiliate_commissions")
        .select("*")
        .order("created_at", { ascending: false }),
      guard.admin
        .from("affiliate_withdrawals")
        .select("*")
        .order("created_at", { ascending: false }),
      // طلبات وعملاء محتملين منسوبين لكود مسوق — لو عمود affiliate_code
      // لسه مش موجود بنرجع أصفار بدل ما الصفحة تقع
      guard.admin
        .from("orders")
        .select("affiliate_code, total, status")
        .not("affiliate_code", "is", null),
      guard.admin.from("leads").select("affiliate_code").not("affiliate_code", "is", null),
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

  const attributedOrders = ordersRes.error ? [] : (ordersRes.data ?? []);
  const attributedLeads = leadsRes.error ? [] : (leadsRes.data ?? []);
  const codeOf = (row: { affiliate_code?: string | null }) =>
    (row.affiliate_code ?? "").trim().toLowerCase();

  const affiliates = (affiliatesRes.data ?? []).map((affiliate) => {
    const ownCommissions = commissions.filter((c) => c.affiliate_id === affiliate.id);
    const ownWithdrawals = withdrawals.filter((w) => w.affiliate_id === affiliate.id);
    const balances = computeAffiliateBalances(ownCommissions, ownWithdrawals);
    const code = String(affiliate.code ?? "").trim().toLowerCase();
    const ownOrders = attributedOrders.filter((o) => codeOf(o) === code);
    const ownLeads = attributedLeads.filter((l) => codeOf(l) === code);
    const earned = ownCommissions
      .filter((c) => c.status !== "cancelled")
      .reduce((sum, c) => sum + (Number(c.commission_amount) || 0), 0);
    const paidOut = ownWithdrawals
      .filter((w) => w.status === "paid" || w.status === "approved")
      .reduce((sum, w) => sum + (Number(w.amount) || 0), 0);
    return {
      ...affiliate,
      orders_count: ownCommissions.length,
      available_balance: balances.available_balance,
      pending_balance: balances.pending_balance,
      // ترتيب المسوقين: عملاء جابهم فعليا من لينكه
      clients_orders: ownOrders.length,
      clients_leads: ownLeads.length,
      clients_total: ownOrders.length + ownLeads.length,
      revenue: ownOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0),
      commissions_earned: earned,
      commissions_paid: paidOut,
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
