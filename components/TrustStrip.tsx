/**
 * صف ثقة هادئ: أسماء المشاريع الحقيقية كنص ثابت مفصول بنقط.
 * من غير شعارات وهمية ولا ماركي متحرك ولا عدّادات.
 */
export default function TrustStrip({ titles }: { titles: string[] }) {
  if (titles.length === 0) return null;

  return (
    <section className="border-y border-line bg-white py-10 dark:border-white/10 dark:bg-night">
      <div className="mx-auto max-w-[1200px] px-4 text-center sm:px-6">
        <p className="text-sm font-bold text-primary dark:text-violet-300">مشاريع نفتخر بتنفيذها</p>
        <p className="mx-auto mt-4 flex max-w-4xl flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm font-medium leading-relaxed text-secondary dark:text-slate-400">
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
