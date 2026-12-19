import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPortfolio } from "@/lib/data";
import { CASE_STUDIES, getCaseStudy, caseStudyForLink } from "@/lib/case-studies";
import { getSettings } from "@/lib/settings";
import { pageSeo } from "@/lib/seo";
import { whatsappLink } from "@/lib/utils";
import WhatsAppButton from "@/components/WhatsAppButton";

export const revalidate = 300;

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return { title: "العمل غير موجود" };
  return pageSeo(`/works/${slug}`, {
    title: `${study.title} — ${study.category}`,
    description: `${study.title} — ${study.category} من أعمال Pixo في تصميم المواقع والمتاجر الإلكترونية في مصر.`,
  });
}

/** مربعات بكسل صغيرة — بصمة Pixo البصرية */
function PixelMotif({ className = "" }: { className?: string }) {
  const cells = [
    "bg-accent", "bg-white/15", "bg-primary", "bg-white/10",
    "bg-white/10", "bg-primary/70", "bg-white/20", "bg-accent/70",
    "bg-primary/50", "bg-white/10", "bg-accent/50", "bg-white/15",
  ];
  return (
    <div aria-hidden="true" className={`grid grid-cols-4 gap-1.5 ${className}`}>
      {cells.map((cell, i) => (
        <span key={i} className={`h-2.5 w-2.5 rounded-[3px] ${cell}`} />
      ))}
    </div>
  );
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const [portfolio, settings] = await Promise.all([fetchPortfolio(), getSettings()]);
  // المشروع المتوقف رابطه ميت فمش بيتماتش بالنطاق، فبنلاقي غلافه بالعنوان
  const work = portfolio.find(
    (w) => caseStudyForLink(w.link)?.slug === slug || w.title === study.title
  );
  const cover = work?.image_url ?? null;
  const host = study.url ? new URL(study.url).hostname.replace(/^www\./, "") : null;

  return (
    <>
      {/* شريط هيرو داكن بالعنوان والغلاف */}
      <section className="relative overflow-hidden bg-night">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 start-1/4 h-96 w-96 rounded-full bg-primary/35 blur-[120px]" />
          <div className="absolute -bottom-48 end-0 h-96 w-96 rounded-full bg-accent/20 blur-[130px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-transparent to-night" />
        </div>
        <PixelMotif className="absolute end-6 top-10 hidden opacity-80 sm:grid lg:end-16" />

        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pt-14">
          <Link
            href="/works"
            className="glass-icon-dark inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-white transition-colors duration-300 hover:text-accent"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
            كل الأعمال
          </Link>

          <div className="mt-10 text-center">
            <p className="glass-icon-dark inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-violet-100">
              <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
              {study.category}
            </p>
            <h1 className="mx-auto mt-5 max-w-3xl font-heading text-4xl font-extrabold leading-[1.2] text-white sm:text-6xl">
              {study.title}
            </h1>
            {study.statusNote && (
              <p className="mx-auto mt-6 max-w-2xl rounded-3xl border border-amber-300/30 bg-amber-400/10 p-4 text-sm font-bold leading-relaxed text-amber-200 backdrop-blur">
                {study.statusNote}
              </p>
            )}
          </div>

          {/* الغلاف الحقيقي داخل إطار متصفح */}
          <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-[28px] border border-white/15 bg-white/[0.06] shadow-[0_40px_90px_-35px_rgba(108,77,255,0.75)] backdrop-blur">
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <span aria-hidden="true" className="flex shrink-0 gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
              </span>
              {host ? (
                <span
                  dir="ltr"
                  className="mx-auto max-w-full truncate rounded-full bg-white/10 px-4 py-1 text-xs font-semibold text-slate-200"
                >
                  {host}
                </span>
              ) : (
                <span className="mx-auto rounded-full bg-amber-400/15 px-4 py-1 text-xs font-bold text-amber-200">
                  مشروع متوقف حالياً
                </span>
              )}
              <span aria-hidden="true" className="w-10 shrink-0" />
            </div>
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt={study.title} className="aspect-[16/10] w-full object-contain" />
            ) : (
              <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-accent font-heading text-7xl font-extrabold text-white">
                {study.title.trim().charAt(0)}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* التفاصيل: إيه اللي اتبنى + بطاقة معلومات زجاجية */}
      <section className="bg-mist py-16 dark:bg-night sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-[28px] border border-line bg-white p-6 shadow-[0_4px_30px_-10px_rgba(26,26,46,0.10)] dark:border-white/10 dark:bg-white/5 sm:p-8">
            <p className="glass-icon inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-primary dark:text-violet-200">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[2px] bg-accent" />
              دراسة حالة
            </p>
            <h2 className="mt-4 font-heading text-3xl font-extrabold text-ink dark:text-white">
              إيه اللي اتبنى؟
            </h2>
            <ul className="mt-7 space-y-3.5">
              {study.built.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3.5 rounded-2xl border border-line bg-mist p-4 leading-relaxed text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                >
                  <span className="glass-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base font-extrabold text-primary dark:text-accent">
                    ✓
                  </span>
                  <span className="pt-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="h-fit rounded-[28px] border border-line bg-white p-6 shadow-[0_4px_30px_-10px_rgba(26,26,46,0.10)] dark:border-white/10 dark:bg-white/5 sm:p-7 lg:sticky lg:top-24">
            <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">
              بيانات المشروع
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="font-semibold text-secondary dark:text-slate-400">التصنيف</dt>
                <dd className="font-bold text-ink dark:text-white">{study.category}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="font-semibold text-secondary dark:text-slate-400">الحالة</dt>
                <dd>
                  {study.url ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      شغال دلوقتي
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      متوقف حالياً
                    </span>
                  )}
                </dd>
              </div>
              {host && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-semibold text-secondary dark:text-slate-400">النطاق</dt>
                  <dd dir="ltr" className="truncate font-bold text-ink dark:text-white">
                    {host}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-7 flex flex-col gap-2.5">
              {study.url && (
                <a
                  href={study.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-l from-primary to-primary-dark px-6 py-3.5 font-bold text-white shadow-lg shadow-primary/30 transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-primary/45"
                >
                  زيارة الموقع
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M7 17 17 7" />
                    <path d="M8 7h9v9" />
                  </svg>
                </a>
              )}
              <WhatsAppButton
                href={whatsappLink(settings.whatsapp_number, `أهلاً Pixo، عايز شغل زي ${study.title}`)}
                source="case-study"
                className="inline-flex items-center justify-center rounded-2xl bg-[#25D366] px-6 py-3.5 font-bold text-white shadow-lg shadow-green-500/25 transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:brightness-95"
              >
                عايز شغل زي ده؟ كلمنا واتساب
              </WhatsAppButton>
              <Link
                href="/works"
                className="inline-flex items-center justify-center rounded-2xl border border-line px-6 py-3.5 font-bold text-ink transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:border-primary hover:text-primary dark:border-white/20 dark:text-white dark:hover:border-violet-300 dark:hover:text-violet-200"
              >
                شوف باقي الأعمال
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
