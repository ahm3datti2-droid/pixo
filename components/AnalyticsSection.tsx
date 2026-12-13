import Link from "next/link";
import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";

/**
 * قسم المتابعة والتقارير في الرئيسية.
 * الصياغة صادقة: Pixo هي اللي بتتابع وبتبعت التقارير،
 * والكارت اللي جنب النص مثال توضيحي معلّم بوضوح، مش أرقام حقيقية.
 */

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      {children}
    </svg>
  );
}

const FEATURES: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: "متابعة طلباتك وعملائك من لوحة واحدة",
    text: "بنجمع لك حالة طلباتك وعملائك ونوصلك بتحديثات واضحة أول بأول.",
    icon: (
      <Icon>
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </Icon>
    ),
  },
  {
    title: "تقارير أداء شهرية ضمن باقات التسويق",
    text: "تقرير بسيط كل شهر يوضح إيه اللي اشتغل وإيه اللي محتاج تحسين.",
    icon: (
      <Icon>
        <path d="M3 3v18h18" />
        <path d="M18 17V9" />
        <path d="M13 17V5" />
        <path d="M8 17v-3" />
      </Icon>
    ),
  },
  {
    title: "متابعة اشتراكك وموعد تجديده",
    text: "بننبهك قبل انتهاء اشتراكك عشان خدمتك ما تقفش فجأة.",
    icon: (
      <Icon>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4" />
        <path d="M8 2v4" />
        <path d="M3 10h18" />
      </Icon>
    ),
  },
  {
    title: "تتبع طلبك برقمه في أي وقت",
    text: "ادخل رقم طلبك وشوف وصل لفين من غير ما تستنى رد.",
    icon: (
      <Icon>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </Icon>
    ),
  },
];

/** أطوال أشرطة توضيحية بس، من غير أرقام تدعي إنها نتائج حقيقية */
const EXAMPLE_ROWS = [
  { label: "طلبات الشهر", width: "72%" },
  { label: "عملاء محتملون", width: "48%" },
  { label: "اشتراكات نشطة", width: "60%" },
];

export default function AnalyticsSection() {
  return (
    <section className="bg-white py-16 dark:bg-night sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold text-primary dark:text-violet-300">متابعة وتقارير</p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-5xl sm:leading-snug">
            شوف شغلك بالأرقام
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-secondary dark:text-slate-400 sm:text-lg">
            بنتابع معاك أداء شغلك خطوة بخطوة، عشان تبقى عارف كل حاجة ماشية إزاي.
          </p>
        </Reveal>

        <div className="mt-10 grid items-center gap-8 sm:mt-14 sm:gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <ul className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <li
                  key={feature.title}
                  className="rounded-3xl border border-line bg-mist/60 p-5 dark:border-white/10 dark:bg-white/[0.03] sm:p-6"
                >
                  <span className="flex h-11 w-11 items-center justify-center glass-icon rounded-2xl text-primary dark:text-violet-200">
                    {feature.icon}
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold leading-snug text-ink dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-secondary dark:text-slate-400">{feature.text}</p>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
              <Link
                href="/consultation"
                className="inline-flex items-center rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-primary/20 transition hover:bg-[#5135E8] sm:px-8 sm:py-4 sm:text-base"
              >
                احصل على استشارة مجانية
              </Link>
              <Link
                href={`/products/${encodeURIComponent("باقة-تسويق-professional")}`}
                className="inline-flex items-center rounded-full border border-line bg-white px-6 py-3.5 text-sm font-bold text-ink transition hover:border-primary/50 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200 sm:px-8 sm:py-4 sm:text-base"
              >
                شوف باقات التسويق
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100} className="order-1 lg:order-2">
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 end-0 h-44 w-44 rounded-full bg-primary-light/80 blur-2xl dark:bg-primary/10 sm:-top-16 sm:end-[-6%] sm:h-64 sm:w-64"
              />
              <div className="relative rounded-[24px] border border-line bg-white p-1.5 shadow-lg shadow-primary/10 dark:border-white/10 dark:bg-white/5 sm:rounded-[28px] sm:p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/pixo-dashboard-wide.jpg"
                  alt="لوحة تحكم Pixo لمتابعة الأداء والتقارير"
                  width={1600}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video w-full rounded-[18px] bg-mist object-cover sm:rounded-[20px]"
                />
              </div>

              <div className="relative z-10 mx-3 -mt-10 rounded-[22px] border border-line bg-white p-5 shadow-lg shadow-primary/10 dark:border-white/10 dark:bg-night sm:mx-8 sm:-mt-12 sm:rounded-[24px] sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-heading text-lg font-bold text-ink dark:text-white">نظرة على الأداء</h3>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-primary-light px-2.5 py-0.5 text-[11px] font-bold text-primary dark:bg-primary/15 dark:text-violet-200 sm:px-3 sm:py-1 sm:text-xs">
                    مثال توضيحي
                  </span>
                </div>

                <div className="mt-5 space-y-5 sm:mt-7 sm:space-y-6">
                  {EXAMPLE_ROWS.map((row) => (
                    <div key={row.label}>
                      <p className="text-sm font-bold text-secondary dark:text-slate-300">{row.label}</p>
                      <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-primary-light dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-l from-primary to-violet-400"
                          style={{ width: row.width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <p className="mt-5 border-t border-line pt-4 sm:mt-7 sm:pt-5 text-sm leading-relaxed text-secondary dark:border-white/10 dark:text-slate-400">
                  الشكل ده توضيحي بس، وأرقام شغلك الحقيقية بتوصلك في تقاريرك.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
