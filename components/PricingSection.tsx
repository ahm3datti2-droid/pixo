import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { Icon } from "./Icons";

/**
 * الباقات والأسعار: باقات الإطلاق (دفعة واحدة) منفصلة عن باقات التسويق
 * الشهرية. كل رقم جاي من منتج الكتالوج، والتوفير بيتحسب من السعر القديم
 * فقط لو موجود وأعلى من السعر الحالي. الباقة اللي مش موجودة في الكتالوج
 * أو سعرها صفر مش بتظهر أصلا.
 */

const BUNDLE_SLUGS = [
  "باقة-الانطلاقة",
  "باقة-البداية-الكاملة-متجر-تسويق",
  "باقة-النمو",
  "باقة-التوسع",
];

const MARKETING_SLUGS = [
  "باقة-تسويق-basic",
  "باقة-تسويق-professional",
  "باقة-تسويق-premium",
];

function pick(products: Product[], slugs: string[]): Product[] {
  return slugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is Product => Boolean(product && product.price > 0));
}

function PriceCard({
  product,
  monthly,
  highlighted,
}: {
  product: Product;
  monthly: boolean;
  highlighted: boolean;
}) {
  const saving =
    product.old_price && product.old_price > product.price
      ? product.old_price - product.price
      : null;

  return (
    <article
      className={`relative flex flex-col rounded-[26px] p-5 sm:p-6 ${
        highlighted
          ? "border border-primary/40 bg-gradient-to-b from-primary-light/80 to-white shadow-[0_20px_40px_-24px_rgba(108,77,255,0.55)] dark:from-royal/70 dark:to-plum"
          : "glass-card"
      }`}
    >
      {product.badge ? (
        <span className="absolute -top-3 start-5 rounded-full bg-gradient-to-l from-primary to-royal px-3 py-1 text-xs font-extrabold text-white shadow-md shadow-primary/30">
          {product.badge}
        </span>
      ) : null}

      <h3 className="font-heading text-lg font-extrabold leading-snug text-ink dark:text-white">
        {product.name}
      </h3>
      <p className="mt-1.5 text-sm leading-[1.85] text-secondary dark:text-slate-300">
        {product.short_description}
      </p>

      <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="font-heading text-[28px] font-black leading-none text-ink dark:text-white">
          {formatPrice(product.price)}
        </span>
        {monthly ? (
          <span className="text-sm font-bold text-secondary dark:text-slate-300">شهرياً</span>
        ) : null}
        {saving && product.old_price ? (
          <span className="text-sm font-bold text-secondary line-through dark:text-slate-400">
            {formatPrice(product.old_price)}
          </span>
        ) : null}
      </div>
      {saving ? (
        <p className="mt-1.5 inline-flex w-fit items-center gap-1.5 rounded-full bg-accent/15 px-2.5 py-1 text-[13px] font-extrabold text-primary-dark ring-1 ring-accent/40 dark:text-accent">
          <Icon name="check" className="h-3.5 w-3.5" />
          وفّر {formatPrice(saving)}
        </p>
      ) : null}

      {product.features.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-2 border-t border-primary/10 pt-4 dark:border-white/10">
          {product.features.slice(0, 6).map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2 text-sm leading-[1.75] text-secondary dark:text-slate-200"
            >
              <span className="mt-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-white/10 dark:text-violet-300">
                <Icon name="check" className="h-3 w-3" />
              </span>
              {feature}
            </li>
          ))}
        </ul>
      ) : null}

      {product.delivery_time ? (
        <p className="mt-4 flex items-center gap-1.5 text-[13px] font-semibold text-secondary dark:text-slate-300">
          <Icon name="clock" className="h-4 w-4 text-primary dark:text-violet-300" />
          {monthly ? "اشتراك شهري" : `مدة التسليم: ${product.delivery_time}`}
        </p>
      ) : null}
      {product.details?.note ? (
        <p className="mt-2 text-[13px] leading-[1.8] text-secondary dark:text-slate-300">
          {product.details.note}
        </p>
      ) : null}

      <Link
        href={`/products/${encodeURIComponent(product.slug)}`}
        className={`mt-5 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-extrabold transition-transform duration-300 motion-safe:hover:-translate-y-0.5 ${
          highlighted
            ? "bg-gradient-to-l from-primary to-royal text-white shadow-lg shadow-primary/35"
            : "border border-primary/30 bg-white/70 text-primary hover:bg-primary-light/70 dark:border-white/20 dark:bg-white/5 dark:text-violet-200 dark:hover:bg-white/10"
        }`}
      >
        {monthly ? "اشترك الآن" : "اطلب الباقة"}
        <Icon name="arrow-left" className="h-4 w-4" />
      </Link>
    </article>
  );
}

export default function PricingSection({ products }: { products: Product[] }) {
  const bundles = pick(products, BUNDLE_SLUGS);
  const marketing = pick(products, MARKETING_SLUGS);
  if (bundles.length === 0 && marketing.length === 0) return null;

  return (
    <section id="pricing" className="relative scroll-mt-24 overflow-hidden bg-white py-12 dark:bg-plum sm:py-20">
      <div aria-hidden="true" className="pixel-pattern pointer-events-none absolute inset-x-0 top-0 h-56 opacity-50" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-mist px-3.5 py-1.5 text-[13px] font-bold text-primary dark:border-white/15 dark:bg-white/5 dark:text-violet-200">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            الباقات والأسعار
          </span>
          <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:text-4xl sm:leading-[1.3]">
            أسعار واضحة من أول يوم
          </h2>
          <p className="mt-3 text-[15px] leading-[1.9] text-secondary dark:text-slate-300 sm:text-base">
            باقات الإطلاق دفعة واحدة، وباقات التسويق اشتراك شهري منفصل تختاره وقت ما تحتاجه.
          </p>
        </div>

        {bundles.length > 0 ? (
          <div className="mt-10 sm:mt-14">
            <h3 className="font-heading text-xl font-extrabold text-ink dark:text-white sm:text-2xl">
              باقات الإطلاق
            </h3>
            <p className="mt-1.5 text-sm leading-[1.85] text-secondary dark:text-slate-300">
              دفعة واحدة تجمع لك المتجر والمحتوى أو أول شهر تسويق، حسب الباقة.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 min-[640px]:grid-cols-2 xl:grid-cols-4 sm:gap-5">
              {bundles.map((product, index) => (
                <PriceCard
                  key={product.id}
                  product={product}
                  monthly={false}
                  highlighted={index === 2}
                />
              ))}
            </div>
          </div>
        ) : null}

        {marketing.length > 0 ? (
          <div className="mt-12 sm:mt-16">
            <h3 className="font-heading text-xl font-extrabold text-ink dark:text-white sm:text-2xl">
              باقات التسويق الشهرية
            </h3>
            <p className="mt-1.5 text-sm leading-[1.85] text-secondary dark:text-slate-300">
              إدارة ومحتوى كل شهر بسعر شهري واضح، وتقدر توقف أو تغيّر الباقة حسب احتياجك.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 min-[640px]:grid-cols-2 lg:grid-cols-3 sm:gap-5">
              {marketing.map((product, index) => (
                <PriceCard
                  key={product.id}
                  product={product}
                  monthly
                  highlighted={index === 1}
                />
              ))}
            </div>
            <p className="mt-5 flex items-start gap-2 rounded-2xl border border-primary/15 bg-mist px-4 py-3 text-sm font-semibold leading-[1.85] text-secondary dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
              <Icon name="shield" className="mt-1 h-5 w-5 shrink-0 text-primary dark:text-violet-300" />
              ميزانية الإعلانات غير مشمولة في سعر باقات التسويق، وبتتدفع للمنصة الإعلانية مباشرة حسب ميزانيتك.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
