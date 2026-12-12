import { NextResponse } from "next/server";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdminClient } from "@/lib/supabase-admin";
import { normalizeEgyptianMobile } from "@/lib/validation";
import { rateLimitResponse } from "@/lib/rate-limit";
import {
  computeAffiliateBalances,
  isMissingAffiliateTableError,
} from "@/lib/affiliate-balance";

export const dynamic = "force-dynamic";

const dashboardSchema = z.object({
  phone: z.string().max(20),
  code: z.string().max(20),
  action: z.enum(["lookup", "withdraw"]).optional(),
  amount: z.number().positive().max(10_000_000).optional(),
});

const TABLES_MISSING_ERROR = "برنامج الشركاء لسه مش مفعّل على السيرفر — حاول تاني بعدين أو كلمنا واتساب";
// رسالة موحدة لأي بيانات مش مطابقة، عشان محدش يقدر يخمّن أنهي جزء غلط
const NOT_FOUND_ERROR = "البيانات دي مش مطابقة لأي حساب شريك — راجع رقم الموبايل والكود وحاول تاني";

interface AffiliateRow {
  id: string;
  name: string;
  phone: string;
  code: string;
  commission_percent: number | string;
  status: string;
  payout_method: string | null;
  visits_count: number | string | null;
  created_at: string;
}

async function buildDashboard(admin: SupabaseClient, affiliate: AffiliateRow) {
  const [commissionsRes, withdrawalsRes] = await Promise.all([
    admin
      .from("affiliate_commissions")
      .select("id, order_number, order_total, commission_percent, commission_amount, status, created_at")
      .eq("affiliate_id", affiliate.id)
      .order("created_at", { ascending: false }),
    admin
      .from("affiliate_withdrawals")
      .select("id, amount, status, notes, created_at")
      .eq("affiliate_id", affiliate.id)
      .order("created_at", { ascending: false }),
  ]);

  const firstError = commissionsRes.error ?? withdrawalsRes.error;
  if (firstError) {
    if (isMissingAffiliateTableError(firstError)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json(
      { error: "تعذر جلب بيانات حسابك دلوقتي — حاول تاني بعد شوية" },
      { status: 500 }
    );
  }

  const commissions = commissionsRes.data ?? [];
  const withdrawals = withdrawalsRes.data ?? [];
  const balances = computeAffiliateBalances(commissions, withdrawals);

  return NextResponse.json({
    ok: true,
    affiliate: {
      name: affiliate.name,
      code: affiliate.code,
      status: affiliate.status,
      commission_percent: Number(affiliate.commission_percent ?? 15),
      payout_method: affiliate.payout_method,
      visits_count: Number(affiliate.visits_count ?? 0),
      referral_link: `https://www.pixoeg.store/?ref=${affiliate.code}`,
      created_at: affiliate.created_at,
    },
    orders_count: commissions.length,
    available_balance: balances.available_balance,
    pending_balance: balances.pending_balance,
    commissions,
    withdrawals,
  });
}

export async function POST(req: Request) {
  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "خدمة حسابات الشركاء مش متاحة حالياً — كلمنا واتساب" },
      { status: 503 }
    );
  }

  // حدّ معدل ضد تخمين الأكواد: 5 محاولات في الدقيقة لنفس الـ IP
  const limited = rateLimitResponse(req, "affiliates-dashboard", 5);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  }

  const parsed = dashboardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: NOT_FOUND_ERROR }, { status: 404 });
  }
  const input = parsed.data;

  const phone = normalizeEgyptianMobile(input.phone);
  const code = input.code.trim().toUpperCase();
  if (!/^01[0125]\d{8}$/.test(phone) || !code) {
    return NextResponse.json({ error: NOT_FOUND_ERROR }, { status: 404 });
  }

  const { data: affiliate, error } = await admin
    .from("affiliates")
    .select("id, name, phone, code, commission_percent, status, payout_method, visits_count, created_at")
    .eq("phone", phone)
    .eq("code", code)
    .maybeSingle();
  if (error) {
    if (isMissingAffiliateTableError(error)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json(
      { error: "تعذر جلب بيانات حسابك دلوقتي — حاول تاني بعد شوية" },
      { status: 500 }
    );
  }
  if (!affiliate) {
    return NextResponse.json({ error: NOT_FOUND_ERROR }, { status: 404 });
  }

  if (input.action !== "withdraw") {
    return buildDashboard(admin, affiliate as AffiliateRow);
  }

  // طلب سحب
  if (affiliate.status === "pending") {
    return NextResponse.json(
      { error: "حسابك لسه قيد المراجعة — طلب السحب بيبقى متاح بعد تفعيل الحساب" },
      { status: 403 }
    );
  }
  if (affiliate.status === "suspended") {
    return NextResponse.json(
      { error: "حسابك موقوف حالياً — كلمنا واتساب عشان نراجع حالة الحساب والسحب" },
      { status: 403 }
    );
  }
  if (input.amount === undefined) {
    return NextResponse.json({ error: "اكتب مبلغ السحب" }, { status: 400 });
  }
  const amount = Math.round(input.amount * 100) / 100;

  const [commissionsRes, withdrawalsRes] = await Promise.all([
    admin
      .from("affiliate_commissions")
      .select("commission_amount, status")
      .eq("affiliate_id", affiliate.id),
    admin
      .from("affiliate_withdrawals")
      .select("amount, status")
      .eq("affiliate_id", affiliate.id),
  ]);
  const balanceError = commissionsRes.error ?? withdrawalsRes.error;
  if (balanceError) {
    if (isMissingAffiliateTableError(balanceError)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json(
      { error: "تعذر حساب رصيدك دلوقتي — حاول تاني بعد شوية" },
      { status: 500 }
    );
  }

  const { available_balance } = computeAffiliateBalances(
    commissionsRes.data ?? [],
    withdrawalsRes.data ?? []
  );
  if (amount > available_balance) {
    return NextResponse.json(
      {
        error: `مبلغ السحب أكبر من رصيدك المتاح (${available_balance} ج.م) — اكتب مبلغ في حدود الرصيد المتاح`,
      },
      { status: 400 }
    );
  }

  const { error: insertError } = await admin.from("affiliate_withdrawals").insert({
    affiliate_id: affiliate.id,
    amount,
    status: "pending",
  });
  if (insertError) {
    if (isMissingAffiliateTableError(insertError)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json(
      { error: "تعذر تسجيل طلب السحب دلوقتي — حاول تاني بعد شوية" },
      { status: 500 }
    );
  }

  return buildDashboard(admin, affiliate as AffiliateRow);
}
