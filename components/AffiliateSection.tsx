import Link from "next/link";
import Reveal from "@/components/Reveal";
import { GlassIcon, Icon, type IconName } from "@/components/Icons";
import { formatPrice } from "@/lib/utils";

/**
 * قسم التسويق بالعمولة في الرئيسية.
 * النسبة المعروضة (15%) هي النسبة الافتراضية الموثقة في صفحة /affiliate
 * والقابلة للتعديل من الإدارة، والمثال محسوب من سعر المتجر الحقيقي
 * الممرر من الكتالوج، مش رقم ثابت.
 */
const STEPS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "check",
    title: "سجل كمسوق",
    text: "اعمل حسابك في البرنامج مجانا، وبعد اعتماد حسابك خد رابط الإحالة الخاص بيك.",
  },
  {
    icon: "megaphone",
    title: "شارك لينكك",
    text: "انشر رابطك مع عملائك أو على صفحاتك، وكل طلب ييجي منه بيتحسب لك.",
  },
  {
    icon: "bag",
    title: "اكسب عمولة على كل طلب",
    text: "تابع عمولاتك من لوحة المسوق واطلب سحبها بعد ما تتأكد.",
  },
];

export default function AffiliateSection({ storePrice }: { storePrice: number | null }) {
  return (
    <section className="relative overflow-hidden bg-white py-12 dark:bg-plum sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 start-[-8%] h-80 w-80 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-[13px] font-extrabold text-primary dark:border-white/15 dark:bg-white/5 dark:text-violet-200">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
              التسويق بالعمولة
            </span>
            <h2 className="mt-4 text-balance font-heading text-[28px] font-black leading-[1.35] text-ink dark:text-white sm:text-4xl sm:leading-[1.3]">
              اكسب مع Pixo
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-[1.9] text-secondary dark:text-slate-300 sm:text-base">
              كل مسوق ليه لينك خاص بيه لوحده. لو عندك جمهور أو عملاء ممكن يحتاجوا متجر
              أو موقع، شارك لينكك وخد عمولة على كل طلب يتأكد من خلالك، من غير ما تشيل
              هم التنفيذ أو الدعم.
            </p>

            <p className="mt-6 inline-flex items-baseline gap-2 rounded-full bg-primary/10 px-5 py-2.5 font-bold text-primary dark:bg-primary/20 dark:text-violet-100">
              <span className="font-heading text-2xl font-black">15%</span>
              عمولة افتراضية على كل طلب، قابلة للتعديل من الإدارة
            </p>

            {storePrice !== null && (
              <p className="mt-5 max-w-xl rounded-[20px] border border-primary/10 bg-mist px-5 py-4 text-[15px] leading-[1.9] text-secondary dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                مثال: لو عميل طلب متجر إلكتروني بـ{" "}
                <strong className="font-extrabold text-ink dark:text-white">
                  {formatPrice(storePrice)}
                </strong>{" "}
                من رابطك، عمولتك{" "}
                <strong className="font-extrabold text-primary dark:text-violet-200">
                  {formatPrice(Math.round(storePrice * 0.15))}
                </strong>
                .
              </p>
            )}

            <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row">
              <Link
                href="/affiliate"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary to-royal px-7 py-3.5 text-[15px] font-extrabold text-white shadow-lg shadow-primary/30 transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:text-base"
              >
                سجل كمسوق بالعمولة
                <Icon name="arrow-left" className="h-[18px] w-[18px]" />
              </Link>
              <Link
                href="/affiliate/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white px-7 py-3.5 text-[15px] font-extrabold text-ink transition-colors duration-200 hover:border-primary/50 hover:text-primary dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200 sm:text-base"
              >
                <Icon name="dashboard" className="h-5 w-5" />
                لوحة المسوق
              </Link>
            </div>

            <p className="mt-5 max-w-xl text-sm leading-[1.85] text-secondary dark:text-slate-400">
              العمولة بتتأكد بعد تحصيل قيمة الطلب وانتهاء فترة الاسترجاع، وإحالة النفس ممنوعة.
            </p>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-0 -translate-x-3 translate-y-3 rounded-[28px] bg-primary/10 dark:bg-primary/15"
              />
              <div className="glass-card relative rounded-[28px] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/works/pixo.jpg"
                  alt="موقع Pixo اللي هتشارك رابطه وتكسب عمولة على طلباته"
                  width={1200}
                  height={750}
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-[20px] bg-mist object-cover object-top"
                />
              </div>
            </div>

            <ol className="mt-6 grid grid-cols-1 gap-3.5 min-[520px]:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="glass-card rounded-[24px] p-5">
                  <div className="flex items-center justify-between">
                    <GlassIcon name={step.icon} className="h-11 w-11 rounded-2xl" iconClassName="h-5 w-5" />
                    <span className="font-heading text-lg font-black text-primary/40 dark:text-violet-200/50">
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="mt-3.5 font-heading text-base font-extrabold leading-snug text-ink dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-[1.85] text-secondary dark:text-slate-300">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
