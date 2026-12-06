import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPortfolio } from "@/lib/data";
import { getCaseStudy, caseStudyForLink } from "@/lib/case-studies";
import { getSettings } from "@/lib/settings";
import { pageSeo } from "@/lib/seo";
import { whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return { title: "العمل غير موجود" };
  return {
    ...pageSeo(`/works/${slug}`),
    title: study.title,
    description: `${study.title} — ${study.category}. شغل من أعمال Pixo.`,
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const [portfolio, settings] = await Promise.all([fetchPortfolio(), getSettings()]);
  const work = portfolio.find((w) => caseStudyForLink(w.link)?.slug === slug);
  const cover = work?.image_url ?? null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/works" className="font-bold text-primary hover:underline dark:text-accent">
        → كل الأعمال
      </Link>

      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm dark:border-white/10 dark:bg-white/5">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={study.title} className="aspect-[16/9] w-full object-cover" />
        ) : (
          <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-primary to-accent text-6xl font-extrabold text-white">
            {study.title.trim().charAt(0)}
          </div>
        )}
        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-extrabold text-ink dark:text-white">{study.title}</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">{study.category}</p>

          {study.statusNote && (
            <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-bold leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              {study.statusNote}
            </p>
          )}

          <h2 className="mt-8 text-xl font-extrabold text-ink dark:text-white">إيه اللي اتبنى؟</h2>
          <ul className="mt-4 space-y-3">
            {study.built.map((item) => (
              <li key={item} className="flex items-start gap-3 leading-relaxed text-slate-600 dark:text-slate-300">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-extrabold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            {study.url && (
              <a
                href={study.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-primary px-7 py-3.5 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
              >
                زيارة الموقع ↗
              </a>
            )}
            <a
              href={whatsappLink(settings.whatsapp_number, `أهلاً Pixo، عايز شغل زي ${study.title}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white shadow-lg transition hover:brightness-95"
            >
              عايز شغل زي ده؟ كلمنا واتساب
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
