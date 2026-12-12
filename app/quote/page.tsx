import type { Metadata } from "next";
import { fetchProducts } from "@/lib/data";
import { pageSeo } from "@/lib/seo";
import { getAdminClient } from "@/lib/supabase-admin";
import { checkCoupon } from "@/lib/validation";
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
  const items = slugs
    .map((slug) => bySlug.get(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => ({
      name: p.name,
      slug: p.slug,
      price: p.price,
      shortDescription: p.short_description,
    }));

  const subtotal = items.reduce((sum, i) => sum + i.price, 0);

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
