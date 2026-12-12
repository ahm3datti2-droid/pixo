import Link from "next/link";
import Reveal from "@/components/Reveal";
import { formatPrice } from "@/lib/utils";

/**
 * بينتو الخدمات: 6 كروت بأحجام متنوعة ومرئيات CSS/SVG مصنوعة يدوياً.
 * الأسعار والروابط جاية من الكتالوج الحقيقي (بتتمرر من الصفحة) —
 * لو منتج مش موجود، السعر بيختفي والرابط بيروح لصفحة المنتجات.
 */
export interface ServiceLink {
  price: number;
  href: string;
}

export interface ServicesBentoProps {
  store: ServiceLink | null;
  web: ServiceLink | null;
  marketing: ServiceLink | null;
  branding: ServiceLink | null;
  systems: ServiceLink | null;
}

function ArrowButton({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-300 group-hover:-translate-x-1 ${
        dark
          ? "bg-white text-ink group-hover:bg-accent"
          : "bg-primary-light text-primary group-hover:bg-primary group-hover:text-white dark:bg-primary/20 dark:text-violet-200 dark:group-hover:bg-primary dark:group-hover:text-white"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
    </span>
  );
}

function CardHead({
  ar,
  en,
  desc,
  dark = false,
}: {
  ar: string;
  en: string;
  desc: string;
  dark?: boolean;
}) {
  return (
    <div>
      <p
        dir="ltr"
        className={`font-latin text-start text-[11px] font-bold uppercase tracking-[0.18em] ${
          dark ? "text-violet-300" : "text-primary dark:text-violet-300"
        }`}
      >
        {en}
      </p>
      <h3
        className={`mt-2 font-heading text-2xl font-extrabold ${dark ? "text-white" : "text-ink dark:text-white"}`}
      >
        {ar}
      </h3>
      <p className={`mt-2 max-w-md leading-relaxed ${dark ? "text-slate-300" : "text-secondary dark:text-slate-400"}`}>
        {desc}
      </p>
    </div>
  );
}

function PriceRow({
  service,
  fixedLabel,
  dark = false,
}: {
  service: ServiceLink | null;
  fixedLabel?: string;
  dark?: boolean;
}) {
  return (
    <div className="mt-auto flex items-end justify-between gap-3 pt-6">
      <div>
        {fixedLabel ? (
          <>
            <p className={`text-xs font-semibold ${dark ? "text-slate-400" : "text-secondary dark:text-slate-400"}`}>
              يبدأ من
            </p>
            <p className={`font-heading text-xl font-extrabold ${dark ? "text-white" : "text-ink dark:text-white"}`}>
              {fixedLabel}
            </p>
          </>
        ) : service ? (
          <>
            <p className="text-xs font-semibold text-secondary dark:text-slate-400">يبدأ من</p>
            <p className="font-heading text-xl font-extrabold text-ink dark:text-white">
              {formatPrice(service.price)}
            </p>
          </>
        ) : (
          <p className="text-sm font-bold text-primary dark:text-violet-300">شوف التفاصيل</p>
        )}
      </div>
      <ArrowButton dark={dark} />
    </div>
  );
}

const CARD =
  "group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-white p-6 shadow-[0_4px_32px_-16px_rgba(20,20,25,0.12)] transition-all duration-500 [transform-style:preserve-3d] hover:-translate-y-1.5 hover:shadow-[0_28px_56px_-24px_rgba(81,53,232,0.35)] dark:border-white/10 dark:bg-white/[0.04] sm:p-8 lg:hover:[transform:perspective(900px)_rotateX(1.5deg)_rotateY(-1.5deg)_translateY(-6px)]";

export default function ServicesBento({ store, web, marketing, branding, systems }: ServicesBentoProps) {
  return (
    <section className="relative overflow-hidden bg-mist py-20 dark:bg-white/[0.02] sm:py-28">
      <div className="pointer-events-none absolute -top-32 start-1/3 h-80 w-80 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold text-primary dark:text-violet-300">خدماتنا</p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-5xl sm:leading-snug">
            كل اللي محتاجه بيزنسك في مكان واحد
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-secondary dark:text-slate-400">
            من أول الهوية والموقع لحد المتجر والتسويق وأنظمة الذكاء الاصطناعي، فريق واحد بيبنيلك
            المنظومة كلها بأسعار واضحة من الأول.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* 1) حلول الذكاء الاصطناعي — كارت داكن عريض */}
          <Reveal className="md:col-span-2" delay={0}>
            <Link
              href="/ai-workforce"
              className="group relative flex h-full flex-col overflow-hidden rounded-[28px] bg-[#0B0B12] p-6 shadow-[0_32px_64px_-32px_rgba(11,11,18,0.7)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_36px_72px_-28px_rgba(81,53,232,0.55)] sm:p-8 lg:hover:[transform:perspective(900px)_rotateX(1.5deg)_rotateY(-1deg)_translateY(-6px)]"
            >
              <div className="pointer-events-none absolute -end-20 -top-24 h-72 w-72 rounded-full bg-primary/35 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-28 start-10 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
              <div className="relative grid items-center gap-8 sm:grid-cols-[1.2fr_1fr]">
                <div className="flex h-full flex-col">
                  <CardHead
                    dark
                    ar="حلول ذكاء اصطناعي"
                    en="AI Solutions"
                    desc="فريق موظفين بالذكاء الاصطناعي يرد على عملائك، يتابع مبيعاتك، ويجهز تقاريرك على مدار الساعة."
                  />
                  <PriceRow dark service={null} fixedLabel="12,000 ج.م" />
                </div>
                {/* مرئي: نواة مضيئة وحلقات ونقط الموظفين الخمسة */}
                <div className="relative mx-auto flex h-48 w-48 items-center justify-center" aria-hidden="true">
                  <span className="absolute inset-0 rounded-full border border-primary/30" />
                  <span className="absolute inset-6 rounded-full border border-dashed border-accent/30" />
                  <span className="absolute inset-12 rounded-full border border-white/10" />
                  <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#5135E8] shadow-[0_0_48px_rgba(108,77,255,0.75)]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-9 w-9">
                      <path d="M12 2a4 4 0 0 1 4 4c2.5.5 4 2.6 4 5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5c0-2.4 1.5-4.5 4-5a4 4 0 0 1 4-4z" />
                      <path d="M9 21h6" />
                    </svg>
                  </span>
                  {[
                    "start-1 top-8 bg-violet-400",
                    "end-2 top-4 bg-sky-400",
                    "end-0 bottom-10 bg-pink-400",
                    "start-3 bottom-3 bg-emerald-400",
                    "start-1/2 -top-1 bg-amber-400",
                  ].map((pos) => (
                    <span key={pos} className={`absolute h-3 w-3 rounded-full shadow-lg ${pos}`} />
                  ))}
                </div>
              </div>
            </Link>
          </Reveal>

          {/* 2) متاجر إلكترونية */}
          <Reveal delay={80}>
            <Link href={store?.href ?? "/products"} className={CARD}>
              <CardHead
                ar="متاجر إلكترونية"
                en="E-commerce"
                desc="متجر كامل بمنتجاتك وأسعارك، والعميل يطلب بضغطة واحدة على واتساب."
              />
              <div className="relative mx-auto mt-6 w-32" aria-hidden="true">
                <div className="overflow-hidden rounded-[22px] border border-line bg-mist p-2 shadow-lg shadow-primary/10 transition-transform duration-500 group-hover:-rotate-2 group-hover:scale-[1.03] dark:border-white/10 dark:bg-white/5">
                  <div className="rounded-2xl bg-gradient-to-br from-primary to-accent px-3 py-4">
                    <span className="block h-2 w-14 rounded-full bg-white/85" />
                    <span className="mt-2 block h-2 w-9 rounded-full bg-white/50" />
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <span className="h-12 rounded-xl bg-primary-light dark:bg-primary/20" />
                    <span className="h-12 rounded-xl bg-mist ring-1 ring-line dark:bg-white/5 dark:ring-white/10" />
                    <span className="h-12 rounded-xl bg-mist ring-1 ring-line dark:bg-white/5 dark:ring-white/10" />
                    <span className="h-12 rounded-xl bg-primary-light dark:bg-primary/20" />
                  </div>
                  <span className="mt-2 block rounded-full bg-[#25D366] py-1.5 text-center text-[10px] font-extrabold text-white">
                    اطلب على واتساب
                  </span>
                </div>
              </div>
              <PriceRow service={store} />
            </Link>
          </Reveal>

          {/* 3) تطوير مواقع */}
          <Reveal delay={0}>
            <Link href={web?.href ?? "/products"} className={CARD}>
              <CardHead
                ar="تطوير مواقع"
                en="Web Development"
                desc="موقع احترافي سريع يعرض شغلك ويحوّل الزوار لعملاء، جاهز في أيام مش شهور."
              />
              <div className="relative mt-6" aria-hidden="true">
                <div className="overflow-hidden rounded-2xl border border-line bg-mist shadow-lg shadow-primary/10 transition-transform duration-500 group-hover:rotate-1 group-hover:scale-[1.02] dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center gap-1.5 border-b border-line bg-white px-3 py-2 dark:border-white/10 dark:bg-white/5">
                    <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
                    <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
                    <span className="h-2 w-2 rounded-full bg-[#28C840]" />
                    <span className="ms-2 h-3.5 flex-1 rounded-full bg-mist dark:bg-white/10" />
                  </div>
                  <div className="space-y-2 p-3">
                    <span className="block h-2.5 w-3/5 rounded-full bg-primary/70" />
                    <span className="block h-2 w-4/5 rounded-full bg-line dark:bg-white/15" />
                    <span className="block h-2 w-2/3 rounded-full bg-line dark:bg-white/15" />
                    <span className="mt-1 inline-block rounded-full bg-primary px-3 py-1 text-[10px] font-bold text-white">
                      ابدأ دلوقتي
                    </span>
                  </div>
                </div>
              </div>
              <PriceRow service={web} />
            </Link>
          </Reveal>

          {/* 4) تسويق رقمي */}
          <Reveal delay={80}>
            <Link href={marketing?.href ?? "/products"} className={CARD}>
              <CardHead
                ar="تسويق رقمي"
                en="Digital Marketing"
                desc="محتوى وحملات إعلانية مدروسة توصّل بيزنسك للعملاء الصح وتزوّد مبيعاتك."
              />
              <div className="mt-6 flex h-28 items-end justify-center gap-3" aria-hidden="true">
                {[38, 56, 46, 74, 96].map((h, i) => (
                  <span
                    key={h}
                    style={{ height: `${h}%` }}
                    className={`w-9 rounded-t-xl transition-all duration-500 group-hover:scale-y-105 ${
                      i === 4
                        ? "bg-gradient-to-t from-[#5135E8] to-primary shadow-lg shadow-primary/30"
                        : "bg-primary-light dark:bg-primary/25"
                    } origin-bottom`}
                  />
                ))}
              </div>
              <PriceRow service={marketing} />
            </Link>
          </Reveal>

          {/* 5) هوية بصرية */}
          <Reveal delay={160}>
            <Link href={branding?.href ?? "/products"} className={CARD}>
              <CardHead
                ar="هوية بصرية"
                en="Branding"
                desc="لوجو وهوية كاملة تخلي علامتك مميزة ومحفوظة في ذهن العميل من أول نظرة."
              />
              <div className="mt-6 flex items-center justify-center gap-4" aria-hidden="true">
                <span className="flex h-20 w-20 items-center justify-center rounded-[22px] bg-gradient-to-br from-primary to-[#5135E8] font-latin text-3xl font-extrabold text-white shadow-xl shadow-primary/30 transition-transform duration-500 group-hover:-rotate-6">
                  P
                </span>
                <span className="grid grid-cols-2 gap-2">
                  <span className="h-9 w-9 rounded-xl bg-primary" />
                  <span className="h-9 w-9 rounded-xl bg-accent" />
                  <span className="h-9 w-9 rounded-xl bg-[#101014] dark:bg-white/80" />
                  <span className="h-9 w-9 rounded-xl bg-primary-light ring-1 ring-line dark:ring-white/10" />
                </span>
              </div>
              <PriceRow service={branding} />
            </Link>
          </Reveal>

          {/* 6) أنظمة أعمال — كارت عريض */}
          <Reveal className="md:col-span-2 lg:col-span-3" delay={0}>
            <Link href={systems?.href ?? "/products"} className={CARD}>
              <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.3fr]">
                <div className="flex h-full flex-col">
                  <CardHead
                    ar="أنظمة أعمال"
                    en="Business Systems"
                    desc="أنظمة حجز وإدارة مصممة على مقاس شغلك: مواعيد، عملاء، مخزون وتقارير في لوحة واحدة سهلة."
                  />
                  <PriceRow service={systems} />
                </div>
                {/* مرئي: لوحة تحكم مصغرة */}
                <div
                  className="overflow-hidden rounded-3xl border border-line bg-mist p-4 shadow-inner transition-transform duration-500 group-hover:scale-[1.015] dark:border-white/10 dark:bg-white/5"
                  aria-hidden="true"
                >
                  <div className="flex items-center justify-between">
                    <span className="h-2.5 w-24 rounded-full bg-ink/70 dark:bg-white/70" />
                    <span className="rounded-full bg-primary-light px-2.5 py-1 text-[10px] font-extrabold text-primary dark:bg-primary/25 dark:text-violet-200">
                      لوحة التحكم
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {["حجوزات اليوم", "عملاء جدد", "إيراد الأسبوع"].map((label, i) => (
                      <div
                        key={label}
                        className="rounded-2xl bg-white p-3 ring-1 ring-line dark:bg-white/5 dark:ring-white/10"
                      >
                        <span
                          className={`block h-2 w-8 rounded-full ${i === 0 ? "bg-primary" : i === 1 ? "bg-accent" : "bg-emerald-400"}`}
                        />
                        <p className="mt-2 text-[11px] font-bold text-secondary dark:text-slate-300">{label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 space-y-2">
                    {[88, 64, 76].map((w) => (
                      <div key={w} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-line dark:bg-white/5 dark:ring-white/10">
                        <span className="h-6 w-6 shrink-0 rounded-full bg-primary-light dark:bg-primary/25" />
                        <span style={{ width: `${w}%` }} className="h-2 rounded-full bg-line dark:bg-white/15" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
