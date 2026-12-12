import type { Product } from "@/lib/types";

/**
 * محرك مساعد المبيعات في الشات — منطق نقي من غير واجهة.
 *
 * قواعد صارمة:
 * - كل الأسعار والمزايا بتتاخد من كتالوج المنتجات الحقيقي (products prop)
 *   اللي جاي من السيرفر. مفيش أي سعر أو خصم أو ميزة مكتوبة هنا.
 * - الترشيح بيطابق نوع النشاط + الاحتياج + الميزانية مع منتجات موجودة
 *   فعلاً في الكتالوج بس، ولو منتج مش موجود بيختفي من النتائج.
 * - حسابات التجديد الشهري نفس منطق BundleBuilder: الاشتراك الشهري
 *   تجديده بسعره، الباقة المجمعة تجديدها سعر باقة التسويق اللي جواها،
 *   ومنتج الذكاء الاصطناعي رسومه الشهرية من details.monthly_fee.
 *   لو التجديد مش قابل للاشتقاق من الكتالوج بنقول كده بصراحة.
 */

export const STORE_SLUG = "متجر-إلكتروني-بطلب-على-واتساب";
export const MENU_SLUG = "منيو-ديجيتال-qr-للمطاعم-والكافيهات";
export const BIZ48_SLUG = "بيزنسك-أونلاين-في-48-ساعة";
export const BOOKING_SLUG = "نظام-حجز-للعيادات-والصالونات";
export const LOGO_SLUG = "لوجو-وهوية-بصرية";
export const MOTION_SLUG = "فيديو-موشن-جرافيك-لافتتاح-محل";
export const PHOTOS_SLUG = "صور-منتجات-احترافية-بالذكاء-الاصطناعي";
export const MKT_BASIC_SLUG = "باقة-تسويق-basic";
export const MKT_PRO_SLUG = "باقة-تسويق-professional";
export const MKT_PREMIUM_SLUG = "باقة-تسويق-premium";
export const TEMPLATES_SLUG = "30-قالب-بوست-جاهز-للمطاعم";
export const CHATGPT_SLUG = "اشتراك-chatgpt-plus-شهري";
export const CLAUDE_SLUG = "اشتراك-claude-plus-شهري";
export const SOCIAL_SLUG = "تصميمات-سوشيال-ميديا";
export const REELS_SLUG = "مونتاج-ريلز";
export const AI_SLUG = "pixo-ai-workforce";
export const BUNDLE_START_SLUG = "باقة-البداية-الكاملة-متجر-تسويق";
export const BUNDLE_LAUNCH_SLUG = "باقة-الانطلاقة";
export const BUNDLE_GROWTH_SLUG = "باقة-النمو";
export const BUNDLE_EXPAND_SLUG = "باقة-التوسع";

/** تركيب الباقات المجمعة: سلاج الباقة ← الخدمات اللي جواها (نفس BundleBuilder) */
export const BUNDLE_COMPONENTS: Record<string, string[]> = {
  [BUNDLE_START_SLUG]: [STORE_SLUG, MKT_BASIC_SLUG],
  [BUNDLE_LAUNCH_SLUG]: [STORE_SLUG, SOCIAL_SLUG, REELS_SLUG],
  [BUNDLE_GROWTH_SLUG]: [STORE_SLUG, MKT_PRO_SLUG],
  [BUNDLE_EXPAND_SLUG]: [STORE_SLUG, MKT_PREMIUM_SLUG],
};

export const MARKETING_COMPARE_SLUGS = [MKT_BASIC_SLUG, MKT_PRO_SLUG, MKT_PREMIUM_SLUG];
export const BUNDLE_COMPARE_SLUGS = [
  BUNDLE_START_SLUG,
  BUNDLE_LAUNCH_SLUG,
  BUNDLE_GROWTH_SLUG,
  BUNDLE_EXPAND_SLUG,
];

/* ------------------------------------------------------------------ */
/* اختيارات التدفق الموجه                                               */
/* ------------------------------------------------------------------ */

export interface BusinessTypeOption {
  id: string;
  label: string;
  /** كلمات لو المستخدم كتبها بدل ما يدوس الزر */
  words: string[];
  /** منتجات بتتقدم في الترتيب لما النشاط ده يختار */
  boost: string[];
}

export const BUSINESS_TYPES: BusinessTypeOption[] = [
  {
    id: "restaurant",
    label: "مطعم أو كافيه",
    words: ["مطعم", "كافيه", "أكل", "اكل", "قهوة"],
    boost: [MENU_SLUG, TEMPLATES_SLUG, MKT_BASIC_SLUG, SOCIAL_SLUG],
  },
  {
    id: "shop",
    label: "محل أو متجر",
    words: ["محل", "متجر", "بيع منتجات", "تجارة"],
    boost: [STORE_SLUG, BUNDLE_START_SLUG, PHOTOS_SLUG],
  },
  {
    id: "clinic",
    label: "عيادة أو صالون",
    words: ["عيادة", "صالون", "دكتور", "أسنان", "اسنان", "تجميل طبي"],
    boost: [BOOKING_SLUG, MKT_BASIC_SLUG, LOGO_SLUG],
  },
  {
    id: "services",
    label: "شركة خدمات",
    words: ["خدمات", "شركة", "مكتب", "وكالة"],
    boost: [BIZ48_SLUG, MKT_BASIC_SLUG, LOGO_SLUG, AI_SLUG],
  },
  {
    id: "fashion",
    label: "براند ملابس أو تجميل",
    words: ["ملابس", "براند", "تجميل", "عبايات", "موضة"],
    boost: [STORE_SLUG, PHOTOS_SLUG, SOCIAL_SLUG, REELS_SLUG],
  },
  {
    id: "realestate",
    label: "عقارات",
    words: ["عقارات", "عقار", "شقق", "تسويق عقاري"],
    boost: [MKT_PRO_SLUG, SOCIAL_SLUG, REELS_SLUG, MOTION_SLUG],
  },
  {
    id: "education",
    label: "تعليم أو تدريب",
    words: ["تعليم", "تدريب", "كورسات", "مدرس", "أكاديمية", "اكاديمية"],
    boost: [MKT_BASIC_SLUG, SOCIAL_SLUG, REELS_SLUG, AI_SLUG],
  },
  {
    id: "new",
    label: "مشروع جديد",
    words: ["جديد", "لسه ببدأ", "لسه بادئ", "هبدأ", "هبدا", "ناشئ"],
    boost: [BIZ48_SLUG, BUNDLE_LAUNCH_SLUG, LOGO_SLUG, BUNDLE_START_SLUG],
  },
  { id: "other", label: "أخرى", words: ["أخرى", "اخرى", "غير كده", "حاجة تانية"], boost: [] },
];

export interface NeedOption {
  id: string;
  label: string;
  words: string[];
  /** مرشحين مرتبين من الأنسب للأقل، بيتصفوا على الكتالوج الحقيقي */
  candidates: string[];
}

export const NEEDS: NeedOption[] = [
  {
    id: "sell",
    label: "بيع أونلاين",
    words: ["بيع", "أبيع", "ابيع", "متجر", "طلبات", "أوردرات", "اوردرات"],
    candidates: [
      STORE_SLUG,
      BUNDLE_START_SLUG,
      BUNDLE_LAUNCH_SLUG,
      BIZ48_SLUG,
      PHOTOS_SLUG,
      BUNDLE_GROWTH_SLUG,
      BUNDLE_EXPAND_SLUG,
    ],
  },
  {
    id: "booking",
    label: "حجوزات",
    words: ["حجز", "حجوزات", "مواعيد", "ميعاد"],
    candidates: [BOOKING_SLUG, MKT_BASIC_SLUG, SOCIAL_SLUG, LOGO_SLUG, BIZ48_SLUG],
  },
  {
    id: "marketing",
    label: "تسويق وسوشيال",
    words: ["تسويق", "سوشيال", "إعلانات", "اعلانات", "صفحة", "فيسبوك", "انستجرام", "إنستجرام"],
    candidates: [
      MKT_BASIC_SLUG,
      MKT_PRO_SLUG,
      SOCIAL_SLUG,
      REELS_SLUG,
      MKT_PREMIUM_SLUG,
      TEMPLATES_SLUG,
      MOTION_SLUG,
    ],
  },
  {
    id: "identity",
    label: "هوية وتصميم",
    words: ["هوية", "لوجو", "شعار", "تصميم", "براندنج"],
    candidates: [LOGO_SLUG, SOCIAL_SLUG, MOTION_SLUG, TEMPLATES_SLUG, PHOTOS_SLUG],
  },
  {
    id: "automation",
    label: "أتمتة وذكاء اصطناعي",
    words: ["أتمتة", "اتمتة", "ذكاء", "ai", "شات بوت", "رد تلقائي"],
    candidates: [AI_SLUG, CHATGPT_SLUG, CLAUDE_SLUG, STORE_SLUG, BOOKING_SLUG],
  },
];

export interface BudgetOption {
  id: string;
  label: string;
  /** الحد الأدنى للنطاق، null لو مفيش حد أدنى */
  min: number | null;
  /** الحد الأعلى للنطاق، null لو مفتوح أو مش محدد */
  max: number | null;
  words: string[];
}

export const BUDGETS: BudgetOption[] = [
  { id: "under2000", label: "أقل من 2000", min: null, max: 2000, words: ["أقل من 2000", "اقل من 2000", "2000"] },
  { id: "2000-5000", label: "2000-5000", min: 2000, max: 5000, words: ["2000-5000", "5000"] },
  { id: "5000-10000", label: "5000-10000", min: 5000, max: 10000, words: ["5000-10000", "10000"] },
  { id: "over10000", label: "أكتر من 10000", min: 10000, max: null, words: ["أكتر من 10000", "اكتر من 10000", "أكتر", "اكتر"] },
  { id: "unknown", label: "لسه مش محدد", min: null, max: null, words: ["مش محدد", "مش عارف", "لسه"] },
];

/* ------------------------------------------------------------------ */
/* الترشيح                                                             */
/* ------------------------------------------------------------------ */

/**
 * سطر «ليه دي مناسبة ليك» لكل منتج معروف — وصف نوعي لطبيعة الخدمة بس،
 * من غير أرقام أو مزايا مخترعة. أي منتج مش في القائمة بياخد أول جملة
 * من وصفه القصير الحقيقي في الكتالوج.
 */
const WHY_LINES: Record<string, string> = {
  [STORE_SLUG]: "متجرك الخاص بطلبات على واتساب، تبيع من غير ما تعتمد على صفحات السوشيال بس",
  [MENU_SLUG]: "منيو ديجيتال بـ QR يسهل على العميل يطلب ويشوف أصنافك بسرعة",
  [BIZ48_SLUG]: "حضور أونلاين سريع لنشاطك لو عايز تبدأ من غير ما تستنى كتير",
  [BOOKING_SLUG]: "نظام حجز منظم للمواعيد بدل اللخبطة في الرسائل والمكالمات",
  [LOGO_SLUG]: "لوجو وهوية بصرية تخلي شكلك ثابت ومحترف قدام العميل",
  [MOTION_SLUG]: "فيديو موشن يلفت النظر لافتتاح أو إعلان خدمة جديدة",
  [PHOTOS_SLUG]: "صور منتجات احترافية تخلي منتجك يتباع أحسن أونلاين",
  [MKT_BASIC_SLUG]: "بداية منظمة للتسويق وإدارة صفحاتك بسعر شهري ثابت",
  [MKT_PRO_SLUG]: "تسويق أوسع لو نشاطك شغال وعايز تزود الوصول والطلبات",
  [MKT_PREMIUM_SLUG]: "أعلى مستوى تسويق عندنا لو عايز دفع قوي ومستمر",
  [TEMPLATES_SLUG]: "قوالب بوست جاهزة تختصر وقت تصميم محتوى المطعم",
  [CHATGPT_SLUG]: "اشتراك ChatGPT Plus لو بتستخدمه في شغلك اليومي",
  [CLAUDE_SLUG]: "اشتراك Claude Plus لو بتفضل أسلوبه في الكتابة والتحليل",
  [SOCIAL_SLUG]: "تصميمات سوشيال جاهزة للنشر تخلي صفحتك شكلها محترف",
  [REELS_SLUG]: "مونتاج ريلز يخلي فيديوهاتك جاهزة للنشر بشكل يجذب",
  [AI_SLUG]: "فريق ذكاء اصطناعي يساعدك في الرد والمتابعة وتنظيم الشغل",
  [BUNDLE_START_SLUG]: "متجر وتسويق مع بعض في باقة واحدة بدل ما تشتري كل حاجة لوحدها",
  [BUNDLE_LAUNCH_SLUG]: "متجر ومحتوى سوشيال وريلز في باقة انطلاقة واحدة",
  [BUNDLE_GROWTH_SLUG]: "متجر مع تسويق احترافي لو عايز نمو أسرع",
  [BUNDLE_EXPAND_SLUG]: "متجر مع أعلى باقة تسويق لو عايز توسع بقوة",
};

export function whyLine(product: Product): string {
  const known = WHY_LINES[product.slug];
  if (known) return known;
  const firstSentence = product.short_description?.split(/[.!؟\n]/)[0]?.trim();
  return firstSentence || "من خدمات Pixo المتاحة في المتجر";
}

export interface Recommendation {
  product: Product;
  why: string;
  /** السعر داخل نطاق الميزانية المختار، أو الميزانية مش محددة */
  withinBudget: boolean;
}

/**
 * بيرشح 2-3 منتجات حقيقية حسب نوع النشاط والاحتياج والميزانية.
 * الترتيب: ملاءمة الاحتياج أولاً، وبعده دفعة نوع النشاط، وبعده
 * قرب السعر من الميزانية. المنتجات اللي مش في الكتالوج بتتشال.
 */
export function recommend(
  type: BusinessTypeOption,
  need: NeedOption,
  budget: BudgetOption,
  bySlug: Map<string, Product>
): Recommendation[] {
  const scored: Array<{ product: Product; score: number }> = [];
  const seen = new Set<string>();

  const consider = (slug: string, baseScore: number) => {
    if (seen.has(slug)) return;
    const product = bySlug.get(slug);
    if (!product) return;
    seen.add(slug);
    let score = baseScore;
    const boostIdx = type.boost.indexOf(slug);
    if (boostIdx >= 0) score += 45 - boostIdx * 8;
    if (budget.max !== null) {
      if (product.price <= budget.max) score += 30;
      else score -= Math.min(45, ((product.price - budget.max) / budget.max) * 40);
    }
    if (budget.min !== null && product.price < budget.min * 0.4) score -= 5;
    scored.push({ product, score });
  };

  need.candidates.forEach((slug, i) => consider(slug, 100 - i * 10));
  // منتجات نوع النشاط اللي مش في قائمة الاحتياج تدخل بدرجة أقل،
  // عشان المطعم مثلاً يشوف المنيو حتى لو احتياجه تسويق
  type.boost.forEach((slug, i) => consider(slug, 55 - i * 8));

  scored.sort((a, b) => b.score - a.score || a.product.price - b.product.price);
  return scored.slice(0, 3).map(({ product }) => ({
    product,
    why: whyLine(product),
    withinBudget: budget.max === null || product.price <= budget.max,
  }));
}

/* ------------------------------------------------------------------ */
/* التجديد الشهري والإجماليات — نفس منطق BundleBuilder                 */
/* ------------------------------------------------------------------ */

/** رسوم الدعم الشهري لمنتج الذكاء الاصطناعي، من details.monthly_fee في الكتالوج */
export function monthlyFee(product: Product): number {
  const fee = (product.details as { monthly_fee?: unknown } | null)?.monthly_fee;
  return typeof fee === "number" && fee > 0 ? fee : 0;
}

export interface RenewalInfo {
  /** التجديد الشهري المعروف من الكتالوج، صفر لو مفيش تجديد */
  amount: number;
  /** true لو المنتج المفروض ليه تجديد بس مش قابل للاشتقاق من الكتالوج */
  unknown: boolean;
}

/**
 * تجديد منتج واحد:
 * - باقة مجمعة: مجموع أسعار مكوّناتها الاشتراكية (باقة التسويق اللي جواها).
 *   لو مكوّن مش موجود في الكتالوج، التجديد غير معروف وبنقول كده.
 * - منتج الذكاء الاصطناعي: details.monthly_fee.
 * - اشتراك شهري: سعره نفسه.
 * - غير كده: مفيش تجديد.
 */
export function productRenewal(product: Product, bySlug: Map<string, Product>): RenewalInfo {
  const components = BUNDLE_COMPONENTS[product.slug];
  if (components) {
    let amount = 0;
    for (const slug of components) {
      const comp = bySlug.get(slug);
      if (!comp) return { amount: 0, unknown: true };
      if (comp.delivery_type === "subscription") amount += comp.price;
    }
    return { amount, unknown: false };
  }
  if (product.slug === AI_SLUG) {
    const fee = monthlyFee(product);
    return { amount: fee, unknown: fee <= 0 };
  }
  if (product.delivery_type === "subscription") {
    return { amount: product.price, unknown: false };
  }
  return { amount: 0, unknown: false };
}

export interface CartTotals {
  /** المستحق الآن: مرة واحدة + أول شهر من أي اشتراك أو باقة */
  dueNow: number;
  /** إجمالي التجديد الشهري المعروف */
  renewalTotal: number;
  renewalLines: Array<{ label: string; amount: number }>;
  /** أسماء منتجات تجديدها مش معروف من الكتالوج، عشان نقول كده بصراحة */
  unknownRenewalNames: string[];
}

export function computeCartTotals(
  cart: Product[],
  bySlug: Map<string, Product>
): CartTotals {
  let dueNow = 0;
  const renewalLines: Array<{ label: string; amount: number }> = [];
  const unknownRenewalNames: string[] = [];
  for (const p of cart) {
    dueNow += p.price;
    const renewal = productRenewal(p, bySlug);
    if (renewal.unknown) {
      unknownRenewalNames.push(p.name);
    } else if (renewal.amount > 0) {
      const label = BUNDLE_COMPONENTS[p.slug]
        ? `${p.name} — تجديد التسويق الشهري`
        : p.slug === AI_SLUG
          ? `${p.name} — دعم شهري`
          : `${p.name} — تجديد شهري`;
      renewalLines.push({ label, amount: renewal.amount });
    }
  }
  return {
    dueNow,
    renewalTotal: renewalLines.reduce((sum, line) => sum + line.amount, 0),
    renewalLines,
    unknownRenewalNames,
  };
}

/** ملحوظة سعر قصيرة تحت اسم المنتج، من طبيعة المنتج الحقيقية */
export function priceNote(product: Product, bySlug: Map<string, Product>): string | null {
  if (BUNDLE_COMPONENTS[product.slug]) {
    const renewal = productRenewal(product, bySlug);
    if (renewal.unknown) return "التجديد الشهري هنأكدهولك على واتساب";
    if (renewal.amount > 0) return "شاملة أول شهر تسويق، والتجديد شهري بعد كده";
    return "دفعة واحدة من غير تجديد شهري";
  }
  if (product.slug === AI_SLUG) {
    const fee = monthlyFee(product);
    return fee > 0 ? "إعداد مرة واحدة + دعم شهري" : "إعداد مرة واحدة";
  }
  if (product.delivery_type === "subscription") return "شهرياً، وأول شهر مستحق الآن";
  return null;
}

/**
 * إضافة منتج لعرض السعر من غير حساب أي خدمة مرتين (نفس قواعد BundleBuilder):
 * - باقة مجمعة بتشيل مكوّناتها لو كانت مضافة لوحدها، وبتستبدل أي باقة
 *   تانية بتشاركها مكوّن.
 * - خدمة موجودة أصلاً جوه باقة في العرض مش بتتضاف، وبنرجع تنبيه.
 */
export function addToCart(
  cartSlugs: string[],
  slug: string,
  bySlug: Map<string, Product>
): { cart: string[]; notice: string | null; added: boolean } {
  const product = bySlug.get(slug);
  if (!product) return { cart: cartSlugs, notice: null, added: false };
  if (cartSlugs.includes(slug)) {
    return { cart: cartSlugs, notice: `«${product.name}» موجودة أصلاً في عرض السعر بتاعك.`, added: false };
  }

  const components = BUNDLE_COMPONENTS[slug];
  if (components) {
    const notes: string[] = [];
    let next = [...cartSlugs];
    for (const existing of cartSlugs) {
      const existingComponents = BUNDLE_COMPONENTS[existing];
      if (
        existingComponents &&
        existingComponents.some((s) => components.includes(s))
      ) {
        next = next.filter((s) => s !== existing);
        notes.push(
          `شيلنا باقة «${bySlug.get(existing)?.name ?? existing}» لأن الباقتين فيهم نفس الخدمة، عشان متدفعش تمنها مرتين.`
        );
      }
    }
    const replaced = components.filter((s) => next.includes(s));
    if (replaced.length > 0) {
      next = next.filter((s) => !components.includes(s));
      notes.push(
        `استبدلنا ${replaced
          .map((s) => `«${bySlug.get(s)?.name ?? s}»`)
          .join(" و")} بالباقة عشان متدفعش تمن نفس الخدمة مرتين.`
      );
    }
    return { cart: [...next, slug], notice: notes.join(" ") || null, added: true };
  }

  const owner = cartSlugs.find((s) => BUNDLE_COMPONENTS[s]?.includes(slug));
  if (owner) {
    return {
      cart: cartSlugs,
      notice: `الخدمة دي موجودة أصلاً داخل باقة «${bySlug.get(owner)?.name ?? owner}» اللي في عرض السعر، فمش هنضيفها لوحدها عشان متدفعش تمنها مرتين.`,
      added: false,
    };
  }
  return { cart: [...cartSlugs, slug], notice: null, added: true };
}

/* ------------------------------------------------------------------ */
/* رقم الموبايل المصري                                                 */
/* ------------------------------------------------------------------ */

/**
 * توحيد رقم موبايل مصري لصيغة 01xxxxxxxxx:
 * أرقام عربية مشرقية وفارسية بتتحول للاتينية، وبادئة +20 أو 0020 أو 20
 * بتتشال. نفس منطق normalizeEgyptianMobile في lib/validation على السيرفر.
 */
export function normalizeMobile(raw: string): string {
  let s = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-()]/g, "");
  if (s.startsWith("+20")) s = `0${s.slice(3)}`;
  else if (s.startsWith("0020")) s = `0${s.slice(4)}`;
  else if (s.startsWith("20") && s.length === 12) s = `0${s.slice(2)}`;
  return s;
}

export function isValidMobile(raw: string): boolean {
  return /^01[0125]\d{8}$/.test(normalizeMobile(raw));
}
