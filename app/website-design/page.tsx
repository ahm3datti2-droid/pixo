import type { Metadata } from "next";
import Link from "next/link";
import LeadForm from "@/components/LeadForm";
import WhatsAppButton from "@/components/WhatsAppButton";
import { fetchPortfolio } from "@/lib/data";
import { breadcrumbSchema, pageSeo, serviceSchema } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = pageSeo("/website-design", {
  title: "تصميم موقع لشركة في مصر",
  description:
    "تصميم موقع احترافي لشركتك في مصر يعرض خدماتك وأعمالك ويستقبل طلبات عملائك على واتساب، بتصميم بألوان وهوية علامتك وتجربة سريعة على الموبايل والكمبيوتر. السعر بعرض سعر حسب نطاق المشروع.",
  keywords: ["تصميم موقع لشركة", "شركة تصميم مواقع في مصر", "تصميم مواقع للمحلات"],
});

/** مشاريع Pixo الخاصة مش بتتعرض هنا كأعمال عملاء */
const OWN_HOSTS = new Set(["telkebir.com", "ismailiahub.com", "urbano1.app", "pixoeg.store"]);

function hostOf(link: string | null): string | null {
  if (!link) return null;
  try {
    const url = new URL(link);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2m0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23m4.52-6.17c-.25-.13-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.49-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28" />
    </svg>
  );
}

const AUDIENCE = [
  {
    title: "موقع تعريفي للشركة",
    desc: "صفحات تعرض شركتك وخدماتك وفريقك ووسائل التواصل بشكل يليق باسمك قدام العملاء والشركاء.",
  },
  {
    title: "عرض أعمال وخدمات",
    desc: "معرض لأعمالك السابقة وخدماتك بالصور والتفاصيل، عشان العميل يقرر وهو شايف شغلك الحقيقي.",
  },
  {
    title: "استقبال طلبات واستفسارات",
    desc: "نماذج تواصل وطلب عرض سعر وزر واتساب واضح، فطلبات العملاء توصلك مرتبة بدل ما تضيع في الرسائل.",
  },
  {
    title: "متجر أو نظام مرتبط بموقعك",
    desc: "لو محتاج بيع أونلاين أو حجز مواعيد أو منيو ديجيتال، بنربطه بموقعك في تجربة واحدة متكاملة.",
  },
];

const PROCESS = [
  {
    title: "نسمع ونفهم نشاطك",
    desc: "بنعرف شركتك بتقدم إيه، ومين عملاؤك، وإيه الهدف الأساسي من الموقع.",
  },
  {
    title: "نقترح الهيكل والمحتوى",
    desc: "بنرتب الصفحات والأقسام والمحتوى المطلوب، ونوضح لك التكلفة قبل ما نبدأ.",
  },
  {
    title: "نصمم بألوان هويتك",
    desc: "تصميم عربي كامل بألوان وشعار علامتك، شكله ثابت ومظبوط على الموبايل والكمبيوتر.",
  },
  {
    title: "نطوّر ونراجع معاك",
    desc: "بنبني الموقع ونراجعه معاك صفحة صفحة، ونظبط أي ملاحظات قبل النشر.",
  },
  {
    title: "ننشر ونتابع",
    desc: "بننشر الموقع على دومينك ونسلّمك شرح بسيط لإدارته، وبنفضل معاك لأي تعديلات بعد كده.",
  },
];

const FAQ = [
  {
    q: "إيه اللي محتاجه مني عشان نبدأ؟",
    a: "اسم الشركة وخدماتها ووسائل التواصل، ولو عندك شعار وألوان هوية وصور أعمال سابقة يبقى تمام، ولو مش جاهزة بنرتب معاك إيه اللي يتجهز خطوة بخطوة.",
  },
  {
    q: "الموقع هيشتغل كويس على الموبايل؟",
    a: "أيوه، التصميم متجاوب وبيتظبط على الموبايل والتابلت والكمبيوتر، لأن أغلب عملائك هيفتحوا موقعك من موبايلاتهم.",
  },
  {
    q: "أقدر أعدّل المحتوى بنفسي بعد التسليم؟",
    a: "أيوه، بنسلّمك شرح بسيط لإدارة الموقع وتعديل النصوص والصور، ولو حابب احنا نتابع التعديلات معاك بنرتب ده حسب احتياجك.",
  },
  {
    q: "عندي دومين وموقع قديم، ينفع نطوّره؟",
    a: "ينفع، بنراجع موقعك الحالي ونقولك بصراحة إيه اللي يستاهل يفضل وإيه اللي الأفضل يتعاد بناؤه، وبنربط الموقع الجديد بدومينك الحالي.",
  },
  {
    q: "إزاي أعرف تكلفة موقع شركتي؟",
    a: "التكلفة بتتحدد حسب عدد الصفحات والمزايا المطلوبة، فاطلب عرض سعر أو سيب بياناتك تحت وهنرجع لك بتفاصيل واضحة قبل أي التزام.",
  },
];

export default async function WebsiteDesignPage() {
  const [portfolio, settings] = await Promise.all([fetchPortfolio(), getSettings()]);

  const clientWorks = portfolio
    .filter((item) => {
      const host = hostOf(item.link);
      return host !== null && !OWN_HOSTS.has(host);
    })
    .slice(0, 6);

  const whatsappHref = whatsappLink(
    settings.whatsapp_number,
    "أهلاً Pixo، عايز موقع احترافي لشركتي وعايز أعرف التفاصيل"
  );

  return (
    <div className="pb-28 md:pb-16">
      <JsonLd
        data={[
          serviceSchema({
            name: "تصميم موقع لشركة في مصر",
            description:
              "تصميم موقع احترافي للشركات في مصر يعرض الخدمات والأعمال ويستقبل طلبات العملاء على واتساب. السعر بعرض سعر حسب نطاق المشروع.",
            path: "/website-design",
            serviceType: "تصميم مواقع للشركات",
          }),
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "تصميم موقع لشركة", path: "/website-design" },
          ]),
        ]}
      />
      {/* الهيرو — الهيدر والفوتر العامين بييجوا من الـ layout */}
      <section className="relative overflow-hidden bg-night">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 start-1/4 h-72 w-72 rounded-full bg-primary/35 blur-[90px] sm:h-96 sm:w-96 sm:blur-[120px]" />
          <div className="absolute -bottom-32 end-0 h-72 w-72 rounded-full bg-accent/20 blur-[90px] sm:h-96 sm:w-96 sm:blur-[130px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-transparent to-night" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:px-6 sm:py-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 px-4 py-1.5 text-xs font-bold text-violet-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] sm:text-sm">
            <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
            تصميم مواقع للشركات
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl font-heading text-4xl font-extrabold leading-[1.3] text-balance text-white sm:text-6xl sm:leading-[1.15]">
            موقع شركتك هو{" "}
            <span className="bg-gradient-to-l from-accent via-violet-300 to-primary bg-clip-text text-transparent">
              واجهتك قدام عملائك
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:mt-6 sm:text-lg">
            بنصمم لك موقع احترافي يعرض خدماتك وأعمالك ويستقبل طلبات عملائك،
            بألوان وهوية علامتك وتجربة سريعة على الموبايل والكمبيوتر.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/quote"
              className="rounded-full bg-primary px-8 py-3.5 font-extrabold text-white shadow-lg shadow-primary/40 transition hover:bg-primary-dark"
            >
              اطلب عرض سعر
            </Link>
            <a
              href="#lead-form"
              className="rounded-full border border-white/30 bg-white/10 px-8 py-3.5 font-bold text-white transition hover:border-accent hover:text-accent"
            >
              سيب بياناتك وهنكلمك
            </a>
            <WhatsAppButton
              href={whatsappHref}
              source="website-design-hero"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-8 py-3.5 font-bold text-white shadow-lg shadow-green-500/25 transition hover:brightness-95"
            >
              <WhatsAppIcon />
              كلمنا واتساب
            </WhatsAppButton>
          </div>
        </div>
      </section>

      {/* موقعك هيقدم إيه */}
      <section className="bg-mist py-14 dark:bg-night sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
            موقع شركتك هيعمل إيه؟
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {AUDIENCE.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-line bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5"
              >
                <span aria-hidden="true" className="glass-icon flex h-11 w-11 items-center justify-center rounded-2xl">
                  <span className="grid grid-cols-2 gap-1">
                    <span className="h-2 w-2 rounded-[2px] bg-primary" />
                    <span className="h-2 w-2 rounded-[2px] bg-accent" />
                    <span className="h-2 w-2 rounded-[2px] bg-accent/70" />
                    <span className="h-2 w-2 rounded-[2px] bg-primary/60" />
                  </span>
                </span>
                <h3 className="mt-4 font-heading text-xl font-extrabold text-ink dark:text-white">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-secondary dark:text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* شريط أعمال حقيقية */}
      {clientWorks.length > 0 && (
        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
              شغل سلّمناه وشغال
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center leading-relaxed text-secondary dark:text-slate-400">
              مواقع ومتاجر ومنصات حقيقية من سابقة أعمالنا، افتح أي مشروع وشوفه بنفسك.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {clientWorks.map((work) => (
                <article
                  key={work.id}
                  className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm dark:border-white/10 dark:bg-white/5"
                >
                  {work.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={work.image_url}
                      alt={work.title}
                      loading="lazy"
                      decoding="async"
                      width={960}
                      height={600}
                      className="aspect-[16/10] w-full bg-mist object-contain dark:bg-white/5"
                    />
                  ) : (
                    <div aria-hidden="true" className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-accent font-heading text-6xl font-extrabold text-white">
                      {work.title.trim().charAt(0)}
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    {work.category && (
                      <p className="text-xs font-bold text-primary dark:text-accent">{work.category}</p>
                    )}
                    <h3 className="mt-1.5 font-heading text-xl font-extrabold text-ink dark:text-white">
                      {work.title}
                    </h3>
                    <div className="mt-auto flex flex-wrap gap-2 pt-5">
                      <a
                        href={work.link as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-primary to-primary-dark px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/25 transition hover:shadow-primary/45"
                      >
                        زيارة المشروع
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                          <path d="M7 17 17 7" />
                          <path d="M8 7h9v9" />
                        </svg>
                      </a>
                      <WhatsAppButton
                        href={whatsappLink(settings.whatsapp_number, `عايز موقع زي ${work.title}`)}
                        source="website-design-work"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-green-500/20 transition hover:brightness-95"
                      >
                        عايز موقع زيه
                      </WhatsAppButton>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-8 text-center">
              <Link href="/works" className="font-bold text-primary underline-offset-4 hover:underline dark:text-accent">
                شوف كل سابقة الأعمال
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* خطوات الشغل */}
      <section className="relative overflow-hidden bg-night py-14 sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 end-1/4 h-64 w-64 rounded-full bg-primary/30 blur-[100px]" />
          <div className="absolute -bottom-24 start-0 h-64 w-64 rounded-full bg-accent/15 blur-[100px]" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center font-heading text-3xl font-extrabold text-white sm:text-4xl">
            بنشتغل معاك إزاي؟
          </h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS.map((step, i) => (
              <li
                key={step.title}
                className="rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.09] to-white/[0.04] p-5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent font-heading text-lg font-extrabold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-heading text-lg font-extrabold leading-snug text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* أسئلة شائعة */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
            أسئلة بتتسأل كتير
          </h2>
          <div className="mt-10 space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-3xl border border-line bg-white px-6 py-5 dark:border-white/10 dark:bg-white/5"
              >
                <summary className="cursor-pointer list-none font-heading text-lg font-extrabold text-ink marker:hidden dark:text-white [&::-webkit-details-marker]:hidden">
                  {item.q}
                </summary>
                <p className="mt-3 leading-relaxed text-secondary dark:text-slate-300">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* فورم الليد */}
      <section id="lead-form" className="scroll-mt-28 bg-mist py-14 dark:bg-night sm:py-20">
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl">
              جاهز تعمل موقع يليق بشركتك؟
            </h2>
            <p className="mt-3 leading-relaxed text-secondary dark:text-slate-300">
              سيب اسمك ورقم موبايلك ونوع نشاطك، وهنكلمك نسمع احتياجك ونرتب لك
              عرض سعر واضح. ولو عايز تبدأ على طول، اطلب عرض السعر أو كلمنا واتساب.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/quote"
                className="rounded-full bg-primary px-7 py-3.5 font-extrabold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
              >
                اطلب عرض سعر
              </Link>
              <WhatsAppButton
                href={whatsappHref}
                source="website-design-lead"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white shadow-lg shadow-green-500/25 transition hover:brightness-95"
              >
                <WhatsAppIcon />
                كلمنا واتساب دلوقتي
              </WhatsAppButton>
            </div>
          </div>
          <LeadForm
            source="website-design"
            service="تصميم موقع للشركات"
            whatsappHref={whatsappHref}
            title="اطلب موقع لشركتك"
            submitLabel="ابعت وهنكلمك"
            businessTypes={[
              "شركة خدمات",
              "شركة عقارات",
              "عيادة أو مركز طبي",
              "مركز تعليمي",
              "مطعم أو كافيه",
              "محل تجاري",
              "متجر إلكتروني",
              "مشروع جديد",
              "أخرى",
            ]}
          />
        </div>
      </section>

      {/* CTA واتساب ثابت — على الشمال عشان ميزحمش زرار الواتساب العائم والتنقل السفلي */}
      <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-3 right-20 z-40 md:bottom-6 md:left-6 md:right-auto">
        <WhatsAppButton
          href={whatsappHref}
          source="website-design-sticky"
          className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-extrabold text-white shadow-xl shadow-green-600/30 transition hover:brightness-95"
        >
          <WhatsAppIcon />
          اطلب موقع شركتك على واتساب
        </WhatsAppButton>
      </div>
    </div>
  );
}
