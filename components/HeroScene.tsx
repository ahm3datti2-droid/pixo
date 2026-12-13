/**
 * مشهد الهيرو: تكوين واحد متكامل من شغل حقيقي —
 * متصفح بعرض مشروع حقيقي، موبايل بعرض متجر حقيقي،
 * كارت تنبيه طلب جديد باسم منتج حقيقي، وكارت رسم توضيحي معلّم بوضوح.
 * من غير بانرات إعلانية ولا أسعار ولا أرقام مبيعات وهمية.
 */
export interface HeroSceneProps {
  browserImage: string;
  browserTitle: string;
  browserHost: string | null;
  phoneImage: string;
  phoneTitle: string;
}

function PixelMotif() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -top-6 start-2 grid grid-cols-4 gap-1.5">
      {[0.9, 0.45, 0.2, 0.65, 0.3, 0.8, 0.5, 0.15, 0.55, 0.25, 0.95, 0.4].map((opacity, i) => (
        <span
          key={i}
          className={`h-2.5 w-2.5 rounded-[3px] ${i === 6 ? "bg-accent" : "bg-primary"}`}
          style={{ opacity }}
        />
      ))}
    </div>
  );
}

export default function HeroScene({
  browserImage,
  browserTitle,
  browserHost,
  phoneImage,
  phoneTitle,
}: HeroSceneProps) {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      {/* توهج بنفسجي خفيف ومربعات بكسل */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-10 h-64 rounded-full bg-primary/15 blur-3xl dark:bg-primary/20"
      />
      <PixelMotif />

      {/* متصفح بعرض مشروع حقيقي */}
      <figure className="relative overflow-hidden rounded-3xl border border-line bg-white shadow-[0_24px_60px_-24px_rgba(108,77,255,0.35)] dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3 dark:border-white/10">
          <span aria-hidden="true" className="flex shrink-0 gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-primary/30" />
            <span className="h-2.5 w-2.5 rounded-full bg-line dark:bg-white/20" />
          </span>
          {browserHost ? (
            <span
              dir="ltr"
              className="mx-auto max-w-full truncate rounded-full bg-mist px-4 py-1 text-xs font-semibold text-secondary dark:bg-white/10 dark:text-slate-300"
            >
              {browserHost}
            </span>
          ) : null}
          <span aria-hidden="true" className="w-10 shrink-0" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={browserImage}
          alt={browserTitle}
          loading="eager"
          className="aspect-[16/10] w-full object-cover"
        />
      </figure>

      {/* موبايل المتجر + تنبيه الطلب + الرسم التوضيحي */}
      <div className="relative z-10 -mt-12 flex items-end gap-4 px-2 sm:-mt-16 sm:gap-5 sm:px-6">
        <figure className="w-28 shrink-0 overflow-hidden rounded-[24px] border border-line bg-white p-1.5 shadow-[0_20px_45px_-18px_rgba(16,16,24,0.35)] dark:border-white/15 dark:bg-night sm:w-36">
          <span aria-hidden="true" className="mx-auto mb-1.5 block h-1 w-10 rounded-full bg-line dark:bg-white/20" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={phoneImage}
            alt={phoneTitle}
            loading="eager"
            className="aspect-[9/15] w-full rounded-[18px] object-cover"
          />
        </figure>

        <div className="flex min-w-0 flex-1 flex-col gap-3 pb-1">
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-[0_16px_40px_-20px_rgba(16,16,24,0.30)] dark:border-white/10 dark:bg-white/5 sm:p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary dark:bg-primary/20 dark:text-violet-200">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-heading text-sm font-bold text-ink dark:text-white">
                طلب جديد
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-secondary dark:text-slate-400">
                متجر إلكتروني بطلب على واتساب
              </span>
            </span>
          </div>

          <div className="rounded-2xl border border-line bg-white p-3.5 shadow-[0_16px_40px_-20px_rgba(16,16,24,0.30)] dark:border-white/10 dark:bg-white/5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-heading text-sm font-bold text-ink dark:text-white">نشاط المتجر</p>
              <span className="rounded-full bg-mist px-2.5 py-0.5 text-[11px] font-semibold text-secondary dark:bg-white/10 dark:text-slate-300">
                بيانات توضيحية
              </span>
            </div>
            <div aria-hidden="true" className="mt-3 flex h-12 items-end gap-1.5">
              {[35, 55, 42, 70, 58, 88, 76].map((height, i) => (
                <span
                  key={i}
                  className={`flex-1 rounded-t-md ${i === 5 ? "bg-accent" : "bg-primary/70"}`}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
