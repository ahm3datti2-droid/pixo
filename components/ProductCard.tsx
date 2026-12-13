import Link from "next/link";
import type { Product } from "@/lib/types";
import { DELIVERY_TYPE_LABELS, formatPrice } from "@/lib/utils";
import ProductVisual from "./ProductVisual";

/**
 * كارت منتج زجاجي: بانر حقيقي كامل (4/3، object-contain على خلفية
 * فاتحة، من غير قص أو زوم)، سعر واحد بأرقام لاتينية، زر طلب أساسي
 * ورابط تفاصيل، وارتفاعات متساوية مع محاذاة السعر والأزرار تحت.
 * بادج واحد بس، وللخصم الحقيقي فقط.
 */
export default function ProductCard({ product }: { product: Product }) {
  const discount =
    product.old_price && product.old_price > product.price
      ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
      : 0;
  const productHref = `/products/${encodeURIComponent(product.slug)}`;
  const checkoutHref = `/checkout/${encodeURIComponent(product.slug)}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-white/70 bg-white/75 shadow-[0_10px_36px_-18px_rgba(16,16,24,0.28)] backdrop-blur-xl transition duration-300 motion-safe:hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_24px_48px_-20px_rgba(108,77,255,0.45)] dark:border-white/10 dark:bg-white/[0.06] dark:shadow-[0_10px_36px_-18px_rgba(0,0,0,0.8)] dark:hover:border-primary/50">
      <div className="relative bg-[#F6F2FF]">
        <Link href={productHref} aria-label={product.name} className="block">
          <ProductVisual product={product} className="aspect-[4/3] w-full" />
        </Link>
        {discount > 0 && (
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-gradient-to-l from-primary to-[#00CFF0] px-3 py-1 text-xs font-extrabold text-white shadow-lg shadow-primary/30">
            خصم {discount}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p>
          <span className="glass-icon inline-block rounded-full px-3 py-1 text-xs font-bold text-primary dark:text-violet-200">
            {product.category_name ?? "عام"}
          </span>
        </p>

        <h3 className="mt-3 font-heading text-lg font-bold leading-snug text-ink dark:text-white">
          <Link
            href={productHref}
            className="transition-colors duration-300 hover:text-primary dark:hover:text-violet-300"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-secondary dark:text-slate-400">
          {product.short_description}
        </p>

        <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-secondary dark:text-slate-400">
          <span className="glass-icon flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-primary dark:text-violet-200">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </span>
          {product.delivery_time
            ? `التسليم: ${product.delivery_time}`
            : DELIVERY_TYPE_LABELS[product.delivery_type]}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 border-t border-line/80 pt-4 dark:border-white/10">
            <span className="font-heading text-2xl font-extrabold text-ink dark:text-white">
              {formatPrice(product.price)}
              {product.delivery_type === "subscription" && (
                <span className="text-xs font-medium text-secondary dark:text-slate-400"> / شهرياً</span>
              )}
            </span>
            {discount > 0 && product.old_price && (
              <span className="text-sm text-secondary line-through dark:text-slate-500">
                {formatPrice(product.old_price)}
              </span>
            )}
          </div>

          <div className="mt-4 flex items-stretch gap-2.5">
            <Link
              href={checkoutHref}
              className="flex flex-1 items-center justify-center rounded-full bg-gradient-to-l from-primary to-primary-dark px-4 py-3 text-center text-sm font-extrabold text-white shadow-lg shadow-primary/30 transition duration-300 hover:shadow-primary/45 hover:brightness-110"
            >
              اطلب الآن
            </Link>
            <Link
              href={productHref}
              className="glass-icon flex items-center justify-center rounded-full px-4 py-3 text-center text-sm font-extrabold text-primary transition duration-300 hover:text-primary-dark dark:text-violet-200 dark:hover:text-white"
            >
              التفاصيل
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
