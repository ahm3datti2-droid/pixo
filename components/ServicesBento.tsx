import Link from "next/link";
import Reveal from "@/components/Reveal";

/**
 * خدماتنا: 6 كروت صغيرة أنيقة، أيقونة في مربع بنفسجي فاتح ووصف سطرين.
 * من غير صور ولا أسعار — الروابط بتتحسب في الصفحة من الكتالوج الحقيقي
 * وبتتمرر هنا جاهزة.
 */
export interface ServicesBentoProps {
  web: string;
  store: string;
  ai: string;
  marketing: string;
  branding: string;
  systems: string;
}

interface Service {
  number: string;
  title: string;
  desc: string;
  icon: string;
  href: string;
}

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
      className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5"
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
      desc: "موقع احترافي سريع يعرض شغلك بوضوح ويحوّل الزوار لعملاء.",
      icon: "M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 8h16M7 5.5h.01M10 5.5h.01",
      href: web,
    },
    {
      number: "02",
      title: "المتاجر الإلكترونية",
      desc: "متجر كامل بمنتجاتك وأسعارك، والعميل يطلب بضغطة واحدة على واتساب.",
      icon: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0",
      href: store,
    },
    {
      number: "03",
      title: "أنظمة الذكاء الاصطناعي",
      desc: "موظفين بالذكاء الاصطناعي يردوا على عملائك ويتابعوا شغلك على مدار الساعة.",
      icon: "M12 8V4H8M4 8h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM2 14h2M20 14h2M15 13v2M9 13v2",
      href: ai,
    },
    {
      number: "04",
      title: "التسويق الرقمي",
      desc: "محتوى وحملات مدروسة توصل لعميلك الصح وتزوّد مبيعاتك بثبات.",
      icon: "m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6",
      href: marketing,
    },
    {
      number: "05",
      title: "الهوية البصرية",
      desc: "لوجو وهوية متكاملة تخلي علامتك مميزة وتثبت في ذهن عميلك.",
      icon: "M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5zM2 2l7.586 7.586M11 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
      href: branding,
    },
    {
      number: "06",
      title: "أنظمة إدارة الأعمال",
      desc: "أنظمة حجز وإدارة تنظم شغلك اليومي وتوفر وقتك ومجهود فريقك.",
      icon: "M3 3v18h18M18 17V9M13 17V5M8 17v-3",
      href: systems,
    },
  ];

  return (
    <section className="bg-white py-20 dark:bg-night sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-bold text-primary dark:text-violet-300">خدماتنا</p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl sm:leading-snug">
            كل اللي مشروعك محتاجه في مكان واحد
          </h2>
          <p className="mt-4 leading-relaxed text-secondary dark:text-slate-400">
            من أول فكرة لحد التشغيل والنمو، بنبني لك الحل المناسب لمرحلة بيزنسك.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <Reveal key={service.number} delay={(i % 3) * 60} className="h-full">
              <Link
                href={service.href}
                className="group flex h-full flex-col rounded-3xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_20px_45px_-24px_rgba(108,77,255,0.45)] dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-violet-300/40"
              >
                <span className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center glass-icon rounded-2xl text-primary dark:text-violet-200">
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
                      <path d={service.icon} />
                    </svg>
                  </span>
                  <span dir="ltr" className="font-latin text-sm font-bold text-primary/40 dark:text-violet-300/50">
                    {service.number}
                  </span>
                </span>
                <h3 className="mt-5 font-heading text-lg font-bold text-ink dark:text-white">
                  {service.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-secondary dark:text-slate-400">
                  {service.desc}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-primary dark:text-violet-300">
                  استكشف الخدمة
                  <ArrowIcon />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
