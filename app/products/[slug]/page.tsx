import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchProductBySlug, fetchProducts } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import ProductDetails from "@/components/ProductDetails";
import PixelEvent from "@/components/PixelEvent";
import { CASE_STUDIES } from "@/lib/case-studies";

/**
 * منتجات مكملة معروفة لكل منتج (بالـslug) — بتتقدم على منتجات نفس
 * التصنيف. ملحوظة: lib/product-relations.ts خاص بحفظ صور وباقات
 * المنتج في الأدمن، مش بعلاقات العرض، فالعلاقات هنا.
 */
const COMPLEMENT_SLUGS: Record<string, string[]> = {
  "متجر-إلكتروني-بطلب-على-واتساب": ["صور-منتجات-احترافية-بالذكاء-الاصطناعي", "باقة-تسويق-basic", "لوجو-وهوية-بصرية"],
  "منيو-ديجيتال-qr-للمطاعم-والكافيهات": ["30-قالب-بوست-جاهز-للمطاعم", "باقة-تسويق-basic", "فيديو-موشن-جرافيك-لافتتاح-محل"],
  "نظام-حجز-للعيادات-والصالونات": ["باقة-تسويق-basic", "لوجو-وهوية-بصرية"],
  "لوجو-وهوية-بصرية": ["متجر-إلكتروني-بطلب-على-واتساب", "باقة-تسويق-basic"],
  "فيديو-موشن-جرافيك-لافتتاح-محل": ["باقة-تسويق-basic", "لوجو-وهوية-بصرية"],
  "صور-منتجات-احترافية-بالذكاء-الاصطناعي": ["متجر-إلكتروني-بطلب-على-واتساب", "باقة-تسويق-basic"],
  "بيزنسك-أونلاين-في-48-ساعة": ["متجر-إلكتروني-بطلب-على-واتساب", "باقة-تسويق-basic"],
  "باقة-البداية-الكاملة-متجر-تسويق": ["صور-منتجات-احترافية-بالذكاء-الاصطناعي", "لوجو-وهوية-بصرية"],
};

/** أمثلة حقيقية من سابقة الأعمال ذات صلة مباشرة بالمنتج */
const WORK_SLUGS_BY_PRODUCT: Record<string, string[]> = {
  "متجر-إلكتروني-بطلب-على-واتساب": ["ezz-gallery", "al-hakamdar", "mekkawy"],
  "باقة-البداية-الكاملة-متجر-تسويق": ["ezz-gallery", "al-hakamdar", "mekkawy"],
  "عرض-البلاك-فرايدي": ["ezz-gallery", "al-hakamdar", "mekkawy"],
  "نظام-حجز-للعيادات-والصالونات": ["heba-ramadan"],
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(decodeURIComponent(slug));
  if (!product) return { title: "المنتج غير موجود" };
  const path = `/products/${encodeURIComponent(product.slug)}`;
  return {
    title: product.name,
    description: product.short_description,
    alternates: { canonical: path },
    openGraph: {
      title: `${product.name} | Pixo`,
      description: product.short_description,
      type: "website",
      url: path,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await fetchProductBySlug(decodeURIComponent(slug));
  if (!product) notFound();

  const all = await fetchProducts();
  const settings = await getSettings();
  const others = all.filter((p) => p.id !== product.id);
  const complements = (COMPLEMENT_SLUGS[product.slug] ?? [])
    .map((slug) => others.find((p) => p.slug === slug))
    .filter((p): p is (typeof others)[number] => Boolean(p));
  const sameCategory = others.filter(
    (p) => !complements.some((c) => c.id === p.id) && (p.category_id === product.category_id || p.category_name === product.category_name)
  );
  const related = [...complements, ...sameCategory].slice(0, 3);

  // أمثلة الشغل الحقيقي: مطابقة مباشرة بالمنتج، وإلا متاجر حقيقية
  // لمنتجات الأنظمة والمواقع، وإلا فاضية وبيظهر رابط سابقة الأعمال العام
  const workSlugs =
    WORK_SLUGS_BY_PRODUCT[product.slug] ??
    (product.category_name?.includes("أنظمة") ? ["ezz-gallery", "al-hakamdar", "mekkawy"] : []);
  const works = workSlugs
    .map((slug) => CASE_STUDIES.find((c) => c.slug === slug))
    .filter((c): c is (typeof CASE_STUDIES)[number] => Boolean(c));

  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://pixo.vercel.app";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description,
    url: `${base}/products/${encodeURIComponent(product.slug)}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: product.price,
      availability: "https://schema.org/InStock",
    },
  };

  // مسافة سفلية للموبايل (pb) عشان المحتوى ما يتغطاش بشريط الطلب الثابت + شريط التنقل
  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 pb-[calc(9rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-14 md:pb-14">
      <PixelEvent
        event="ViewContent"
        params={{ content_ids: [product.slug], content_name: product.name, content_type: "product", value: product.price, currency: "EGP" }}
      />
      {/* تهريب < في JSON-LD (L-1): اسم/وصف المنتج جايين من قاعدة البيانات،
          وJSON.stringify لوحده مش بيهرّب </script> — من غير التهريب ده اسم
          منتج خبيث كان ممكن يكسر وسم السكربت وينفّذ كود. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductDetails product={product} related={related} works={works} whatsappNumber={settings.whatsapp_number} />
    </div>
  );
}
