import Link from "next/link";
import Reveal from "@/components/Reveal";
import { formatPrice } from "@/lib/utils";

/**
 * شبكة خدمات بسيطة وموحّدة: 6 كروت بنفس الشكل، كل كارت بصورة بانر المنتج فوق.
 * الأسعار والروابط والصور جاية من الكتالوج الحقيقي (بتتمرر من الصفحة) —
 * لو منتج مش موجود، السعر بيختفي والرابط بيروح لصفحة المنتجات.
 */
export interface ServiceLink {
  price: number;
  href: string;
  /** صورة بانر المنتج من الكتالوج — لو مش موجودة بيظهر هيدر بالأيقونة بدلها */
  image?: string | null;
}

export interface ServicesBentoProps {
  /** كارت الذكاء الاصطناعي: سعره من منتج الكتالوج pixo-ai-workforce، ورابطه لصفحة /ai-workforce */
  ai: ServiceLink | null;
  store: ServiceLink | null;
  web: ServiceLink | null;
  marketing: ServiceLink | null;
  branding: ServiceLink | null;
  systems: ServiceLink | null;
}

interface ServiceCard {
  ar: string;
  en: string;
  desc: string;
  icon: string;
  service: ServiceLink | null;
  fallbackHref: string;
}

export default function ServicesBento({ ai, store, web, marketing, branding, systems }: ServicesBentoProps) {
  const cards: ServiceCard[] = [
    {
      ar: "حلول ذكاء اصطناعي",
      en: "AI Solutions",
      desc: "فريق موظفين بالذكاء الاصطناعي يرد على عملائك ويتابع مبيعاتك على مدار الساعة.",
      icon: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z",
      service: ai,
      fallbackHref: "/ai-workforce",
    },
    {
      ar: "متاجر إلكترونية",
      en: "E-commerce",
      desc: "متجر كامل بمنتجاتك وأسعارك، والعميل يطلب بضغطة واحدة على واتساب.",
      icon: "M5 8h14l-1.2 12H6.2L5 8zM9 10V6a3 3 0 0 1 6 0v4",
      service: store,
      fallbackHref: "/products",
    },
    {
      ar: "تطوير مواقع",
      en: "Web Development",
      desc: "موقع احترافي سريع يعرض شغلك ويحوّل الزوار لعملاء، جاهز في أيام مش شهور.",
      icon: "M3 4h18v12H3zM8 20h8M12 16v4",
      service: web,
      fallbackHref: "/products",
    },
    {
      ar: "تسويق رقمي",
      en: "Digital Marketing",
      desc: "محتوى وحملات إعلانية مدروسة توصّل بيزنسك للعملاء الصح وتزوّد مبيعاتك.",
      icon: "m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6",
      service: marketing,
      fallbackHref: "/products",
    },
    {
      ar: "هوية بصرية",
      en: "Branding",
      desc: "لوجو وهوية كاملة تخلي علامتك مميزة ومحفوظة في ذهن العميل من أول نظرة.",
      icon: "M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-2s-.6-1.6.4-2.6S16 15 17.6 15A3.4 3.4 0 0 0 21 11.6C20.7 6.9 16.8 3 12 3z",
      service: branding,
      fallbackHref: "/products",
    },
    {
      ar: "أنظمة أعمال",
      en: "Business Systems",
      desc: "أنظمة حجز وإدارة على مقاس شغلك: مواعيد وعملاء وتقارير في لوحة واحدة سهلة.",
      icon: "m12 3 9 5-9 5-9-5 9-5zM3 13l9 5 9-5",
      service: systems,
      fallbackHref: "/products",
    },
  ];

  return (
    <section className="bg-mist py-24 dark:bg-white/[0.02] sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold text-primary dark:text-violet-300">خدماتنا</p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl sm:leading-snug">
            كل اللي محتاجه بيزنسك في مكان واحد
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">
            من أول الهوية والموقع لحد المتجر والتسويق وأنظمة الذكاء الاصطناعي، فريق واحد بيبنيلك
            المنظومة كلها بأسعار واضحة من الأول.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, i) => (
            <Reveal key={card.ar} delay={(i % 3) * 60} className="h-full">
              <Link
                href={card.service?.href ?? card.fallbackHref}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white transition-colors duration-300 hover:border-primary/40 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-violet-300/40"
              >
                {card.service?.image ? (
                  <span className="block aspect-[4/3] w-full overflow-hidden bg-mist dark:bg-white/[0.04]">
                    {/* بانرات المنتجات 4/3 بالظبط، فالقص هنا صفر والنص والسعر اللي عليها بيظهروا كاملين */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.service.image}
                      alt={card.ar}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </span>
                ) : (
                  <span className="flex aspect-[4/3] w-full items-center justify-center bg-primary-light/60 dark:bg-primary/10">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-primary dark:bg-white/10 dark:text-violet-200">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-7 w-7"
                      >
                        <path d={card.icon} />
                      </svg>
                    </span>
                  </span>
                )}
                <span className="flex flex-1 flex-col p-6 sm:p-7">
                  <span className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary dark:bg-primary/15 dark:text-violet-200">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <path d={card.icon} />
                      </svg>
                    </span>
                    <span>
                      <h3 className="font-heading text-xl font-extrabold text-ink dark:text-white">
                        {card.ar}
                      </h3>
                      <span
                        dir="ltr"
                        className="font-latin mt-0.5 block text-start text-[11px] font-bold uppercase tracking-[0.16em] text-primary/70 dark:text-violet-300/80"
                      >
                        {card.en}
                      </span>
                    </span>
                  </span>
                  <span className="mt-3 block leading-relaxed text-secondary dark:text-slate-400">
                    {card.desc}
                  </span>
                  <span className="mt-auto flex items-center justify-between gap-3 pt-6">
                    {card.service ? (
                      <span className="text-sm font-semibold text-secondary dark:text-slate-400">
                        يبدأ من{" "}
                        <span className="font-heading text-base font-extrabold text-ink dark:text-white">
                          {formatPrice(card.service.price)}
                        </span>
                      </span>
                    ) : (
                      <span className="text-sm font-bold text-primary dark:text-violet-300">
                        شوف التفاصيل
                      </span>
                    )}
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white dark:bg-primary/15 dark:text-violet-200 dark:group-hover:bg-primary dark:group-hover:text-white">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M19 12H5" />
                        <path d="m12 19-7-7 7-7" />
                      </svg>
                    </span>
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
