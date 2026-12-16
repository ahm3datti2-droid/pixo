import Link from "next/link";
import { Icon } from "./Icons";

const TRUST_ITEMS = [
  "أسعار واضحة",
  "مواعيد تسليم محددة",
  "دعم فني مباشر",
  "متوافق مع الموبايل",
];

/**
 * هيرو الرئيسية بتصميم أحمد الجديد: خلفية كحلي غامق #0a071e في الوضعين،
 * شخصية بيكسو بالسماعات واللابتوب، وعنوان «فكرتك على الشاشة / بصمة في
 * السوق» بتدرج بنفسجي-سماوي. الصورة مدموجة في الخلفية بقناع ناعم من
 * الحواف، ومفيش أي نص فوقها.
 */
export default function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-[#0a071e] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 end-[-12%] h-72 w-72 rounded-full bg-primary/35 blur-3xl sm:h-96 sm:w-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 start-[-10%] h-72 w-72 rounded-full bg-accent/15 blur-3xl sm:h-96 sm:w-96"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:grid-cols-2 lg:gap-10">
        <div className="text-center lg:text-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[13px] font-bold text-violet-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
            حلول ديجيتال جاهزة لبيزنس أقوى
          </span>

          <h1 className="mt-5 text-balance font-heading text-[36px] font-black leading-[1.35] text-white sm:text-5xl sm:leading-[1.3] lg:text-[58px]">
            فكرتك على الشاشة
            <span className="block bg-gradient-to-l from-[#b15bff] via-[#638fff] to-[#0cf4fa] bg-clip-text text-transparent">
              بصمة في السوق
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.9] text-[#ccc7df] sm:mt-5 sm:text-lg sm:leading-relaxed lg:mx-0">
            بنصمم ونبرمج مواقع ومتاجر وأنظمة ذكية تناسب شغلك، بأسعار واضحة
            ومواعيد تسليم محددة.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 min-[420px]:flex-row sm:mt-8 lg:justify-start">
            <Link
              href="/consultation"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#965dff] to-[#6421ec] px-7 py-3.5 text-[15px] font-extrabold text-white shadow-lg shadow-primary/40 ring-1 ring-white/25 transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-primary/60 sm:text-base"
            >
              ابدأ مشروعك
              <Icon name="arrow-left" className="h-[18px] w-[18px]" />
            </Link>
            <Link
              href="/works"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#ce9dff]/60 bg-white/5 px-7 py-3.5 text-[15px] font-extrabold text-white backdrop-blur-md transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:bg-white/10 sm:text-base"
            >
              شوف أعمالنا
            </Link>
          </div>

          <ul className="mt-7 flex flex-wrap justify-center gap-2 lg:justify-start">
            {TRUST_ITEMS.map((item) => (
              <li
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[12.5px] font-bold text-violet-100 backdrop-blur-md"
              >
                <Icon name="check" className="h-3.5 w-3.5 text-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-character.png"
            alt="شخصية بيكسو بالسماعات قدام اللابتوب"
            width={775}
            height={515}
            fetchPriority="high"
            decoding="async"
            className="hero-character-mask aspect-[775/515] w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
