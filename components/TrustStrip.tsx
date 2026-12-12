/**
 * شريط ثقة هادئ: عناوين المشاريع الحقيقية كنص ثابت مفصول بنقط،
 * من غير ماركي ولا عدّادات (الأرقام بتظهر في الهيرو).
 */
export interface TrustStat {
  value: number;
  label: string;
}

export default function TrustStrip({ titles }: { titles: string[]; stats: TrustStat[] }) {
  if (titles.length === 0) return null;

  return (
    <section className="bg-white py-12 dark:bg-night sm:py-14">
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
        <p className="text-sm font-bold text-primary dark:text-violet-300">
          مشاريع نفتخر بتنفيذها
        </p>
        <p className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5 text-sm font-medium leading-relaxed text-secondary dark:text-slate-400">
          {titles.map((title, i) => (
            <span key={`${title}-${i}`} className="inline-flex items-center gap-3">
              <span>{title}</span>
              {i < titles.length - 1 && (
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-primary/40" />
              )}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
