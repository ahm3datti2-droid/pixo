"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Product, SiteSettings } from "@/lib/types";
import { formatPrice, isValidEgyptianPhone, whatsappLink } from "@/lib/utils";
import { trackPixelCustom } from "@/lib/pixel";
import { getBrowserClient } from "@/lib/supabase";
import { IMAGE_KINDS, validateUpload } from "@/lib/file-validation";
import { readAttribution } from "@/lib/attribution";

type SuccessData = { order_number: string; total: number; product_name: string };

export default function CheckoutForm({
  product,
  settings,
  initialPackageId,
}: {
  product: Product;
  settings: SiteSettings;
  initialPackageId: string | null;
}) {
  // باقة بنفس السعر الأساسي (زي «أساسي») هي الافتراضية، عشان السعر
  // المعروض في العنوان والملخص يبقى سعر الباقة المختارة نفسه دايما
  const basePackage = product.packages.find((p) => p.price === product.price) ?? null;
  const [selectedPackage, setSelectedPackage] = useState<string | null>(
    initialPackageId ?? basePackage?.id ?? null,
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappSameAsPhone, setWhatsappSameAsPhone] = useState(true);
  const [whatsapp, setWhatsapp] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"instapay" | "vodafone_cash">("instapay");
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; total: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState("");
  // حقول إضافية للمنتج — بتظهر بس لو المنتج فيه details.order (زي خدمة صور المنتجات)
  const orderExtras = product.details?.order;
  const [productCount, setProductCount] = useState("");
  const [style, setStyle] = useState("");
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPaths, setPhotoPaths] = useState<string[]>([]);
  // حقول الطلب العامة للمنتج (details.order.fields) — {key: value}
  const [extraValues, setExtraValues] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<SuccessData | null>(null);
  const [copied, setCopied] = useState("");

  const pkg = product.packages.find((p) => p.id === selectedPackage) ?? null;
  const basePrice = pkg ? pkg.price : product.price;
  const isQuoteOnly = product.price <= 0;
  const isAiWorkforce = product.slug === "pixo-ai-workforce";
  const monthlyFee = product.details?.monthly_fee ?? null;
  const isSubscription = product.delivery_type === "subscription";
  const effectiveWhatsapp = whatsappSameAsPhone ? phone : whatsapp;
  const hasActivityTypeField = Boolean(orderExtras?.fields?.some((f) => f.key === "activity_type"));
  const discount = coupon ? coupon.discount : 0;
  const total = useMemo(() => Math.max(0, basePrice - discount), [basePrice, discount]);

  /**
   * طلب لم يكتمل: لو العميل كتب رقم موبايل صحيح وسيب صفحة الدفع من غير
   * ما يبعت الطلب، بنبعت مرة واحدة بس (beacon) رقمه واسم المنتج عشان
   * الأدمن يقدر يتابعه على واتساب. مفيش أي إرسال بعد الطلب الناجح.
   */
  const phoneRef = useRef(phone);
  phoneRef.current = phone;
  const successRef = useRef(false);
  successRef.current = success !== null;
  const abandonedSentRef = useRef(false);

  useEffect(() => {
    function recordAbandoned() {
      if (abandonedSentRef.current || successRef.current) return;
      const currentPhone = phoneRef.current;
      if (!isValidEgyptianPhone(currentPhone)) return;
      abandonedSentRef.current = true;
      try {
        const blob = new Blob(
          [JSON.stringify({ phone: currentPhone.replace(/\D/g, ""), product_slug: product.slug })],
          { type: "application/json" }
        );
        navigator.sendBeacon("/api/abandoned", blob);
      } catch {
        // فشل التسجيل مش بيأثر على العميل إطلاقاً
      }
    }
    function onVisibility() {
      if (document.visibilityState === "hidden") recordAbandoned();
    }
    window.addEventListener("beforeunload", recordAbandoned);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("beforeunload", recordAbandoned);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [product.slug]);

  function copyText(text: string, key: string) {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  }

  /**
   * رفع صور المنتجات مباشرة لـ Supabase Storage بروابط رفع موقّعة
   * (عشان حجم الصور يتخطى حد جسم الطلب في Vercel لو اتبعتت مع الفورم).
   * الملفات بتتخزن في باكت receipts الخاص — نفس مكان الإيصالات — وبعدين
   * مساراتها بتتبعت مع الطلب. ملف اترفع واتشال من القايمة بيفضل في الباكت.
   */
  async function handlePhotos(list: FileList | null) {
    if (!list || list.length === 0) return;
    const base = photoPaths.length;
    const slots = 30 - base;
    if (slots <= 0) {
      setUploadMsg("وصلت للحد الأقصى: 30 صورة");
      return;
    }
    const toUpload = Array.from(list).slice(0, slots);
    const client = getBrowserClient();
    if (!client) {
      setUploadMsg("رفع الصور غير متاح دلوقتي — ابعتها على واتساب بعد الطلب");
      return;
    }
    setUploading(true);
    setUploadMsg("");
    let succeeded = 0;
    let lastError = "";
    for (let i = 0; i < toUpload.length; i++) {
      const file = toUpload[i];
      setUploadMsg(`جاري رفع الصور: ${base + i + 1} من ${base + toUpload.length}`);
      const check = await validateUpload(file, IMAGE_KINDS);
      if (!check.ok) {
        lastError = check.error;
        continue;
      }
      try {
        const res = await fetch("/api/orders/upload-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileName: file.name, contentType: file.type }),
        });
        const data = await res.json();
        if (!res.ok || !data.signedUrl || !data.token || !data.path) {
          lastError = data.error || "تعذر رفع صورة — حاول تاني";
          continue;
        }
        const { error } = await client.storage.from("receipts").uploadToSignedUrl(data.path, data.token, file);
        if (error) {
          lastError = "تعذر رفع صورة — حاول تاني";
          continue;
        }
        succeeded++;
        setPhotoFiles((prev) => [...prev, file]);
        setPhotoPaths((prev) => [...prev, data.path]);
      } catch {
        lastError = "تعذر الاتصال بالسيرفر أثناء الرفع — حاول تاني";
      }
    }
    setUploading(false);
    if (succeeded > 0) setUploadMsg(`تم رفع ${base + succeeded} صورة من 30 ✓`);
    else if (lastError) setUploadMsg(lastError);
  }

  function removePhoto(idx: number) {
    setPhotoFiles((prev) => prev.filter((_, i) => i !== idx));
    setPhotoPaths((prev) => prev.filter((_, i) => i !== idx));
  }

  async function applyCoupon() {
    const code = couponCode.trim();
    if (!code) return;
    setCouponMsg("جاري التحقق من الكوبون");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, amount: basePrice }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setCoupon(null);
        setCouponMsg(data.error || "الكوبون غير صالح");
        return;
      }
      setCoupon({ code: data.code, discount: data.discount, total: data.total });
      setCouponMsg(`تم تطبيق الكوبون — خصم ${formatPrice(data.discount)}`);
    } catch {
      setCouponMsg("تعذر التحقق من الكوبون — حاول تاني");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("من فضلك اكتب اسمك بالكامل");
    if (!isValidEgyptianPhone(phone)) return setError("رقم الموبايل غير صحيح — اكتب رقم مصري يبدأ بـ 01");
    if (!effectiveWhatsapp.trim() || !isValidEgyptianPhone(effectiveWhatsapp))
      return setError("رقم الواتساب غير صحيح — اكتب رقم مصري يبدأ بـ 01");
    if (!businessName.trim()) return setError("من فضلك اكتب اسم النشاط أو البيزنس");
    if (!hasActivityTypeField && !businessType.trim()) return setError("من فضلك اكتب نوع النشاط");
    if (!receipt) return setError("من فضلك ارفع سكرين التحويل عشان نأكد طلبك");
    if (receipt && receipt.size > 5 * 1024 * 1024) return setError("صورة الإيصال أكبر من 5 ميجا — اختار صورة أصغر");
    if (orderExtras?.product_count) {
      const n = Number(productCount);
      if (!productCount.trim() || !Number.isInteger(n) || n < 1 || n > 1000)
        return setError("من فضلك اكتب عدد المنتجات (رقم من 1 لـ 1000)");
    }
    if (orderExtras?.styles?.length) {
      if (!style || !orderExtras.styles.includes(style)) return setError("من فضلك اختار الستايل المطلوب");
    }
    if (orderExtras?.require_business_name && !businessName.trim())
      return setError("من فضلك اكتب اسم البيزنس");
    if (orderExtras?.fields?.length) {
      for (const f of orderExtras.fields) {
        const v = (extraValues[f.key] ?? "").trim();
        if (f.required && !v) return setError(`من فضلك املأ حقل «${f.label}»`);
        if (v && f.type === "tel" && !isValidEgyptianPhone(v)) return setError(`«${f.label}» مش رقم مصري صحيح — لازم يبدأ بـ 01`);
        if (v.length > 200) return setError(`«${f.label}» طويل جداً`);
      }
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("product_slug", product.slug);
      if (pkg) fd.append("package_id", pkg.id);
      fd.append("customer_name", name.trim());
      fd.append("phone", phone.trim());
      fd.append("whatsapp", effectiveWhatsapp.trim());
      fd.append("email", "");
      fd.append("business_name", businessName.trim());
      // نوع النشاط بيتبعت مع الملاحظات عشان يوصل للأدمن مع الطلب
      const notesWithType = [
        !hasActivityTypeField && businessType.trim() ? `نوع النشاط: ${businessType.trim()}` : "",
        notes.trim(),
      ]
        .filter(Boolean)
        .join("\n");
      fd.append("notes", notesWithType);
      fd.append("payment_method", paymentMethod);
      fd.append("coupon_code", coupon ? coupon.code : "");
      fd.append("website", honeypot); // honeypot — لازم يفضل فاضي
      if (orderExtras?.product_count) fd.append("product_count", productCount.trim());
      if (orderExtras?.styles?.length) fd.append("style", style);
      if (orderExtras?.product_photos && photoPaths.length > 0)
        fd.append("product_photo_paths", JSON.stringify(photoPaths));
      if (orderExtras?.fields?.length) {
        const cleaned: Record<string, string> = {};
        for (const f of orderExtras.fields) {
          const v = (extraValues[f.key] ?? "").trim();
          if (v) cleaned[f.key] = v;
        }
        fd.append("extra_fields", JSON.stringify(cleaned));
      }
      // مصدر الزيارة المحفوظ (كود شريك / وسوم حملة) لو موجود ولسه صالح
      const attribution = readAttribution();
      if (attribution?.affiliate_code) fd.append("affiliate_code", attribution.affiliate_code);
      if (attribution?.utm_source) fd.append("utm_source", attribution.utm_source);
      if (attribution?.utm_medium) fd.append("utm_medium", attribution.utm_medium);
      if (attribution?.utm_campaign) fd.append("utm_campaign", attribution.utm_campaign);
      if (receipt) fd.append("receipt", receipt);

      const res = await fetch("/api/orders", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حصلت مشكلة أثناء إرسال الطلب — حاول تاني");
        return;
      }
      setSuccess({ order_number: data.order_number, total: data.total, product_name: data.product_name });
      const waText = [
        "طلب جديد من موقع Pixo",
        `رقم الطلب: ${data.order_number}`,
        `الخدمة: ${data.product_name}${pkg ? ` (باقة ${pkg.name})` : ""}`,
        `الإجمالي: ${formatPrice(data.total)}`,
        `الاسم: ${name.trim()}`,
        `الموبايل: ${phone.trim()}`,
        `الواتساب: ${effectiveWhatsapp.trim()}`,
        `اسم النشاط: ${businessName.trim()}`,
        businessType.trim() ? `نوع النشاط: ${businessType.trim()}` : "",
        `طريقة الدفع: ${paymentMethod === "instapay" ? "إنستاباي" : "فودافون كاش"} على 01121341717`,
        notes.trim() ? `ملاحظات: ${notes.trim()}` : "",
        "سكرين التحويل: مرفقة مع الطلب على الموقع، وهبعتها هنا كمان للتأكيد.",
      ].filter(Boolean).join("\n");
      window.open(whatsappLink(settings.whatsapp_number, waText), "_blank");
      // نفس event_id بيتبعت من السيرفر عبر Conversions API — ميتا بتلغي التكرار.
      // مفيش Purchase من المتصفح: الدفع يدوي، وحدث الشراء بيتبعت من السيرفر
      // بس لما الأدمن يؤكد الدفع ويحوّل حالة الطلب لـ paid.
      const eventId = `order_${data.order_number}`;
      // حدث إرسال الطلب — ده اللي حملات الموقع بتحسّن عليه، لأن الدفع
      // يدوي والطلب «مُرسَل» مش «مدفوع» لحد ما يتأكد الإيصال.
      trackPixelCustom("OrderSubmitted", {
        value: data.total,
        currency: "EGP",
        content_ids: [product.slug],
        content_name: data.product_name,
        content_type: "product",
        order_number: data.order_number,
      }, eventId);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("تعذر الاتصال بالسيرفر — اتأكد من النت وحاول تاني");
    } finally {
      setLoading(false);
    }
  }

  // حماية إضافية: منتجات عرض السعر وAI Workforce مفيهاش دفع مقدم
  // (صفحة إتمام الطلب بتمنع الوصول هنا أصلا، وده خط دفاع تاني)
  if (isQuoteOnly || isAiWorkforce) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
        <h1 className="text-2xl font-extrabold text-ink dark:text-white">
          {isQuoteOnly ? "اطلب عرض سعر" : "اطلب التفعيل"}
        </h1>
        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">
          {isQuoteOnly
            ? `خدمة «${product.name}» سعرها بيتحدد حسب نطاق التنفيذ، فمفيش دفع مباشر. سيب بياناتك وهنرجع لك بعرض سعر واضح قبل أي التزام.`
            : `خدمة «${product.name}» الدفع فيها بعد التفعيل، فمفيش تحويل ولا إيصال مطلوب دلوقتي. سيب بياناتك وهنكلمك نجهز التفعيل.`}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/consultation"
            className="rounded-full bg-gradient-to-l from-primary to-primary-dark px-7 py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:brightness-110"
          >
            {isQuoteOnly ? "اطلب عرض سعر" : "اطلب التفعيل"}
          </Link>
          <a
            href={whatsappLink(
              settings.whatsapp_number,
              isQuoteOnly
                ? `أهلاً Pixo، عايز عرض سعر لخدمة ${product.name}`
                : `أهلاً Pixo، عايز أفعّل ${product.name}`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#25D366] px-7 py-3.5 font-extrabold text-white shadow-lg shadow-green-500/25 transition hover:brightness-95"
          >
            كلمنا واتساب
          </a>
        </div>
      </div>
    );
  }

  if (success) {
    const waMsg = [
      "طلب جديد من موقع Pixo",
      `رقم الطلب: ${success.order_number}`,
      `الخدمة: ${success.product_name}${pkg ? ` (باقة ${pkg.name})` : ""}`,
      `الإجمالي: ${formatPrice(success.total)}`,
      `الاسم: ${name}`,
      `الموبايل: ${phone}`,
      `الواتساب: ${effectiveWhatsapp}`,
      `اسم النشاط: ${businessName}`,
      businessType.trim() ? `نوع النشاط: ${businessType.trim()}` : "",
      `طريقة الدفع: ${paymentMethod === "instapay" ? "إنستاباي" : "فودافون كاش"} على 01121341717`,
      notes.trim() ? `ملاحظات: ${notes.trim()}` : "",
      "سكرين التحويل: مرفقة مع الطلب على الموقع، وهبعتها هنا كمان للتأكيد.",
    ].filter(Boolean).join("\n");
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center shadow-sm dark:border-emerald-500/30 dark:bg-emerald-500/10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-3xl text-white">✓</div>
        <h1 className="mt-4 text-2xl font-extrabold text-ink dark:text-white">تم استلام طلبك بنجاح!</h1>
        <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
          احتفظ برقم الطلب عشان تتابع حالته من صفحة «تتبع طلبك». واضغط على زر الواتساب عشان تبعت لنا تأكيد الطلب على طول.
        </p>
        <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-white p-5 text-right shadow-sm dark:bg-white/10">
          <p className="flex justify-between text-sm"><span className="text-slate-400">رقم الطلب</span><span className="font-extrabold text-primary dark:text-accent" dir="ltr">{success.order_number}</span></p>
          <p className="mt-2 flex justify-between text-sm"><span className="text-slate-400">المنتج</span><span className="font-bold text-ink dark:text-white">{success.product_name}</span></p>
          <p className="mt-2 flex justify-between text-sm"><span className="text-slate-400">الإجمالي</span><span className="font-extrabold text-ink dark:text-white">{formatPrice(success.total)}</span></p>
        </div>
        {product.details?.success_message && (
          <p className="mx-auto mt-4 max-w-sm rounded-2xl bg-emerald-50 p-4 text-sm font-bold leading-relaxed text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            {product.details.success_message}
          </p>
        )}
        {orderExtras?.product_photos && (
          photoPaths.length > 0 ? (
            <p className="mx-auto mt-4 max-w-sm rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10">
              تم رفع {photoPaths.length} صورة مع طلبك ✓
            </p>
          ) : (
            <div className="mx-auto mt-4 max-w-sm rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              مهم: ابعت صور منتجاتك على واتساب{" "}
              <span dir="ltr" className="font-extrabold">{settings.whatsapp_number}</span>{" "}
              مع رقم الطلب <span dir="ltr" className="font-extrabold">{success.order_number}</span> عشان نبدأ التنفيذ.
            </div>
          )
        )}
        <a
          href={whatsappLink(settings.whatsapp_number, waMsg)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block rounded-full bg-[#25D366] px-8 py-3.5 font-bold text-white shadow-lg transition hover:brightness-95"
        >
          ابعت الطلب وسكرين التحويل على واتساب
        </a>
        <p className="mt-4 text-sm text-slate-400">دوس الزر الأخضر عشان يوصلنا طلبك ببياناتك كاملة على واتساب، وارفق سكرين التحويل في نفس المحادثة.</p>
        {!product.slug.startsWith("باقة-تسويق") && (
          <div className="mx-auto mt-6 max-w-md rounded-2xl bg-gradient-to-br from-primary to-[#2b1a7a] p-5 text-white shadow-lg">
            <h2 className="font-extrabold">عايز بيزنسك يكبر كل شهر؟</h2>
            <p className="mt-1 text-sm leading-relaxed text-white/85">
              باقات التسويق الشهرية من Pixo — محتوى وإدارة صفحات وإعلانات، من غير ما تشيل همها. شوف الأسعار والتفاصيل في صفحة الباقة.
            </p>
            <a
              href="/products/باقة-تسويق-basic"
              className="mt-3 inline-block rounded-full bg-white px-6 py-2.5 text-sm font-bold text-primary transition hover:brightness-95"
            >
              شوف باقات التسويق
            </a>
          </div>
        )}
      </div>
    );
  }

  const inputCls =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-white/15 dark:bg-white/5 dark:text-white";
  const labelCls = "mb-1.5 block text-sm font-bold text-ink dark:text-white";

  const paymentDetails =
    paymentMethod === "instapay"
      ? { label: "رقم إنستاباي", value: settings.instapay_address }
      : { label: "رقم فودافون كاش", value: settings.vodafone_cash_number };

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-5">
      <div className="space-y-5 lg:col-span-3">
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
          <h2 className="text-lg font-extrabold text-ink dark:text-white">بياناتك</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cf-name" className={labelCls}>الاسم بالكامل *</label>
              <input id="cf-name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="مثال: أحمد محمد" autoComplete="name" />
            </div>
            <div>
              <label htmlFor="cf-phone" className={labelCls}>رقم الموبايل *</label>
              <input id="cf-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} placeholder="01xxxxxxxxx" inputMode="tel" autoComplete="tel" dir="ltr" style={{ textAlign: "right" }} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="cf-wa-same" className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-ink dark:text-white">
                <input
                  id="cf-wa-same"
                  type="checkbox"
                  checked={whatsappSameAsPhone}
                  onChange={(e) => setWhatsappSameAsPhone(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-[#6C4DFF]"
                />
                واتساب على نفس الرقم
              </label>
              {!whatsappSameAsPhone && (
                <div className="mt-3">
                  <label htmlFor="cf-wa" className={labelCls}>رقم الواتساب *</label>
                  <input id="cf-wa" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className={inputCls} placeholder="01xxxxxxxxx" inputMode="tel" dir="ltr" style={{ textAlign: "right" }} />
                </div>
              )}
            </div>
            {!hasActivityTypeField && (
              <div>
                <label htmlFor="cf-biz-type" className={labelCls}>نوع النشاط *</label>
                <input id="cf-biz-type" value={businessType} onChange={(e) => setBusinessType(e.target.value)} className={inputCls} placeholder="مثال: مطعم، محل ملابس، عيادة" />
              </div>
            )}
            {(
              <div>
                <label htmlFor="cf-biz" className={labelCls}>اسم النشاط / البيزنس *</label>
                <input id="cf-biz" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={inputCls} placeholder="اسم محلك أو شركتك" />
              </div>
            )}
            <div className={hasActivityTypeField && !orderExtras?.require_business_name ? "sm:col-span-2" : ""}>
              <label htmlFor="cf-notes" className={labelCls}>ملاحظات (اختياري)</label>
              <input id="cf-notes" value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} placeholder="أي تفاصيل إضافية عن طلبك" />
            </div>
          </div>
          {/* Honeypot — حقل مخفي ضد السبام، لازم يفضل فاضي */}
          <input
            type="text"
            name="website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
        </div>

        {orderExtras && (orderExtras.product_count || orderExtras.styles?.length || orderExtras.product_photos || orderExtras.fields?.length) && (
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
            <h2 className="text-lg font-extrabold text-ink dark:text-white">تفاصيل الخدمة</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {orderExtras.product_count && (
                <div>
                  <label htmlFor="cf-count" className={labelCls}>عدد المنتجات *</label>
                  <input
                    id="cf-count"
                    type="number"
                    min={1}
                    max={1000}
                    value={productCount}
                    onChange={(e) => setProductCount(e.target.value)}
                    className={inputCls}
                    placeholder="مثال: 10"
                    inputMode="numeric"
                  />
                  <p className="mt-1 text-xs text-slate-400">عدد المنتجات اللي عايز صورها</p>
                </div>
              )}
              {orderExtras.styles?.length ? (
                <div>
                  <label htmlFor="cf-style" className={labelCls}>الستايل المطلوب *</label>
                  <select id="cf-style" value={style} onChange={(e) => setStyle(e.target.value)} className={inputCls}>
                    <option value="">اختار الستايل</option>
                    {orderExtras.styles.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ) : null}
              {orderExtras.fields?.map((f) => (
                <div key={f.key}>
                  <label htmlFor={`cf-extra-${f.key}`} className={labelCls}>{f.label}{f.required ? " *" : " (اختياري)"}</label>
                  <input
                    id={`cf-extra-${f.key}`}
                    value={extraValues[f.key] ?? ""}
                    onChange={(e) => setExtraValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    className={inputCls}
                    placeholder={f.placeholder ?? ""}
                    inputMode={f.type === "tel" ? "tel" : undefined}
                    dir={f.type === "tel" || f.type === "url" ? "ltr" : undefined}
                    style={f.type === "tel" || f.type === "url" ? { textAlign: "right" } : undefined}
                  />
                </div>
              ))}
            </div>
            {orderExtras.product_photos && (
              <div className="mt-4">
                <label htmlFor="cf-photos" className={labelCls}>ارفع صور منتجاتك (اختياري — حتى 30 صورة)</label>
                <input
                  id="cf-photos"
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={(e) => {
                    handlePhotos(e.target.files);
                    e.target.value = "";
                  }}
                  className="w-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-sm text-slate-500 file:ml-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-bold file:text-white disabled:opacity-60 dark:border-white/20 dark:bg-white/5"
                />
                {uploading && uploadMsg && <p className="mt-2 text-sm text-slate-500">{uploadMsg}</p>}
                {!uploading && uploadMsg && (
                  <p className={`mt-2 text-sm ${uploadMsg.includes("✓") ? "text-emerald-600" : "text-rose-500"}`}>{uploadMsg}</p>
                )}
                {photoFiles.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {photoFiles.map((f, i) => (
                      <span
                        key={photoPaths[i] ?? f.name}
                        className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                      >
                        {f.name}
                        <button type="button" onClick={() => removePhoto(i)} aria-label="حذف الصورة" className="text-rose-500">
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-2 text-xs text-slate-400">لو ما رفعتش الصور دلوقتي، تقدر تبعتها على واتساب بعد الطلب مع رقم الطلب.</p>
              </div>
            )}
          </div>
        )}

        {product.packages.length > 0 && (
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
            <h2 className="text-lg font-extrabold text-ink dark:text-white">اختار الباقة</h2>
            <div className="mt-4 space-y-3">
              {!basePackage && (
                <button
                  type="button"
                  onClick={() => { setSelectedPackage(null); setCoupon(null); setCouponMsg(""); }}
                  className={`w-full rounded-2xl border-2 p-4 text-right transition ${!pkg ? "border-primary bg-primary-light/60 dark:bg-primary/15" : "border-slate-200 dark:border-white/15"}`}
                >
                  <span className="flex justify-between"><span className="font-bold text-ink dark:text-white">السعر الأساسي</span><span className="font-extrabold text-primary dark:text-accent">{formatPrice(product.price)}</span></span>
                </button>
              )}
              {product.packages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => { setSelectedPackage(p.id); setCoupon(null); setCouponMsg(""); }}
                  className={`w-full rounded-2xl border-2 p-4 text-right transition ${pkg?.id === p.id ? "border-primary bg-primary-light/60 dark:bg-primary/15" : "border-slate-200 dark:border-white/15"}`}
                >
                  <span className="flex justify-between"><span className="font-bold text-ink dark:text-white">{p.name}</span><span className="font-extrabold text-primary dark:text-accent">{formatPrice(p.price)}</span></span>
                  <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">{p.features.join(" • ")}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
          <h2 className="text-lg font-extrabold text-ink dark:text-white">طريقة الدفع</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("instapay")}
              className={`rounded-2xl border-2 p-4 text-right transition ${paymentMethod === "instapay" ? "border-primary bg-primary-light/60 dark:bg-primary/15" : "border-slate-200 dark:border-white/15"}`}
            >
              <span className="font-bold text-ink dark:text-white">إنستاباي (InstaPay)</span>
              <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">تحويل فوري من أي بنك</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("vodafone_cash")}
              className={`rounded-2xl border-2 p-4 text-right transition ${paymentMethod === "vodafone_cash" ? "border-primary bg-primary-light/60 dark:bg-primary/15" : "border-slate-200 dark:border-white/15"}`}
            >
              <span className="font-bold text-ink dark:text-white">فودافون كاش</span>
              <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">تحويل من محفظتك</span>
            </button>
          </div>

          <div className="mt-4 rounded-2xl bg-mist p-4 dark:bg-white/10">
            <p className="text-sm text-slate-500 dark:text-slate-300">
              حوّل <span className="font-extrabold text-primary dark:text-accent">{formatPrice(total)}</span> على {paymentDetails.label}:
            </p>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 dark:bg-night">
              <span className="font-extrabold text-ink dark:text-white" dir="ltr">{paymentDetails.value}</span>
              <button
                type="button"
                onClick={() => copyText(paymentDetails.value, paymentMethod)}
                className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-white transition hover:bg-primary-dark"
              >
                {copied === paymentMethod ? "تم النسخ ✓" : "نسخ"}
              </button>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="cf-receipt" className={labelCls}>سكرين التحويل * (حد أقصى 5 ميجا)</label>
            <input
              id="cf-receipt"
              type="file"
              accept="image/*"
              onChange={(e) => setReceipt(e.target.files?.[0] ?? null)}
              className="w-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-sm text-slate-500 file:ml-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-bold file:text-white dark:border-white/20 dark:bg-white/5"
            />
            {receipt && <p className="mt-2 text-sm text-emerald-600">تم اختيار: {receipt.name}</p>}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="lg:col-span-2">
        <div className="sticky top-24 space-y-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
          <h2 className="text-lg font-extrabold text-ink dark:text-white">ملخص الطلب</h2>
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-2xl font-extrabold text-white">
              {product.name.trim().charAt(0)}
            </div>
            <div>
              <p className="font-bold leading-snug text-ink dark:text-white">{product.name}</p>
              {pkg && <p className="text-sm text-slate-400">باقة: {pkg.name}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="cf-coupon" className={labelCls}>كود خصم (لو معاك)</label>
            <div className="flex gap-2">
              <input id="cf-coupon" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className={inputCls} placeholder="مثال: PIXO10" dir="ltr" style={{ textAlign: "right" }} />
              <button type="button" onClick={applyCoupon} className="shrink-0 rounded-2xl bg-ink px-4 py-3 text-sm font-bold text-white transition hover:opacity-90 dark:bg-white dark:text-ink">
                تطبيق
              </button>
            </div>
            {couponMsg && <p className={`mt-2 text-sm ${coupon ? "text-emerald-600" : "text-rose-500"}`}>{couponMsg}</p>}
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4 text-sm dark:border-white/10">
            <p className="flex justify-between">
              <span className="text-slate-400">{isSubscription ? "اشتراك الشهر الأول" : "سعر الخدمة"}</span>
              <span className="font-bold text-ink dark:text-white">{formatPrice(basePrice)}</span>
            </p>
            {discount > 0 && <p className="flex justify-between text-emerald-600"><span>خصم الكوبون</span><span className="font-bold">− {formatPrice(discount)}</span></p>}
            <p className="flex justify-between border-t border-slate-100 pt-2 text-base dark:border-white/10">
              <span className="font-bold text-ink dark:text-white">يدفع الآن</span>
              <span className="font-extrabold text-primary dark:text-accent">{formatPrice(total)}</span>
            </p>
            {isSubscription && (
              <p className="flex justify-between">
                <span className="text-slate-400">التجديد الشهري بعد كده</span>
                <span className="font-bold text-ink dark:text-white">{formatPrice(basePrice)} / شهرياً</span>
              </p>
            )}
            {monthlyFee != null && monthlyFee > 0 && (
              <p className="flex justify-between">
                <span className="text-slate-400">رسوم شهرية إضافية (مش ضمن يدفع الآن)</span>
                <span className="font-bold text-ink dark:text-white">{formatPrice(monthlyFee)} / شهرياً</span>
              </p>
            )}
            {product.slug.startsWith("باقة-تسويق") && (
              <p className="text-xs leading-relaxed text-slate-400">ميزانية الإعلانات غير مشمولة في سعر الإدارة.</p>
            )}
          </div>

          <p className="rounded-2xl bg-mist p-3 text-xs leading-relaxed text-slate-500 dark:bg-white/10 dark:text-slate-300">
            رسوم التجديد والاستضافة والدومين تُوضح قبل تأكيد الطلب، ومفيش أي رسوم إضافية بتتخصم من غير
            موافقتك.
          </p>

          {error && <p className="rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-600 dark:bg-rose-500/10">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-primary py-4 text-lg font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
          >
            {loading ? "جاري إرسال الطلب" : "تأكيد الطلب"}
          </button>
          <a
            href={whatsappLink(
              settings.whatsapp_number,
              `أهلاً Pixo، محتاج أتكلم مع حد قبل الدفع بخصوص ${product.name}${pkg ? ` (باقة ${pkg.name})` : ""} بسعر ${formatPrice(total)}`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 text-center font-extrabold text-white shadow-lg shadow-green-500/25 transition hover:brightness-95"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 shrink-0" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            محتاج أتكلم مع حد قبل الدفع
          </a>
          <p className="text-center text-xs leading-relaxed text-slate-400">
            بالضغط على «تأكيد الطلب» أنت موافق على الشروط والأحكام وسياسة الاسترجاع الخاصة بـ Pixo.
          </p>
        </div>
      </div>
    </form>
  );
}
