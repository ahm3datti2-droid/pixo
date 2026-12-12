import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";

export const orderSchema = z.object({
  product_slug: z.string().min(1, "المنتج مطلوب"),
  package_id: z.string().optional().nullable(),
  customer_name: z.string().min(3, "الاسم قصير جداً").max(100),
  phone: z.string().min(11, "رقم الموبايل غير صحيح").max(15),
  whatsapp: z.string().min(11, "رقم الواتساب غير صحيح").max(15),
  email: z.string().email("الإيميل غير صحيح").optional().nullable().or(z.literal("")),
  business_name: z.string().max(100).optional().nullable().or(z.literal("")),
  notes: z.string().max(500).optional().nullable().or(z.literal("")),
  product_count: z.string().max(10).optional().nullable().or(z.literal("")),
  style: z.string().max(50).optional().nullable().or(z.literal("")),
  product_photo_paths: z.string().max(10000).optional().nullable().or(z.literal("")),
  extra_fields: z.string().max(10000).optional().nullable().or(z.literal("")),
  payment_method: z.enum(["instapay", "vodafone_cash"]),
  coupon_code: z.string().max(50).optional().nullable().or(z.literal("")),
  website: z.string().optional().nullable(), // honeypot — لازم يفضل فاضي
});

export const contactSchema = z.object({
  name: z.string().min(2, "الاسم قصير جداً").max(100),
  phone: z.string().max(15).optional().or(z.literal("")),
  email: z.string().email("الإيميل غير صحيح").optional().or(z.literal("")),
  message: z.string().min(10, "الرسالة قصيرة جداً").max(2000),
  website: z.string().optional(), // honeypot
});

export const trackSchema = z.object({
  order_number: z.string().min(3).max(20),
  phone: z.string().min(11).max(15),
});

export const couponValidateSchema = z.object({
  code: z.string().min(1).max(50),
  amount: z.number().positive(),
});

export interface CouponCheck {
  valid: boolean;
  discount: number;
  total: number;
  code?: string;
  /** id الكوبون — عشان الزيادة الذرّية بعد إنشاء الطلب (M-4) */
  couponId?: string;
  error?: string;
}

/** التحقق من الكوبون وحساب الخصم — على السيرفر بس */
export async function checkCoupon(
  admin: SupabaseClient,
  code: string,
  amount: number
): Promise<CouponCheck> {
  const { data, error } = await admin
    .from("coupons")
    .select("*")
    .ilike("code", code.trim())
    .eq("is_active", true)
    .maybeSingle();
  if (error || !data) return { valid: false, discount: 0, total: amount, error: "الكوبون غير صالح أو منتهي" };
  if (data.expires_at && new Date(data.expires_at) < new Date()) {
    return { valid: false, discount: 0, total: amount, error: "الكوبون ده انتهت صلاحيته" };
  }
  if (data.max_uses != null && Number(data.uses_count ?? 0) >= Number(data.max_uses)) {
    return { valid: false, discount: 0, total: amount, error: "الكوبون ده وصل للحد الأقصى من الاستخدام" };
  }
  const discount =
    data.discount_type === "percent"
      ? Math.round((amount * Number(data.discount_value)) / 100)
      : Math.min(Number(data.discount_value), amount);
  return {
    valid: true,
    discount,
    total: Math.max(0, amount - discount),
    code: String(data.code),
    couponId: String(data.id),
  };
}

/**
 * توحيد رقم موبايل مصري لصيغة 01xxxxxxxxx:
 * - بيحوّل الأرقام العربية المشرقية (٠١٢٣٤٥٦٧٨٩) والفارسية (۰۱۲۳۴۵۶۷۸۹) لأرقام لاتينية
 * - بيشيل المسافات والشرطات والأقواس
 * - بيقبل بادئة +20 أو 0020 أو 20 ويرجع الرقم المحلي
 */
export function normalizeEgyptianMobile(raw: string): string {
  let s = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-()]/g, "");
  if (s.startsWith("+20")) s = `0${s.slice(3)}`;
  else if (s.startsWith("0020")) s = `0${s.slice(4)}`;
  else if (s.startsWith("20") && s.length === 12) s = `0${s.slice(2)}`;
  return s;
}

/** طلب استشارة مجانية / مكالمة — بيتحفظ في جدول leads */
export const leadSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسمك (حرفين على الأقل)").max(100, "الاسم طويل جداً"),
  phone: z
    .string()
    .transform((v) => normalizeEgyptianMobile(v))
    .refine((v) => /^01[0125]\d{8}$/.test(v), "رقم الموبايل غير صحيح — اكتبه بصيغة 01xxxxxxxxx"),
  business_type: z.string().trim().max(60).optional().nullable().or(z.literal("")),
  service: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  // الميزانية رقم (الحد الأعلى للنطاق المختار في الفورم) — null لو لسه مش محدد
  budget: z.number().nonnegative().max(10_000_000).optional().nullable(),
  // «المحافظة / المدينة» حقل واحد في الفورم — بيتحفظ كله في city
  city: z.string().trim().max(80).optional().nullable().or(z.literal("")),
  call_time: z.string().trim().max(60).optional().nullable().or(z.literal("")),
  message: z.string().trim().max(1000).optional().nullable().or(z.literal("")),
  website: z.string().optional().nullable(), // honeypot — لازم يفضل فاضي
});
