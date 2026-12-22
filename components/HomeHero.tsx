import Link from "next/link";
import { Icon, type IconName } from "./Icons";

const TRUST_ITEMS: { icon: IconName; label: string }[] = [
  { icon: "shield", label: "أسعار واضحة بالجنيه" },
  { icon: "clock", label: "مواعيد تسليم محددة" },
  { icon: "message", label: "دعم فني مباشر" },
  { icon: "phone", label: "متوافق مع الموبايل" },
];

/**
 * هيرو الرئيسية بأسلوب سلس: خلفية فاتحة هادية، عنوان كبير في النص
 * وكلمة مميزة بخلفية بنفسجية، أزرار كبسولة، شبكة ثقة 2×2، وشخصية
 * بيكسو في كارت كبير بحواف ناعمة. هوية بيكسو زي ما هي.
 */
export default function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-[#f7f6fc] dark:bg-[#0a071e]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 start-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl dark:bg-primary/25"
      />
      <div className="relative mx-auto max-w-3xl px-5 pb-14 pt-12 text-center sm:pb-20 sm:pt-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-4 py-2 text-[13px] font-bold text-ink shadow-sm dark:border-white/15 dark:bg-white/5 dark:text-violet-100">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
          حلول ديجيتال جاهزة لبيزنس أقوى
        </span>

        <h1 className="mt-6 text-balance font-heading text-[40px] font-black leading-[1.3] text-ink dark:text-white sm:text-6xl sm:leading-[1.25]">
          فكرتك على الشاشة،
          <span className="relative mx-2 inline-block px-2">
            <span aria-hidden="true" className="absolute inset-x-0 bottom-1 top-[55%] rounded-md bg-primary/25 dark:bg-primary/40" />
            <span className="relative text-primary dark:text-violet-300">بصمة</span>
          </span>
          في السوق
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-[15px] leading-[1.95] text-secondary dark:text-slate-300 sm:text-lg">
          شركة تصميم مواقع ومتاجر إلكترونية في مصر لأصحاب النشاطات.
          اختار الحل اللي يناسب نشاطك، وجرّبه بنفسك قبل ما تدفع.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Link
            href="/consultation"
            className="inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-ink/20 transition-transform duration-300 motion-safe:hover:-translate-y-0.5 dark:bg-white dark:text-ink"
          >
            ابدأ مشروعك الآن
            <Icon name="arrow-left" className="h-5 w-5 text-accent" />
          </Link>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-6 py-3 text-sm font-extrabold text-ink shadow-sm transition-colors hover:border-primary/40 dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              <Icon name="rocket" className="h-4 w-4 text-primary dark:text-violet-300" />
              جرّب بنفسك
            </Link>
            <Link
              href="/works"
              className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-6 py-3 text-sm font-extrabold text-ink shadow-sm transition-colors hover:border-primary/40 dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              <Icon name="store" className="h-4 w-4 text-primary dark:text-violet-300" />
              شوف أعمالنا
            </Link>
          </div>
        </div>

        <ul className="mx-auto mt-9 grid max-w-lg grid-cols-2 gap-3 text-start">
          {TRUST_ITEMS.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-3 rounded-[20px] bg-white px-4 py-3.5 shadow-[0_8px_30px_rgba(108,77,255,0.08)] dark:bg-white/5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/20 dark:text-violet-300">
                <Icon name={item.icon} className="h-5 w-5" />
              </span>
              <span className="text-[13.5px] font-extrabold leading-snug text-ink dark:text-white">
                {item.label}
              </span>
            </li>
          ))}
        </ul>

        <div className="relative mx-auto mt-10 max-w-2xl overflow-hidden rounded-[32px] shadow-[0_24px_60px_rgba(108,77,255,0.18)] ring-1 ring-primary/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-character.webp"
            alt="شخصية بيكسو بالسماعات قدام اللابتوب"
            width={775}
            height={515}
            fetchPriority="high"
            decoding="async"
            className="aspect-[775/515] w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
