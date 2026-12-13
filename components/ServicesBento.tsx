import Link from "next/link";
import Reveal from "@/components/Reveal";

/**
 * خدماتنا (إعادة تصميم v2): بينتو غني بالصور — كل خدمة كارت كبير بصورة
 * حقيقية (بانر المنتج من الكتالوج أو غلاف مشروع) وأيقونة زجاجية.
 * الروابط والصور بتتحسب في الصفحة من الكتالوج الحقيقي وبتمرر هنا جاهزة.
 */
export interface ServiceLink {
  href: string;
  image: string;
}

export interface ServicesBentoProps {
  web: ServiceLink;
  store: ServiceLink;
  ai: ServiceLink;
  marketing: ServiceLink;
  branding: ServiceLink;
  systems: ServiceLink;
}

interface Service {
  number: string;
  title: string;
  desc: string;
  icon: string;
  link: ServiceLink;
  span: string;
  tall?: boolean;
}

/* زجاج خفيف من غير backdrop-blur: تدرج شفاف وحد فاتح ولمعة علوية */
const GLASS_DARK =
  "border border-white/15 bg-gradient-to-b from-white/10 to-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]";
const GLASS_ICON_DARK =
  "border border-white/20 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]";
const GLASS_LIGHT =
  "border border-primary/10 bg-gradient-to-b from-white to-primary-light/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_28px_-20px_rgba(42,22,96,0.45)] dark:border-white/10 dark:from-white/10 dark:to-white/[0.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]";
const BADGE_LIGHT = `${GLASS_LIGHT} inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[13px] font-bold text-primary dark:text-violet-200 sm:px-4 sm:py-1.5 sm:text-sm`;

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1"
    >
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

export default function ServicesBento({ web, store, ai, marketing, branding, systems }: ServicesBentoProps) {
  const services: Service[] = [
    {
      number: "01",
      title: "تصميم وتطوير المواقع",
      desc: "موقع احترافي سريع يعرض شغلك بوضوح ويحوّل الزوار لعملاء، بتصميم يليق ببراندك على الموبايل والكمبيوتر.",
      icon: "M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 8h16M7 5.5h.01M10 5.5h.01",
      link: web,
      span: "sm:col-span-2",
      tall: true,
    },
    {
      number: "02",
      title: "المتاجر الإلكترونية",
      desc: "متجر كامل بمنتجاتك وأسعارك، والعميل يطلب بضغطة واحدة على واتساب ويدفع بإنستاباي أو فودافون كاش.",
      icon: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0",
      link: store,
      span: "sm:col-span-2",
      tall: true,
    },
    {
      number: "03",
      title: "أنظمة الذكاء الاصطناعي",
      desc: "موظفين بالذكاء الاصطناعي يردوا على عملائك ويتابعوا شغلك على مدار الساعة من لوحة تحكم واحدة.",
      icon: "M12 8V4H8M4 8h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM2 14h2M20 14h2M15 13v2M9 13v2",
      link: ai,
      span: "sm:col-span-2",
      tall: true,
    },
    {
      number: "04",
      title: "التسويق الرقمي",
      desc: "محتوى وحملات مدروسة توصل لعميلك الصح وتزوّد مبيعاتك بثبات.",
      icon: "m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6",
      link: marketing,
      span: "",
    },
    {
      number: "05",
      title: "الهوية البصرية",
      desc: "لوجو وهوية متكاملة تخلي علامتك مميزة وتثبت في ذهن عميلك.",
      icon: "M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5zM2 2l7.586 7.586M11 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
      link: branding,
      span: "",
    },
    {
      number: "06",
      title: "أنظمة إدارة الأعمال",
      desc: "أنظمة حجز وإدارة تنظم شغلك اليومي وتوفر وقتك ومجهود فريقك، من حجز العيادات والصالونات لمتابعة الطلبات.",
      icon: "M3 3v18h18M18 17V9M13 17V5M8 17v-3",
      link: systems,
      span: "sm:col-span-2",
      tall: true,
    },
  ];

  return (
    <section id="services" className="relative overflow-hidden bg-white py-14 dark:bg-abyss sm:py-28">
      <div aria-hidden="true" className="pixel-field-light pointer-events-none absolute inset-x-0 top-0 h-48 sm:h-72" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 end-[-8%] hidden h-80 w-80 rounded-full bg-primary/10 blur-3xl dark:bg-primary/20 sm:block"
      />
      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
        <Reveal className="max-w-3xl">
          <span className={BADGE_LIGHT}>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            خدماتنا
          </span>
          <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:mt-5 sm:text-5xl sm:leading-[1.25]">
            كل اللي مشروعك محتاجه
            <span className="text-gradient block">في مكان واحد</span>
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-[1.85] text-secondary dark:text-slate-300 sm:mt-4 sm:text-lg sm:leading-relaxed">
            من أول فكرة لحد التشغيل والنمو، بنبني لك الحل المناسب لمرحلة بيزنسك بأسعار ثابتة وواضحة من أول يوم.
          </p>
        </Reveal>

        <div className="mt-9 grid gap-3.5 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {services.map((service, i) => (
            <Reveal key={service.number} delay={(i % 2) * 70} className={`h-full ${service.span}`}>
              <Link
                href={service.link.href}
                className={`group relative flex h-full flex-col justify-end overflow-hidden rounded-[24px] shadow-[0_18px_36px_-22px_rgba(42,22,96,0.5)] ring-1 ring-ink/5 transition-transform duration-300 motion-safe:hover:-translate-y-1.5 dark:ring-white/10 sm:min-h-[320px] sm:rounded-[28px] sm:shadow-[0_28px_56px_-30px_rgba(42,22,96,0.55)] ${
                  service.tall ? "min-h-[248px]" : "min-h-[228px]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={service.link.image}
                  alt={service.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/55 to-abyss/5"
                />
                <span className="absolute start-4 top-4 flex items-center gap-2.5 sm:start-5 sm:top-5 sm:gap-3">
                  <span className={`${GLASS_ICON_DARK} flex h-11 w-11 items-center justify-center rounded-[14px] text-white sm:h-12 sm:w-12 sm:rounded-2xl`}>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-[22px] w-[22px] sm:h-6 sm:w-6"
                    >
                      <path d={service.icon} />
                    </svg>
                  </span>
                  <span dir="ltr" className="font-latin text-sm font-extrabold tracking-widest text-white/70">
                    {service.number}
                  </span>
                </span>
                <span className="relative block p-5 pt-20 sm:p-6 sm:pt-24">
                  <span className="block font-heading text-xl font-extrabold leading-snug text-white sm:text-2xl">
                    {service.title}
                  </span>
                  <span className={`mt-1.5 block text-sm leading-[1.8] text-violet-100/85 sm:mt-2 sm:text-[15px] sm:leading-relaxed ${service.tall ? "max-w-md" : ""}`}>
                    {service.desc}
                  </span>
                  <span className={`${GLASS_DARK} mt-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-bold text-white sm:mt-5 sm:px-4 sm:py-2 sm:text-sm`}>
                    استكشف الخدمة
                    <ArrowIcon />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}

          {/* كارت الاستشارة بيقفل البينتو */}
          <Reveal delay={70} className="h-full sm:col-span-2">
            <Link
              href="/consultation"
              className="group relative flex h-full min-h-[248px] flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-bl from-primary via-royal to-abyss p-5 shadow-[0_18px_36px_-22px_rgba(108,77,255,0.65)] transition-transform duration-300 motion-safe:hover:-translate-y-1.5 sm:min-h-[320px] sm:rounded-[28px] sm:p-8 sm:shadow-[0_28px_56px_-28px_rgba(108,77,255,0.7)]"
            >
              <span aria-hidden="true" className="pixel-field pointer-events-none absolute inset-0" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -end-16 -top-16 h-40 w-40 rounded-full bg-accent/30 blur-2xl sm:h-56 sm:w-56 sm:blur-3xl"
              />
              <span className={`${GLASS_ICON_DARK} relative flex h-11 w-11 items-center justify-center rounded-[14px] text-white sm:h-12 sm:w-12 sm:rounded-2xl`}>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
                </svg>
              </span>
              <span className="relative mt-8 block sm:mt-10">
                <span className="block font-heading text-xl font-extrabold leading-snug text-white sm:text-3xl">
                  مش عارف تبدأ منين؟
                </span>
                <span className="mt-1.5 block max-w-md text-sm leading-[1.8] text-violet-100/85 sm:mt-2 sm:text-[15px] sm:leading-relaxed">
                  احجز استشارة مجانية وهنرسم لك الطريق الأنسب لبيزنسك من غير أي التزام.
                </span>
                <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-extrabold text-royal transition-colors duration-300 group-hover:bg-accent group-hover:text-abyss sm:mt-5 sm:px-5 sm:py-2.5 sm:text-sm">
                  احجز استشارتك المجانية
                  <ArrowIcon />
                </span>
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
