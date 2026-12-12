import { NextResponse } from "next/server";
import { randomInt } from "crypto";
import { z } from "zod";
import { getAdminClient } from "@/lib/supabase-admin";
import { normalizeEgyptianMobile } from "@/lib/validation";
import { rateLimitResponse } from "@/lib/rate-limit";
import { isMissingAffiliateTableError } from "@/lib/affiliate-balance";

export const dynamic = "force-dynamic";

const affiliateRegisterSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسمك (حرفين على الأقل)").max(100, "الاسم طويل جداً"),
  phone: z
    .string()
    .transform((v) => normalizeEgyptianMobile(v))
    .refine((v) => /^01[0125]\d{8}$/.test(v), "رقم الموبايل غير صحيح — اكتبه بصيغة 01xxxxxxxxx"),
  email: z
    .string()
    .trim()
    .email("الإيميل غير صحيح")
    .max(150)
    .optional()
    .nullable()
    .or(z.literal("")),
  payout_method: z
    .enum(["instapay", "vodafone_cash", "bank_transfer", "cash"])
    .optional()
    .nullable()
    .or(z.literal("")),
  payout_details: z.string().trim().max(300, "بيانات الدفع طويلة جداً").optional().nullable().or(z.literal("")),
  website: z.string().optional().nullable(), // honeypot — لازم يفضل فاضي
});

// حروف وأرقام واضحة من غير الحروف المتشابهة (O/0 و I/1) عشان الكود يبقى سهل القراءة
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateAffiliateCode(): string {
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += CODE_CHARS[randomInt(CODE_CHARS.length)];
  }
  return `PX${suffix}`;
}

const TABLES_MISSING_ERROR = "برنامج الشركاء لسه مش مفعّل على السيرفر — حاول تاني بعدين أو كلمنا واتساب";

export async function POST(req: Request) {
  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "خدمة التسجيل في برنامج الشركاء مش متاحة حالياً — كلمنا واتساب" },
      { status: 503 }
    );
  }

  // حدّ معدل ضد السبام: 5 طلبات في الدقيقة لنفس الـ IP
  const limited = rateLimitResponse(req, "affiliates-register", 5);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  }

  const parsed = affiliateRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات التسجيل مش صحيحة" },
      { status: 400 }
    );
  }
  const input = parsed.data;

  // Honeypot
  if (input.website && input.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  // رقم الموبايل الواحد ليه حساب شريك واحد
  const { data: existing, error: existingError } = await admin
    .from("affiliates")
    .select("id")
    .eq("phone", input.phone)
    .maybeSingle();
  if (existingError) {
    if (isMissingAffiliateTableError(existingError)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    return NextResponse.json(
      { error: "تعذر إتمام التسجيل دلوقتي — حاول تاني أو كلمنا واتساب" },
      { status: 500 }
    );
  }
  if (existing) {
    return NextResponse.json(
      {
        error:
          "رقم الموبايل ده مسجل قبل كده في برنامج الشركاء — لو نسيت كودك أو حسابك لسه قيد المراجعة كلمنا واتساب وهنساعدك",
      },
      { status: 409 }
    );
  }

  // إنشاء الحساب بكود فريد، مع إعادة المحاولة لو الكود اتكرر بالصدفة
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = generateAffiliateCode();
    const { data, error } = await admin
      .from("affiliates")
      .insert({
        name: input.name,
        phone: input.phone,
        email: input.email || null,
        code,
        commission_percent: 15,
        status: "pending",
        payout_method: input.payout_method || null,
        payout_details: input.payout_details || null,
        visits_count: 0,
      })
      .select("code, status")
      .single();
    if (!error && data) {
      return NextResponse.json({ ok: true, code: data.code, status: data.status }, { status: 201 });
    }
    if (error && isMissingAffiliateTableError(error)) {
      return NextResponse.json({ error: TABLES_MISSING_ERROR }, { status: 503 });
    }
    // 23505 = تكرار قيمة فريدة (الكود) — جرّب كود تاني
    if (error && error.code !== "23505") {
      return NextResponse.json(
        { error: "تعذر إتمام التسجيل دلوقتي — حاول تاني أو كلمنا واتساب" },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(
    { error: "تعذر إنشاء كود الشريك دلوقتي — حاول تاني بعد شوية" },
    { status: 500 }
  );
}
