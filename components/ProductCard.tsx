import Link from "next/link";
import type { Product } from "@/lib/types";
import { DELIVERY_TYPE_LABELS, formatPrice } from "@/lib/utils";
import ProductVisual from "./ProductVisual";

export default function ProductCard({ product }: { product: Product }) {
  const discount =
    product.old_price && product.old_price > product.price
      ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
      : 0;

  return (
    <Link
      href={`/products/${encodeURIComponent(product.slug)}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_2px_20px_-6px_rgba(26,26,46,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_-12px_rgba(108,77,255,0.25)] dark:bg-white/5 ${
        product.highlighted
          ? "border-2 border-primary/60 dark:border-primary/70"
          : "border border-slate-200/70 dark:border-white/10"
      }`}
    >
      <div className="relative bg-mist dark:bg-white/5">
        <ProductVisual product={product} className="aspect-[16/10] w-full" />
        {(discount > 0 || product.badge || product.is_new) && (
          <span className="absolute right-3 top-3 flex flex-wrap gap-1.5">
            {discount > 0 && (
              <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-primary shadow-sm dark:bg-night/90 dark:text-violet-300">
                خصم {discount}%
              </span>
            )}
            {product.badge && (
              <span className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-bold text-primary dark:bg-primary/25 dark:text-violet-200">
                {product.badge}
              </span>
            )}
            {product.is_new && (
              <span className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-bold text-primary dark:bg-primary/25 dark:text-violet-200">
                جديد
              </span>
            )}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="rounded-full bg-primary-light px-2.5 py-1 font-bold text-primary dark:bg-primary/20 dark:text-violet-300">
            {product.category_name ?? "عام"}
          </span>
          <span>{DELIVERY_TYPE_LABELS[product.delivery_type]}</span>
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug text-ink transition-colors duration-300 group-hover:text-primary dark:text-white dark:group-hover:text-violet-300">
          {product.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {product.short_description}
        </p>
        <div className="mt-4 flex items-end justify-between border-t border-slate-200/70 pt-4 dark:border-white/10">
          <div>
            {product.old_price && product.old_price > product.price && (
              <div className="text-xs text-slate-400 line-through">{formatPrice(product.old_price)}</div>
            )}
            <div className="text-xl font-extrabold text-ink dark:text-white">
              {formatPrice(product.price)}
              {product.delivery_type === "subscription" && (
                <span className="text-xs font-medium text-slate-400"> / شهرياً</span>
              )}
            </div>
          </div>
          <span className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary/25 transition-all duration-300 group-hover:bg-primary-dark">
            اطلب دلوقتي
          </span>
        </div>
      </div>
    </Link>
  );
}
