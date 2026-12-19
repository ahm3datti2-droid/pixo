import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { fetchCategories, fetchProducts } from "@/lib/data";
import ShopClient from "@/components/ShopClient";
import { pageSeo } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageSeo("/products", {
  title: "خدمات تصميم المواقع والمتاجر الإلكترونية بأسعار مناسبة",
  description:
    "كل خدمات Pixo بأسعار واضحة بالجنيه: تصميم متجر إلكتروني، تصميم موقع لشركة، منيو إلكتروني للمطاعم، هوية بصرية، أنظمة حجز، وباقات تسويق لأصحاب النشاطات في مصر.",
  keywords: ["تصميم مواقع بأسعار مناسبة", "تصميم متجر إلكتروني", "تصميم هوية بصرية"],
});

/** موتيف مربعات البكسل — توقيع Pixo البصري */
function PixelMotif({ className = "" }: { className?: string }) {
  const cells = [
    "bg-[#00CFF0]",
    "bg-white/15",
    "bg-primary",
    "bg-white/10",
    "bg-white/25",
    "bg-[#00CFF0]/60",
    "bg-primary/70",
    "bg-white/10",
    "bg-white/20",
    "bg-[#00CFF0]/40",
    "bg-white/15",
    "bg-primary/50",
  ];
  return (
    <div className={`grid grid-cols-4 gap-1.5 ${className}`} aria-hidden="true">
      {cells.map((c, i) => (
        <span key={i} className={`h-2.5 w-2.5 rounded-[3px] sm:h-3.5 sm:w-3.5 ${c}`} />
      ))}
    </div>
  );
}

export default async function ProductsPage() {
  const [allProducts, categories] = await Promise.all([fetchProducts(), fetchCategories()]);
  // نسخة خفيفة لكروت العرض: من غير الوصف الطويل والتفاصيل والباقات
  const products = allProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    old_price: p.old_price,
    category_id: p.category_id,
    category_name: p.category_name,
    delivery_type: p.delivery_type,
    delivery_time: p.delivery_time,
    short_description: p.short_description,
    badge: p.badge,
    is_new: p.is_new,
    is_featured: p.is_featured,
    highlighted: p.highlighted,
    features: p.features,
    details: p.details?.monthly_fee != null ? { monthly_fee: p.details.monthly_fee } : null,
    images: p.images.slice(0, 1),
  })) as typeof allProducts;

  return (
    <>
      {/* هيرو غامق جريء: بنفسجي عميق، توهج، ومربعات بكسل */}
      <section className="relative overflow-hidden bg-[#0B0B14]">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_85%_0%,rgba(108,77,255,0.55),transparent_65%),radial-gradient(ellipse_50%_70%_at_10%_110%,rgba(0,207,240,0.28),transparent_65%),linear-gradient(160deg,#17102e_0%,#0B0B14_55%,#120a2a_100%)]"
          aria-hidden="true"
        />
        <div
          className="absolute -left-16 top-1/3 h-48 w-48 rounded-full bg-primary/30 blur-2xl sm:-left-24 sm:h-72 sm:w-72 sm:blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[#00CFF0]/20 blur-2xl sm:-right-16 sm:-top-24 sm:h-64 sm:w-64 sm:blur-3xl"
          aria-hidden="true"
        />
        <PixelMotif className="absolute left-4 top-5 opacity-60 sm:left-12 sm:top-8 sm:opacity-80" />
        <PixelMotif className="absolute bottom-8 left-1/3 hidden opacity-50 lg:grid" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-[#00CFF0]/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full px-3.5 py-1 text-xs font-bold text-white sm:px-4 sm:py-1.5 sm:text-sm">
            <span className="h-2 w-2 rounded-[2px] bg-[#00CFF0]" aria-hidden="true" />
            منتجات Pixo
            {products.length > 0 && (
              <span className="text-white/70">— {products.length} منتج جاهز للطلب</span>
            )}
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-extrabold leading-[1.3] text-balance text-white sm:mt-5 sm:text-5xl sm:leading-[1.15] lg:text-6xl">
            كل اللي بيزنسك محتاجه
            <span className="block bg-gradient-to-l from-[#00CFF0] via-violet-300 to-primary bg-clip-text text-transparent">
              في مكان واحد
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:mt-5 sm:text-lg">
            حلول ديجيتال جاهزة وخدمات بأسعار واضحة — اختار اللي يناسب بيزنسك واطلب في دقايق،
            والخدمات اللي سعرها حسب النطاق بنرجع لك فيها بعرض سعر واضح قبل أي التزام.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
            <Link
              href="/bundle"
              className="rounded-full bg-gradient-to-l from-primary to-[#00CFF0] px-5 py-2.5 font-heading text-sm font-extrabold text-white shadow-md shadow-primary/30 transition duration-300 hover:brightness-110 sm:px-7 sm:py-3.5 sm:text-base sm:shadow-xl sm:shadow-primary/40"
            >
              كوّن باقتك ووفر
            </Link>
            <a
              href="#products-grid"
              className="border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-[#00CFF0]/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] rounded-full px-5 py-2.5 font-heading text-sm font-extrabold text-white transition duration-300 hover:bg-white/15 sm:px-7 sm:py-3.5 sm:text-base"
            >
              تصفح المنتجات
            </a>
          </div>
        </div>
      </section>

      <div id="products-grid" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-8 sm:px-6 sm:py-12">
        <Suspense fallback={null}>
          <ShopClient products={products} categories={categories} />
        </Suspense>
      </div>
    </>
  );
}
