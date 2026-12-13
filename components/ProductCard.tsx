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
  // سعر صفر = منتج بعرض سعر فقط: مفيش شراء مباشر ولا سعر معروض
  const isQuoteOnly = product.price <= 0;
  // AI Workforce: التفعيل بالتواصل والدفع بعد التفعيل، من غير دفع مقدم
  const isAiWorkforce = product.slug === "pixo-ai-workforce";
  const monthlyFee = product.details?.monthly_fee ?? null;
  const discount =
    !isQuoteOnly && product.old_price && product.old_price > product.price
      ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
      : 0;
  const productHref = `/products/${encodeURIComponent(product.slug)}`;
  const checkoutHref = `/checkout/${encodeURIComponent(product.slug)}`;
  const primaryHref = isQuoteOnly || isAiWorkforce ? "/consultation" : checkoutHref;
  const primaryLabel = isQuoteOnly ? "اطلب عرض سعر" : isAiWorkforce ? "اطلب التفعيل" : "اطلب الآن";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/70 bg-gradient-to-b from-white to-[#FBF9FF] shadow-sm transition duration-300 motion-safe:hover:-translate-y-1 hover:border-primary/35 dark:border-white/10 dark:from-white/[0.07] dark:to-white/[0.04] dark:hover:border-primary/50 sm:rounded-[24px] sm:shadow-[0_10px_36px_-18px_rgba(16,16,24,0.28)] sm:hover:shadow-[0_24px_48px_-20px_rgba(108,77,255,0.45)] sm:dark:shadow-[0_10px_36px_-18px_rgba(0,0,0,0.8)]">
      <div className="relative bg-[#F6F2FF]">
        <Link href={productHref} aria-label={product.name} className="block">
          <ProductVisual product={product} className="aspect-[4/3] w-full" />
        </Link>
        {discount > 0 && (
          <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-gradient-to-l from-primary to-[#00CFF0] px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-md shadow-primary/25 sm:right-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs sm:shadow-lg sm:shadow-primary/30">
            خصم {discount}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p>
          <span className="border border-white/80 bg-gradient-to-br from-white/90 via-[#EFE9FF]/70 to-primary/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-white/20 dark:from-white/15 dark:via-primary/20 dark:to-accent/10 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold text-primary dark:text-violet-200 sm:px-3 sm:py-1 sm:text-xs">
            {product.category_name ?? "عام"}
          </span>
        </p>

        <h3 className="mt-2.5 font-heading text-base font-bold leading-snug text-ink dark:text-white sm:mt-3 sm:text-lg">
          <Link
            href={productHref}
            className="transition-colors duration-300 hover:text-primary dark:hover:text-violet-300"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-secondary dark:text-slate-400 sm:text-sm">
          {product.short_description}
        </p>

        <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-secondary dark:text-slate-400">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-[#EFE9FF] text-primary dark:border-white/15 dark:bg-white/10 dark:text-violet-200">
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

        <div className="mt-auto pt-4 sm:pt-5">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 border-t border-line/80 pt-3 dark:border-white/10 sm:pt-4">
            {isQuoteOnly ? (
              <span className="font-heading text-xl font-extrabold text-ink dark:text-white sm:text-2xl">
                اطلب عرض سعر
              </span>
            ) : (
              <span className="font-heading text-xl font-extrabold text-ink dark:text-white sm:text-2xl">
                {formatPrice(product.price)}
                {product.delivery_type === "subscription" && (
                  <span className="text-xs font-medium text-secondary dark:text-slate-400"> / شهرياً</span>
                )}
              </span>
            )}
            {discount > 0 && product.old_price && (
              <span className="text-sm text-secondary line-through dark:text-slate-500">
                {formatPrice(product.old_price)}
              </span>
            )}
          </div>
          {isQuoteOnly && (
            <p className="mt-1.5 text-xs font-semibold text-secondary dark:text-slate-400">
              السعر بيتحدد حسب نطاق التنفيذ المطلوب
            </p>
          )}
          {!isQuoteOnly && monthlyFee != null && monthlyFee > 0 && (
            <p className="mt-1.5 text-xs font-semibold text-secondary dark:text-slate-400">
              سعر الإعداد مرة واحدة
              {isAiWorkforce ? " والدفع بعد التفعيل" : ""}، ويضاف دعم فني شهري {formatPrice(monthlyFee)} / شهرياً
            </p>
          )}
          {!isQuoteOnly && product.delivery_type === "subscription" && product.slug.startsWith("باقة-تسويق") && (
            <p className="mt-1.5 text-xs font-semibold text-secondary dark:text-slate-400">
              اشتراك شهري، وميزانية الإعلانات غير مشمولة في سعر الإدارة
            </p>
          )}

          <div className="mt-3 flex items-stretch gap-2 sm:mt-4 sm:gap-2.5">
            <Link
              href={primaryHref}
              className="flex flex-1 items-center justify-center rounded-full bg-gradient-to-l from-primary to-primary-dark px-3 py-2.5 text-center text-sm font-extrabold text-white shadow-md shadow-primary/25 transition duration-300 hover:shadow-primary/45 hover:brightness-110 sm:px-4 sm:py-3 sm:shadow-lg sm:shadow-primary/30"
            >
              {primaryLabel}
            </Link>
            <Link
              href={productHref}
              className="border border-white/80 bg-gradient-to-br from-white/90 via-[#EFE9FF]/70 to-primary/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-white/20 dark:from-white/15 dark:via-primary/20 dark:to-accent/10 flex items-center justify-center rounded-full px-3 py-2.5 text-center text-sm font-extrabold text-primary transition duration-300 hover:text-primary-dark dark:text-violet-200 dark:hover:text-white sm:px-4 sm:py-3"
            >
              التفاصيل
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
