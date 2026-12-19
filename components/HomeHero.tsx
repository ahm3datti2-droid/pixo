import Link from "next/link";
import { Icon, type IconName } from "./Icons";

const TRUST_ITEMS = [
  "أسعار واضحة بالجنيه",
  "مواعيد تسليم محددة",
  "دعم فني مباشر",
  "متوافق مع الموبايل",
];

const FLOATING_CHIPS: { icon: IconName; label: string; className: string }[] = [
  { icon: "store", label: "متجر إلكتروني", className: "animate-chip top-[6%] start-[2%]" },
  { icon: "qr", label: "منيو QR", className: "animate-chip-late bottom-[16%] start-[0%]" },
  { icon: "bot", label: "موظف ذكاء اصطناعي", className: "animate-chip top-[12%] end-[1%]" },
];

/**
 * هيرو الرئيسية بمستوى وكالة: خلفية كحلي غامق #0a071e في الوضعين مع
 * توهج أورورا متحرك وشبكة خفيفة، شخصية بيكسو بالسماعات واللابتوب،
 * عنوان «فكرتك على الشاشة / بصمة في السوق» بتدرج متحرك، وبطاقات
 * زجاجية عائمة بأسماء خدمات حقيقية من غير أي أرقام. مفيش نص فوق
 * الصورة نفسها، البطاقات على أطرافها.
 */
export default function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-[#0a071e] text-white">
      <div aria-hidden="true" className="hero-aurora pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0a071e] to-transparent"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:grid-cols-2 lg:gap-10">
        <div className="text-center lg:text-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[13px] font-bold text-violet-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md">
            <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-accent" />
            حلول ديجيتال جاهزة لبيزنس أقوى
          </span>

          <h1 className="mt-5 text-balance font-heading text-[38px] font-black leading-[1.32] text-white sm:text-5xl sm:leading-[1.28] lg:text-[62px]">
            فكرتك على الشاشة
            <span className="text-gradient-animated block">بصمة في السوق</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.9] text-[#ccc7df] sm:mt-5 sm:text-lg sm:leading-relaxed lg:mx-0">
            شركة تصميم مواقع ومتاجر إلكترونية في مصر لأصحاب النشاطات:
            مواقع ومتاجر وأنظمة ذكية جاهزة لنشاطك، بأسعار واضحة بالجنيه
            ومواعيد تسليم محددة. اختار الحل اللي يناسبك، وجرّبه بنفسك قبل
            ما تدفع.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 min-[420px]:flex-row sm:mt-8 lg:justify-start">
            <Link
              href="/consultation"
              className="btn-shine inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#965dff] to-[#6421ec] px-7 py-3.5 text-[15px] font-extrabold text-white shadow-lg shadow-primary/40 ring-1 ring-white/25 transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-primary/60 sm:text-base"
            >
              ابدأ مشروعك الآن
              <Icon name="arrow-left" className="h-[18px] w-[18px]" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#ce9dff]/60 bg-white/5 px-7 py-3.5 text-[15px] font-extrabold text-white backdrop-blur-md transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:bg-white/10 sm:text-base"
            >
              <Icon name="rocket" className="h-[18px] w-[18px] text-accent" />
              جرّب بنفسك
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
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-8 rounded-full bg-primary/30 blur-3xl"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-character.webp"
            alt="شخصية بيكسو بالسماعات قدام اللابتوب"
            width={775}
            height={515}
            fetchPriority="high"
            decoding="async"
            className="hero-character-mask relative aspect-[775/515] w-full object-cover"
          />
          {FLOATING_CHIPS.map((chip) => (
            <span
              key={chip.label}
              className={`glass-card-dark absolute z-10 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 text-[13px] font-extrabold text-white min-[480px]:inline-flex ${chip.className}`}
            >
              <Icon name={chip.icon} className="h-[18px] w-[18px] text-accent" />
              {chip.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
