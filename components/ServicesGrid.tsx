import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { GlassIcon, Icon, SERVICE_ITEMS } from "./Icons";

/** صورة حقيقية لكل خدمة: لقطة موقع منفذ أو بانر الخدمة نفسه */
const SERVICE_IMAGES: Record<string, string> = {
  websites: "/images/works/heba-ramadan.jpg",
  stores: "/images/works/mekkawy.jpg",
  systems: "/images/works/ims.jpg",
  ai: "/images/pixo-dashboard-wide.jpg",
  marketing: "/images/products/marketing-pro.jpg?v=2",
  identity: "/images/products/logo-identity.jpg?v=2",
  menu: "/images/products/menu-qr.jpg?v=2",
  booking: "/images/products/booking-system.jpg?v=2",
};

/**
 * خدماتنا الرئيسية: ثماني خدمات، والسعر ومدة التسليم من منتج الكتالوج
 * نفسه. الخدمة اللي منتجها مش موجود أو سعره صفر بتظهر «اطلب عرض سعر»
 * بدل أي رقم متخيل، ورابطها بيروح لصفحة الاستشارة.
 */
export default function ServicesGrid({ products }: { products: Product[] }) {
  return (
    <section id="services" className="relative overflow-hidden bg-mist py-12 dark:bg-night sm:py-20">
      <div aria-hidden="true" className="pixel-pattern pointer-events-none absolute inset-x-0 top-0 h-56 opacity-60" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-3.5 py-1.5 text-[13px] font-bold text-primary dark:border-white/15 dark:bg-white/5 dark:text-violet-200">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            الخدمات اللي بنقدمها
          </span>
          <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:text-4xl sm:leading-[1.3]">
            الخدمات اللي بنقدمها لبيزنسك
          </h2>
          <p className="mt-3 text-[15px] leading-[1.9] text-secondary dark:text-slate-300 sm:text-base">
            اختار الخدمة المناسبة لنشاطك، والسعر ومدة التسليم واضحين قبل ما تبدأ.
          </p>
        </div>

        <div className="mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[900px]:grid min-[900px]:grid-cols-4 min-[900px]:overflow-visible min-[900px]:pb-0 sm:mt-12">
          {SERVICE_ITEMS.map((service) => {
            const product = service.slug
              ? products.find((item) => item.slug === service.slug)
              : undefined;
            const hasPrice = Boolean(product && product.price > 0);
            const monthlyFee = product?.details?.monthly_fee;
            const exploreHref = hasPrice ? service.href : "/consultation";
            const delivery = product?.delivery_time ?? "حسب نطاق المشروع";

            return (
              <article
                key={service.key}
                id={`service-${service.key}`}
                className="flex w-[85%] shrink-0 snap-center scroll-mt-28 flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_16px_40px_rgba(108,77,255,0.10)] transition-all duration-300 motion-safe:hover:-translate-y-1 min-[520px]:w-[46%] min-[900px]:w-auto dark:bg-white/5"
              >
                {SERVICE_IMAGES[service.key] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={SERVICE_IMAGES[service.key]}
                    alt={service.name}
                    loading="lazy"
                    className="aspect-[16/9] w-full object-cover object-top"
                  />
                ) : null}
                <div className="flex flex-1 flex-col p-5">
                <GlassIcon name={service.icon} className="h-12 w-12 rounded-2xl" iconClassName="h-6 w-6" />
                <h3 className="mt-4 font-heading text-lg font-extrabold leading-snug text-ink dark:text-white">
                  {service.name}
                </h3>
                <p className="mt-1.5 text-sm leading-[1.85] text-secondary dark:text-slate-300">
                  {service.description}
                </p>

                <div className="mt-4 border-t border-primary/10 pt-3.5 dark:border-white/10">
                  {hasPrice && product ? (
                    <p className="text-[15px] font-extrabold text-ink dark:text-white">
                      يبدأ من {formatPrice(product.price)}
                      {product.delivery_type === "subscription" ? (
                        <span className="text-sm font-bold text-secondary dark:text-slate-300">
                          {" "}
                          شهرياً
                        </span>
                      ) : null}
                    </p>
                  ) : (
                    <p className="text-[15px] font-extrabold text-ink dark:text-white">
                      اطلب عرض سعر
                    </p>
                  )}
                  {hasPrice && monthlyFee ? (
                    <p className="mt-1 text-[13px] font-semibold text-secondary dark:text-slate-300">
                      ودعم شهري {formatPrice(monthlyFee)}
                    </p>
                  ) : null}
                  <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-secondary dark:text-slate-300">
                    <Icon name="clock" className="h-4 w-4 text-primary dark:text-violet-300" />
                    مدة التسليم: {delivery}
                  </p>
                </div>

                <Link
                  href={exploreHref}
                  className="mt-5 inline-flex items-center justify-center gap-2 self-start rounded-full bg-ink px-6 py-3 text-sm font-extrabold text-white transition-transform duration-300 motion-safe:hover:-translate-y-0.5 dark:bg-white dark:text-ink"
                >
                  {hasPrice ? "استكشف الخدمة" : "اطلب عرض سعر"}
                  <Icon name="arrow-left" className="h-4 w-4" />
                </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
