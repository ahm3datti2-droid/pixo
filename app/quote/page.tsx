import type { Metadata } from "next";
import { fetchProducts } from "@/lib/data";
import { pageSeo } from "@/lib/seo";
import { getAdminClient } from "@/lib/supabase-admin";
import { checkCoupon } from "@/lib/validation";
import type { Product } from "@/lib/types";
import QuoteView, { type QuoteData } from "@/components/QuoteView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...pageSeo("/quote"),
  title: "عرض سعر",
  description: "عرض سعر جاهز للطباعة أو الحفظ PDF للخدمات اللي اخترتها من Pixo، بأسعار الكتالوج الحالية.",
};

function parseItemsParam(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => {
      try {
        return decodeURIComponent(s.trim());
      } catch {
        return s.trim();
      }
    })
    .filter(Boolean);
}

/** مكوّنات الباقات المجمعة — عشان عرض السعر مبيحسبش نفس الخدمة مرتين */
const BUNDLE_COMPONENTS: Record<string, string[]> = {
  "باقة-البداية-الكاملة-متجر-تسويق": ["متجر-إلكتروني-بطلب-على-واتساب", "باقة-تسويق-basic"],
  "باقة-الانطلاقة": ["متجر-إلكتروني-بطلب-على-واتساب", "تصميمات-سوشيال-ميديا", "مونتاج-ريلز"],
  "باقة-النمو": ["متجر-إلكتروني-بطلب-على-واتساب", "باقة-تسويق-professional"],
  "باقة-التوسع": ["متجر-إلكتروني-بطلب-على-واتساب", "باقة-تسويق-premium"],
};

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ items?: string; coupon?: string }>;
}) {
  const { items: itemsRaw, coupon: couponRaw } = await searchParams;
  const slugs = [...new Set(parseItemsParam(itemsRaw))];
  const couponCode = couponRaw?.trim() || null;

  const products = await fetchProducts();
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  // تنضيف التعارضات: باقة مختارة تلغي مكوّناتها المنفصلة، وباقتين بيتشاركوا مكوّن مبيتجمعوش
  const chosen: Product[] = [];
  const covered = new Set<string>();
  for (const slug of slugs) {
    const product = bySlug.get(slug);
    if (!product || covered.has(slug)) continue;
    const components = BUNDLE_COMPONENTS[slug];
    if (components && components.some((c) => covered.has(c))) continue;
    chosen.push(product);
    covered.add(slug);
    components?.forEach((c) => covered.add(c));
  }

  const items = chosen.map((p) => ({
    name: p.name,
    slug: p.slug,
    price: p.price,
    shortDescription: p.short_description,
    note:
      p.delivery_type === "subscription"
        ? "اشتراك شهري — أول شهر مستحق الآن، والتجديد بالسعر الشهري دون تجديد تلقائي"
        : BUNDLE_COMPONENTS[p.slug]
          ? "باقة مجمعة بسعر واحد"
          : p.details?.monthly_fee
            ? "رسوم إعداد مرة واحدة، والدعم الشهري منفصل تحت"
            : null,
  }));

  // المستحق الآن = مجموع الأسعار (أول شهر تسويق والباقة كاملة وإعداد AI)
  const subtotal = items.reduce((sum, i) => sum + i.price, 0);

  // التجديد الشهري منفصل: اشتراكات التسويق، تجديد تسويق الباقات، دعم AI الشهري
  const monthlyItems: { name: string; price: number }[] = [];
  for (const p of chosen) {
    if (p.delivery_type === "subscription") {
      monthlyItems.push({ name: `تجديد ${p.name}`, price: p.price });
    }
    for (const componentSlug of BUNDLE_COMPONENTS[p.slug] ?? []) {
      const component = bySlug.get(componentSlug);
      if (component?.delivery_type === "subscription") {
        monthlyItems.push({ name: `تجديد التسويق بعد الشهر الأول (${component.name})`, price: component.price });
      }
    }
    if (p.details?.monthly_fee) {
      monthlyItems.push({ name: `الدعم الفني الشهري (${p.name})`, price: p.details.monthly_fee });
    }
  }
  const monthlyTotal = monthlyItems.reduce((sum, i) => sum + i.price, 0);

  let discount = 0;
  let total = subtotal;
  let appliedCoupon: string | null = null;
  let couponNote: string | null = null;

  if (couponCode && subtotal > 0) {
    const admin = getAdminClient();
    if (!admin) {
      couponNote = `الكوبون ${couponCode} هيتأكد عند الطلب، فالخصم مش محسوب في عرض السعر ده.`;
    } else {
      const check = await checkCoupon(admin, couponCode, subtotal);
      if (check.valid) {
        discount = check.discount;
        total = check.total;
        appliedCoupon = check.code ?? couponCode;
      } else {
        couponNote = `الكوبون ${couponCode} مش صالح على الباقة دي (${check.error ?? "الكوبون غير صالح"})، فالإجمالي من غير خصم.`;
      }
    }
  }

  const bundleParts = [`items=${items.map((i) => encodeURIComponent(i.slug)).join(",")}`];
  if (appliedCoupon) bundleParts.push(`coupon=${encodeURIComponent(appliedCoupon)}`);

  const quote: QuoteData = {
    items,
    subtotal,
    discount,
    total,
    monthlyItems,
    monthlyTotal,
    couponCode: appliedCoupon,
    couponNote,
    bundleHref: items.length > 0 ? `/bundle?${bundleParts.join("&")}` : "/bundle",
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-14">
      <h1 className="font-heading text-3xl font-extrabold text-ink print:hidden dark:text-white">عرض سعر</h1>
      <p className="mt-2 text-secondary print:hidden dark:text-slate-400">
        راجع الخدمات والأسعار، واكتب اسمك لو حابب يظهر في المستند، وبعدين احفظه PDF أو اطبعه.
      </p>
      <div className="mt-8">
        <QuoteView quote={quote} />
      </div>
    </div>
  );
}
