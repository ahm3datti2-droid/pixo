/**
 * حساب أرصدة شركاء التسويق (Affiliate) — مصدر الحقيقة الوحيد للحساب،
 * بيستخدم في لوحة الشريك ولوحة الأدمن والسيرفر بنفس الصيغة بالظبط:
 *
 *   available_balance = مجموع العمولات اللي حالتها 'available'
 *                     − مجموع السحوبات اللي حالتها 'approved' أو 'paid'
 *   pending_balance   = مجموع العمولات اللي حالتها 'pending'
 *
 * ملحوظة: تحويل عمولة لحالة 'paid' حالة إدارية يدوية بس، ومش بيخصم
 * من الرصيد المتاح مرة تانية — الخصم بيحصل من السحوبات المعتمدة/المدفوعة.
 */

export type AffiliateStatus = "pending" | "active" | "suspended";
export type CommissionStatus = "pending" | "available" | "paid" | "cancelled";
export type WithdrawalStatus = "pending" | "approved" | "rejected" | "paid";

export interface CommissionLike {
  commission_amount: number | string | null | undefined;
  status: string;
}

export interface WithdrawalLike {
  amount: number | string | null | undefined;
  status: string;
}

export interface AffiliateBalances {
  available_balance: number;
  pending_balance: number;
}

function toAmount(value: number | string | null | undefined): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

export function computeAffiliateBalances(
  commissions: CommissionLike[],
  withdrawals: WithdrawalLike[]
): AffiliateBalances {
  let availableCommissions = 0;
  let pendingCommissions = 0;
  for (const commission of commissions) {
    if (commission.status === "available") {
      availableCommissions += toAmount(commission.commission_amount);
    } else if (commission.status === "pending") {
      pendingCommissions += toAmount(commission.commission_amount);
    }
  }

  let deductedWithdrawals = 0;
  for (const withdrawal of withdrawals) {
    if (withdrawal.status === "approved" || withdrawal.status === "paid") {
      deductedWithdrawals += toAmount(withdrawal.amount);
    }
  }

  return {
    available_balance: roundMoney(availableCommissions - deductedWithdrawals),
    pending_balance: roundMoney(pendingCommissions),
  };
}

/** تنسيق مبلغ بالجنيه مع كسور لو موجودة (العمولات ممكن تكون بكسور) */
export function formatEgp(n: number): string {
  return `${new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n)} ج.م`;
}

export const AFFILIATE_STATUS_LABELS: Record<AffiliateStatus, string> = {
  pending: "قيد المراجعة",
  active: "مفعّل",
  suspended: "موقوف",
};

export const COMMISSION_STATUS_LABELS: Record<CommissionStatus, string> = {
  pending: "قيد التأكيد",
  available: "متاحة للسحب",
  paid: "مدفوعة",
  cancelled: "ملغية",
};

export const WITHDRAWAL_STATUS_LABELS: Record<WithdrawalStatus, string> = {
  pending: "قيد المراجعة",
  approved: "معتمد",
  rejected: "مرفوض",
  paid: "تم الدفع",
};

export const PAYOUT_METHOD_LABELS: Record<string, string> = {
  instapay: "إنستاباي",
  vodafone_cash: "فودافون كاش",
  bank_transfer: "تحويل بنكي",
  cash: "كاش",
};

/**
 * هل الخطأ سببه إن جداول الشركاء لسه مش موجودة في قاعدة البيانات
 * (الترحيل لسه مطبقش)؟ في الحالة دي بنرجع 503 برسالة صريحة.
 */
export function isMissingAffiliateTableError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as { code?: unknown; message?: unknown };
  if (e.code === "42P01" || e.code === "PGRST205") return true;
  const message = typeof e.message === "string" ? e.message : "";
  return /does not exist|could not find the table|schema cache/i.test(message);
}
