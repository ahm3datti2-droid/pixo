import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchProductBySlug, fetchProducts } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import ProductDetails from "@/components/ProductDetails";
import PixelEvent from "@/components/PixelEvent";
import { CASE_STUDIES } from "@/lib/case-studies";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, breadcrumbSchema, pageSeo, serviceSchema } from "@/lib/seo";

/**
 * منتجات مكملة معروفة لكل منتج (بالـslug) — بتتقدم على منتجات نفس
 * التصنيف. ملحوظة: lib/product-relations.ts خاص بحفظ صور وباقات
 * المنتج في الأدمن، مش بعلاقات العرض، فالعلاقات هنا.
 */
const COMPLEMENT_SLUGS: Record<string, string[]> = {
  "متجر-إلكتروني-بطلب-على-واتساب": ["متجر-إلكتروني-احترافي", "صور-منتجات-احترافية-بالذكاء-الاصطناعي", "باقة-تسويق-basic"],
  "متجر-إلكتروني-احترافي": ["صور-منتجات-احترافية-بالذكاء-الاصطناعي", "باقة-تسويق-professional", "لوجو-وهوية-بصرية"],
  "تصميم-مواقع-الشركات": ["لوجو-وهوية-بصرية", "باقة-تسويق-basic", "متجر-إلكتروني-احترافي"],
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
  "متجر-إلكتروني-احترافي": ["ezz-gallery", "al-hakamdar", "mekkawy"],
  "تصميم-مواقع-الشركات": ["ismailiahub", "urbano", "tel-kebir"],
  "باقة-البداية-الكاملة-متجر-تسويق": ["ezz-gallery", "al-hakamdar", "mekkawy"],
  "عرض-البلاك-فرايدي": ["ezz-gallery", "al-hakamdar", "mekkawy"],
  "نظام-حجز-للعيادات-والصالونات": ["heba-ramadan"],
};

export const revalidate = 300;

export async function generateStaticParams() {
  const products = await fetchProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(decodeURIComponent(slug));
  if (!product) return { title: "المنتج غير موجود" };
  const path = `/products/${encodeURIComponent(product.slug)}`;
  return pageSeo(path, {
    title: product.name,
    description: product.short_description,
    image: product.images[0]?.url,
    imageAlt: product.name,
  });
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

  const productPath = `/products/${encodeURIComponent(product.slug)}`;
  // الخدمات تاخد Service schema، والمنتجات الرقمية والاشتراكات Product.
  // منتج عرض السعر (سعر صفر) مالوش Offer بسعر في البيانات المنظمة.
  const productSchema =
    product.delivery_type === "service"
      ? serviceSchema({
          name: product.name,
          description: product.short_description,
          path: productPath,
          serviceType: product.category_name || product.name,
          price: product.price,
        })
      : {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.short_description,
          url: absoluteUrl(productPath),
          brand: { "@type": "Brand", name: "Pixo" },
          ...(product.images[0]?.url ? { image: absoluteUrl(product.images[0].url) } : {}),
          ...(product.price > 0
            ? {
                offers: {
                  "@type": "Offer",
                  priceCurrency: "EGP",
                  price: product.price,
                  url: absoluteUrl(productPath),
                  availability: "https://schema.org/InStock",
                },
              }
            : {}),
        };

  // مسافة سفلية للموبايل (pb) عشان المحتوى ما يتغطاش بشريط الطلب الثابت + شريط التنقل
  return (
    <>
      {/* شريط علوي غامق: مسار التنقل ومربعات البكسل */}
      <section className="relative overflow-hidden bg-[#0B0B14]">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_130%_at_88%_0%,rgba(108,77,255,0.5),transparent_65%),radial-gradient(ellipse_40%_120%_at_5%_120%,rgba(0,207,240,0.25),transparent_65%),linear-gradient(160deg,#17102e_0%,#0B0B14_60%,#120a2a_100%)]"
          aria-hidden="true"
        />
        <div className="absolute left-6 top-5 grid grid-cols-4 gap-1.5 opacity-70 sm:left-12" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-[#00CFF0]" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-primary" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-[#00CFF0]/50" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-primary/60" />
        </div>
        <div className="relative mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-7 text-sm sm:px-6 sm:py-9">
          <Link href="/" className="glass-icon-dark rounded-full px-4 py-1.5 font-bold text-white transition duration-300 hover:bg-white/15">
            الرئيسية
          </Link>
          <span className="text-white/40" aria-hidden="true">/</span>
          <Link href="/products" className="glass-icon-dark rounded-full px-4 py-1.5 font-bold text-white transition duration-300 hover:bg-white/15">
            كل المنتجات
          </Link>
          {product.category_name && (
            <>
              <span className="text-white/40" aria-hidden="true">/</span>
              <span className="rounded-full bg-gradient-to-l from-primary to-[#00CFF0] px-4 py-1.5 font-bold text-white">
                {product.category_name}
              </span>
            </>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 pb-[calc(9rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-12 md:pb-14">
      <PixelEvent
        event="ViewContent"
        params={{ content_ids: [product.slug], content_name: product.name, content_type: "product", value: product.price, currency: "EGP" }}
      />
      {/* تهريب < في JSON-LD (L-1): اسم/وصف المنتج جايين من قاعدة البيانات،
          وJSON.stringify لوحده مش بيهرّب </script> — من غير التهريب ده اسم
          منتج خبيث كان ممكن يكسر وسم السكربت وينفّذ كود. */}
<JsonLd
        data={[
          productSchema,
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "كل المنتجات", path: "/products" },
            { name: product.name, path: productPath },
          ]),
        ]}
      />
        <ProductDetails product={product} related={related} works={works} whatsappNumber={settings.whatsapp_number} />
      </div>
    </>
  );
}
