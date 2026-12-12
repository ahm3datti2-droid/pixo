import Link from "next/link";
import type { Product } from "@/lib/types";
import { DELIVERY_TYPE_LABELS, formatPrice } from "@/lib/utils";
import ProductVisual from "./ProductVisual";

export default function ProductCard({ product }: { product: Product }) {
  const discount =
    product.old_price && product.old_price > product.price
      ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
      : 0;
  const productHref = `/products/${encodeURIComponent(product.slug)}`;
  const checkoutHref = `/checkout/${encodeURIComponent(product.slug)}`;

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_2px_24px_-8px_rgba(20,20,25,0.10)] transition-all duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-[0_20px_48px_-16px_rgba(108,77,255,0.30)] dark:bg-white/5 dark:shadow-[0_2px_24px_-8px_rgba(0,0,0,0.5)] ${
        product.highlighted
          ? "border-2 border-primary/70 shadow-[0_8px_36px_-12px_rgba(108,77,255,0.45)] dark:border-primary/80"
          : "border border-line dark:border-white/10"
      }`}
    >
      <div className="relative overflow-hidden bg-mist dark:bg-white/5">
        <Link href={productHref} aria-label={product.name} className="block">
          <ProductVisual
            product={product}
            className="aspect-[4/3] w-full transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
          />
        </Link>
        {(discount > 0 || product.badge || product.is_new) && (
          <span className="pointer-events-none absolute right-3 top-3 flex flex-wrap gap-1.5">
            {discount > 0 && (
              <span className="rounded-full border border-white/50 bg-white/80 px-2.5 py-1 text-xs font-bold text-primary shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-night/70 dark:text-violet-300">
                خصم {discount}%
              </span>
            )}
            {product.badge && (
              <span className="rounded-full border border-white/40 bg-primary/90 px-2.5 py-1 text-xs font-bold text-white shadow-sm backdrop-blur-md">
                {product.badge}
              </span>
            )}
            {product.is_new && (
              <span className="rounded-full border border-white/40 bg-accent/90 px-2.5 py-1 text-xs font-bold text-night shadow-sm backdrop-blur-md">
                جديد
              </span>
            )}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-primary-light px-2.5 py-1 font-bold text-primary dark:bg-primary/20 dark:text-violet-300">
            {product.category_name ?? "عام"}
          </span>
          <span className="text-secondary dark:text-slate-400">{DELIVERY_TYPE_LABELS[product.delivery_type]}</span>
        </div>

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

        {product.delivery_time && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-secondary dark:text-slate-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0 text-primary dark:text-violet-300"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            التسليم: {product.delivery_time}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 border-t border-line pt-4 dark:border-white/10">
            <span className="font-heading text-2xl font-extrabold text-ink dark:text-white">
              {formatPrice(product.price)}
              {product.delivery_type === "subscription" && (
                <span className="text-xs font-medium text-secondary dark:text-slate-400"> / شهرياً</span>
              )}
            </span>
            {product.old_price && product.old_price > product.price && (
              <span className="text-sm text-secondary line-through dark:text-slate-500">
                {formatPrice(product.old_price)}
              </span>
            )}
          </div>

          <div className="mt-4 flex gap-2.5">
            <Link
              href={checkoutHref}
              className="flex-1 rounded-full bg-primary px-4 py-3 text-center text-sm font-bold text-white shadow-lg shadow-primary/25 transition-all duration-300 hover:bg-primary-dark motion-safe:hover:-translate-y-0.5"
            >
              اطلب الآن
            </Link>
            <Link
              href={productHref}
              className="flex-1 rounded-full border border-line bg-white px-4 py-3 text-center text-sm font-bold text-ink transition-all duration-300 hover:border-primary/50 hover:text-primary motion-safe:hover:-translate-y-0.5 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-primary/60 dark:hover:text-violet-300"
            >
              عرض التفاصيل
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
