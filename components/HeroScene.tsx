/**
 * مشهد الهيرو (إعادة تصميم v2): لوحة تحكم PIXO AI Workforce في إطار
 * زجاجي كبير، وغلاف مشروع حقيقي متداخل معاها في كارت زجاجي،
 * ومربعات بكسل وتوهجات بنفسجية وسماوية على الخلفية الداكنة.
 * الصور حقيقية من بيانات الأعمال — من غير أرقام وهمية.
 */
export interface HeroSceneProps {
  coverImage: string;
  coverTitle: string;
  coverHost: string | null;
  phoneImage: string;
  phoneTitle: string;
}

function PixelCluster({ className = "" }: { className?: string }) {
  const squares = [0.95, 0.4, 0.18, 0.65, 0.3, 0.85, 0.5, 0.15, 0.55, 0.25, 1, 0.4];
  return (
    <div aria-hidden="true" className={`pointer-events-none grid grid-cols-4 gap-1.5 ${className}`}>
      {squares.map((opacity, i) => (
        <span
          key={i}
          className={`h-3 w-3 rounded-[4px] ${i === 6 || i === 10 ? "bg-accent" : "bg-primary"}`}
          style={{ opacity }}
        />
      ))}
    </div>
  );
}

export default function HeroScene({
  coverImage,
  coverTitle,
  coverHost,
  phoneImage,
  phoneTitle,
}: HeroSceneProps) {
  return (
    <div className="relative mx-auto w-full max-w-[640px]">
      {/* توهجات خلفية */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 top-6 h-72 rounded-full bg-primary/35 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 start-0 h-48 w-48 rounded-full bg-accent/25 blur-2xl"
      />
      <PixelCluster className="absolute -top-8 start-1 z-20 sm:-start-4" />
      <PixelCluster className="absolute -bottom-6 end-2 z-0 hidden opacity-70 sm:grid" />

      {/* لوحة التحكم في إطار زجاجي */}
      <figure className="glass-card-dark animate-float-slow relative z-10 rounded-[28px] p-2.5">
        <div aria-hidden="true" className="flex items-center gap-2 px-3 py-2">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
          </span>
          <span
            dir="ltr"
            className="mx-auto truncate rounded-full bg-white/10 px-4 py-1 font-latin text-[11px] font-semibold tracking-wide text-violet-100"
          >
            PIXO AI Workforce
          </span>
          <span className="w-12 shrink-0" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/pixo-dashboard-wide.jpg"
          alt="لوحة تحكم PIXO AI Workforce وفريق الموظفين الأذكياء"
          width={1920}
          height={1080}
          loading="eager"
          fetchPriority="high"
          className="aspect-[16/9] w-full rounded-[20px] object-cover"
        />
      </figure>

      {/* غلاف مشروع حقيقي + كارت متجر على الموبايل */}
      <div className="relative z-20 -mt-10 flex items-end gap-3 px-1 sm:-mt-16 sm:gap-5 sm:px-6">
        <figure className="glass-card-dark w-[62%] shrink-0 rounded-[24px] p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverImage}
            alt={coverTitle}
            loading="eager"
            className="aspect-[16/10] w-full rounded-[16px] object-cover"
          />
          <figcaption className="flex items-center justify-between gap-2 px-2 pb-1 pt-2.5">
            <span className="truncate font-heading text-sm font-bold text-white">{coverTitle}</span>
            {coverHost ? (
              <span dir="ltr" className="shrink-0 truncate font-latin text-[11px] font-semibold text-accent">
                {coverHost}
              </span>
            ) : null}
          </figcaption>
        </figure>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <figure className="glass-card-dark overflow-hidden rounded-[22px] p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={phoneImage}
              alt={phoneTitle}
              loading="eager"
              className="aspect-[16/11] w-full rounded-[16px] object-cover"
            />
            <figcaption className="truncate px-2 pb-1 pt-2 font-heading text-xs font-bold text-white">
              {phoneTitle}
            </figcaption>
          </figure>

          <div className="glass-card-dark flex items-center gap-2.5 rounded-[20px] px-3.5 py-3">
            <span className="glass-icon-dark flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white">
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
              <span className="flex items-center gap-1.5 font-heading text-[13px] font-bold text-white">
                طلب جديد
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent" />
              </span>
              <span className="block truncate text-[11px] text-violet-200/80">
                متجر إلكتروني بطلب على واتساب
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
