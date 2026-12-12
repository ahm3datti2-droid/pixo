import Link from "next/link";
import Reveal from "@/components/Reveal";
import { formatPrice } from "@/lib/utils";

/**
 * قسم برنامج المسوقين في الرئيسية.
 * النسبة المعروضة (١٥٪) هي النسبة الافتراضية القابلة للتعديل من الإدارة،
 * والمثال محسوب من سعر المتجر الحقيقي الممرر من الصفحة، مش رقم ثابت.
 */
const STEPS = [
  {
    number: "١",
    title: "سجل كمسوق",
    text: "اعمل حسابك في البرنامج وخد رابط الإحالة الخاص بيك.",
  },
  {
    number: "٢",
    title: "شارك رابط الإحالة الخاص بيك",
    text: "انشر رابطك مع عملائك أو على صفحاتك، وكل طلب ييجي منه بيتحسب لك.",
  },
  {
    number: "٣",
    title: "اكسب عمولتك واطلب سحبها",
    text: "تابع عمولاتك من لوحة المسوق واطلب سحبها بعد ما تتأكد.",
  },
];

export default function AffiliateSection({ storePrice }: { storePrice: number | null }) {
  return (
    <section className="relative overflow-hidden bg-mist py-24 dark:bg-white/[0.02] sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 start-[-8%] h-96 w-96 rounded-full bg-primary-light/80 blur-3xl dark:bg-primary/10"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-x-12 gap-y-10 lg:grid-cols-2 lg:gap-x-16">
          <Reveal className="order-1 lg:order-none lg:col-start-1 lg:row-start-1">
            <p className="text-sm font-bold text-primary dark:text-violet-300">برنامج المسوقين</p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-5xl sm:leading-snug">
              اكسب مع Pixo
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-secondary dark:text-slate-400">
              شارك رابطك وخد عمولة على كل طلب ييجي منك.
            </p>

            <p className="mt-8 inline-flex items-baseline gap-2 rounded-full bg-primary-light px-5 py-2.5 font-bold text-primary dark:bg-primary/15 dark:text-violet-200">
              <span className="font-heading text-2xl font-extrabold">١٥٪</span>
              عمولة على كل طلب، قابلة للتعديل من الإدارة
            </p>
          </Reveal>

          <Reveal
            delay={100}
            className="order-2 lg:order-none lg:col-start-2 lg:row-start-1"
          >
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-0 -translate-x-4 translate-y-4 rounded-[28px] bg-primary-light dark:bg-primary/15"
              />
              <div className="relative rounded-[28px] border border-line bg-white p-2 shadow-xl shadow-primary/10 dark:border-white/10 dark:bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/products/marketing-pro.jpg"
                  alt="تصميم باقة التسويق Professional من Pixo"
                  width={800}
                  height={600}
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-[20px] bg-mist object-cover"
                />
              </div>
            </div>
          </Reveal>

          <Reveal className="order-3 lg:order-none lg:col-start-1 lg:row-start-2">
            {storePrice !== null && (
              <p className="max-w-xl rounded-3xl border border-line bg-white px-6 py-5 leading-relaxed text-secondary shadow-sm shadow-ink/5 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:shadow-none">
                مثال: لو عميل طلب متجر إلكتروني بـ{" "}
                <strong className="font-bold text-ink dark:text-white">{formatPrice(storePrice)}</strong>{" "}
                من رابطك، عمولتك{" "}
                <strong className="font-bold text-primary dark:text-violet-300">
                  {formatPrice(Math.round(storePrice * 0.15))}
                </strong>
                .
              </p>
            )}

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-secondary dark:text-slate-400">
              العمولة بتتأكد بعد تحصيل قيمة الطلب وانتهاء فترة الاسترجاع، وإحالة النفس ممنوعة.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/affiliate"
                className="inline-flex items-center rounded-full bg-primary px-8 py-4 font-bold text-white shadow-lg shadow-primary/20 transition hover:bg-[#5135E8]"
              >
                سجل كمسوق
              </Link>
              <Link
                href="/affiliate/dashboard"
                className="inline-flex items-center rounded-full border border-line bg-white px-8 py-4 font-bold text-ink transition hover:border-primary/50 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200"
              >
                لوحة المسوق
              </Link>
            </div>
          </Reveal>

          <Reveal
            delay={100}
            className="order-4 lg:order-none lg:col-start-2 lg:row-start-2"
          >
            <ol className="rounded-[28px] border border-line bg-white p-6 shadow-sm shadow-ink/5 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none sm:p-8">
              {STEPS.map((step, index) => (
                <li
                  key={step.number}
                  className={`flex gap-4 ${index > 0 ? "mt-8 border-t border-line pt-8 dark:border-white/10" : ""}`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white font-heading text-lg font-extrabold text-primary ring-1 ring-line dark:bg-white/5 dark:text-violet-300 dark:ring-white/10">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="font-heading text-lg font-bold text-ink dark:text-white">{step.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-secondary dark:text-slate-400">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
