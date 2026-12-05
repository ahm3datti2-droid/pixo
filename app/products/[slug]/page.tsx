import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchProductBySlug, fetchProducts } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import ProductDetails from "@/components/ProductDetails";
import PixelEvent from "@/components/PixelEvent";
import { formatPrice } from "@/lib/utils";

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
  const related = all
    .filter((p) => p.id !== product.id && (p.category_id === product.category_id || p.category_name === product.category_name))
    .slice(0, 3);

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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:pb-10">
      <PixelEvent
        event="ViewContent"
        params={{ content_ids: [product.slug], content_name: product.name, content_type: "product", value: product.price, currency: "EGP" }}
      />
      {/* تهريب < في JSON-LD (L-1): اسم/وصف المنتج جايين من قاعدة البيانات،
          وJSON.stringify لوحده مش بيهرّب </script> — من غير التهريب ده اسم
          منتج خبيث كان ممكن يكسر وسم السكربت وينفّذ كود. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductDetails product={product} related={related} whatsappNumber={settings.whatsapp_number} />
    </div>
  );
}
