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
    <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-white transition-shadow duration-300 hover:shadow-[0_16px_40px_-20px_rgba(108,77,255,0.35)] dark:border-white/10 dark:bg-white/5 dark:hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.7)]">
      <div className="relative bg-[#F6F2FF]">
        <Link href={productHref} aria-label={product.name} className="block">
          <ProductVisual product={product} className="aspect-[4/3] w-full" />
        </Link>
        {discount > 0 && (
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-white shadow-sm">
            خصم {discount}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold text-primary dark:text-violet-300">
          {product.category_name ?? "عام"}
        </p>

        <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-ink dark:text-white">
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
          {product.delivery_time
            ? `التسليم: ${product.delivery_time}`
            : DELIVERY_TYPE_LABELS[product.delivery_type]}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 border-t border-line pt-4 dark:border-white/10">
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

          <Link
            href={checkoutHref}
            className="mt-4 block rounded-full bg-primary px-4 py-3 text-center text-sm font-bold text-white transition-colors duration-300 hover:bg-primary-dark"
          >
            اطلب الآن
          </Link>
          <Link
            href={productHref}
            className="mt-2.5 block text-center text-sm font-bold text-primary transition-colors duration-300 hover:text-primary-dark dark:text-violet-300 dark:hover:text-violet-200"
          >
            عرض التفاصيل
          </Link>
        </div>
      </div>
    </article>
  );
}
