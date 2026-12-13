/**
 * شريط ثقة: أسماء المشاريع الحقيقية في ماركي هادئ على حافة الهيرو الداكن.
 * المحتوى مكرر مرة واحدة عشان اللوب يبقى سلس (شوف تعليق marquee في globals.css).
 * من غير شعارات وهمية ولا عدّادات — أسماء شغل حقيقي بس.
 */
export default function TrustStrip({ titles }: { titles: string[] }) {
  if (titles.length === 0) return null;

  const row = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {titles.map((title, i) => (
        <span key={`${title}-${i}`} className="flex items-center">
          <span className="whitespace-nowrap px-5 font-heading text-[15px] font-bold text-violet-100/85">
            {title}
          </span>
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-[2px] bg-accent/70" />
        </span>
      ))}
    </div>
  );

  return (
    <section aria-label="مشاريع نفتخر بتنفيذها" className="relative border-t border-white/10 py-7">
      <p className="mb-4 text-center text-[13px] font-bold tracking-wide text-violet-300/90">
        مشاريع نفتخر بتنفيذها
      </p>
      <div
        className="marquee-paused overflow-hidden"
        style={{
          maskImage: "linear-gradient(to left, transparent, black 12%, black 88%, transparent)",
          WebkitMaskImage: "linear-gradient(to left, transparent, black 12%, black 88%, transparent)",
        }}
      >
        <div className="animate-marquee flex w-max">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
