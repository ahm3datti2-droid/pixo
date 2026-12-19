import type { Metadata } from "next";
import Link from "next/link";
import LeadForm from "@/components/LeadForm";
import WhatsAppButton from "@/components/WhatsAppButton";
import { fetchPortfolio, fetchProducts } from "@/lib/data";
import { breadcrumbSchema, pageSeo, serviceSchema } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { getSettings } from "@/lib/settings";
import type { Product } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = pageSeo("/store-offer", {
  title: "تصميم متجر إلكتروني في مصر بطلب على واتساب",
  description:
    "إنشاء متجر إلكتروني في مصر لمحلك أو براندك: اعرض منتجاتك وأسعارك في رابط واحد واستقبل طلبات عملائك على واتساب. جرّب نموذجاً حياً قبل ما تطلب، والسعر واضح قبل التنفيذ.",
  keywords: ["تصميم متجر إلكتروني", "إنشاء متجر إلكتروني في مصر", "تصميم مواقع للمحلات", "تصميم متجر ملابس إلكتروني"],
});

const BASIC_SLUG = "متجر-إلكتروني-بطلب-على-واتساب";
const PRO_SLUG = "متجر-إلكتروني-احترافي";
/** مشاريع Pixo الخاصة مش بتتعرض هنا كمتاجر عملاء */
const OWN_HOSTS = new Set(["telkebir.com", "ismailiahub.com", "urbano1.app", "pixoeg.store"]);

interface Plan {
  name: string;
  price: number;
  oldPrice: number | null;
  features: string[];
  deliveryTime: string | null;
  href: string;
  highlighted: boolean;
}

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

/**
 * خطط المقارنة من الكتالوج: منتج الأساسي ومنتج الاحترافي لو موجود،
 * ولو منتج الاحترافي لسه مش في قاعدة البيانات بنرجع لباقات منتج
 * المتجر نفسه (أساسي / احترافي) بنفس أسعارها ومميزاتها.
 */
function buildPlans(basic: Product | undefined, pro: Product | undefined): Plan[] {
  if (!basic && !pro) return [];
  if (basic && pro) {
    return [
      {
        name: basic.name,
        price: basic.price,
        oldPrice: basic.old_price,
        features: basic.features,
        deliveryTime: basic.delivery_time,
        href: `/checkout/${encodeURIComponent(basic.slug)}`,
        highlighted: false,
      },
      {
        name: pro.name,
        price: pro.price,
        oldPrice: pro.old_price,
        features: pro.features,
        deliveryTime: pro.delivery_time,
        href: `/checkout/${encodeURIComponent(pro.slug)}`,
        highlighted: true,
      },
    ];
  }
  const product = (basic ?? pro) as Product;
  const packages = [...product.packages].sort((a, b) => a.sort_order - b.sort_order);
  if (packages.length > 0) {
    return packages.map((pkg, i) => ({
      name: pkg.name,
      price: pkg.price,
      oldPrice: null,
      features: pkg.features,
      deliveryTime: product.delivery_time,
      href: `/checkout/${encodeURIComponent(product.slug)}`,
      highlighted: pkg.name.includes("احترافي") || i === packages.length - 1,
    }));
  }
  return [
    {
      name: product.name,
      price: product.price,
      oldPrice: product.old_price,
      features: product.features,
      deliveryTime: product.delivery_time,
      href: `/checkout/${encodeURIComponent(product.slug)}`,
      highlighted: true,
    },
  ];
}

function CheckIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2m0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23m4.52-6.17c-.25-.13-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.49-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28" />
    </svg>
  );
}

const STEPS = [
  {
    title: "ابعت منتجاتك",
    desc: "صور المنتجات وأسعارها وأقسامها، واحنا بنرتبها لك في المتجر.",
  },
  {
    title: "بنجهّز متجرك",
    desc: "تصميم بألوان وشعار علامتك، وكل منتج بصورته وسعره وزر طلب واضح.",
  },
  {
    title: "استقبل الطلبات على واتساب",
    desc: "العميل يختار ويبعت طلبه بضغطة واحدة، ويوصلك جاهز على واتسابك.",
  },
];

const FAQ = [
  {
    q: "العميل هيطلب إزاي؟",
    a: "بيفتح لينك متجرك، يشوف المنتجات والأسعار، يضيف اللي عايزه للسلة، وبعدين يبعت الطلب بضغطة واحدة على واتسابك بنص جاهز فيه المنتجات والكميات والإجمالي.",
  },
  {
    q: "أقدر أعدّل الأسعار وأضيف منتجات بنفسي؟",
    a: "أيوه، بنسلّمك المتجر مع فيديو شرح بسيط يوضح إزاي تضيف منتج وتعدّل سعر أو صورة في أي وقت من غير ما ترجع لحد.",
  },
  {
    q: "محتاج دومين أو استضافة من عندي؟",
    a: "لو عندك دومين خاص بنربطه لك بالمتجر، ولو معندكش بنبدأ بلينك جاهز وتقدر تضيف دومينك في أي وقت بعد كده.",
  },
  {
    q: "الدفع بيتم إزاي؟",
    a: "الدفع بإنستاباي أو فودافون كاش، وبنأكد معاك الطلب على واتساب قبل ما نبدأ الشغل.",
  },
  {
    q: "ينفع أجرّب شكل المتجر قبل ما أطلب؟",
    a: "أيوه، عندنا نماذج تجريبية لمتاجر ملابس وعطور وموبايلات ومفروشات وتجميل ومنيو مطعم، تقدر تجرب السلة والطلب بنفسك من صفحة الديمو.",
  },
];

export default async function StoreOfferPage() {
  const [products, portfolio, settings] = await Promise.all([
    fetchProducts(),
    fetchPortfolio(),
    getSettings(),
  ]);

  const basic = products.find((p) => p.slug === BASIC_SLUG);
  const pro = products.find((p) => p.slug === PRO_SLUG);
  const plans = buildPlans(basic, pro);
  const startPrice = plans.length > 0 ? Math.min(...plans.map((p) => p.price)) : null;
  const deliveryTime = basic?.delivery_time ?? pro?.delivery_time ?? null;
  const features = basic?.features?.length ? basic.features : pro?.features ?? [];

  const clientStores = portfolio
    .filter((item) => {
      const host = hostOf(item.link);
      return host !== null && !OWN_HOSTS.has(host) && (item.category ?? "").includes("متجر");
    })
    .slice(0, 6);

  const whatsappHref = whatsappLink(
    settings.whatsapp_number,
    "أهلاً Pixo، عايز أعمل متجر إلكتروني بطلب على واتساب لنشاطي"
  );

  return (
    <div className="pb-28 md:pb-16">
      <JsonLd
        data={[
          serviceSchema({
            name: "تصميم متجر إلكتروني بطلب على واتساب",
            description:
              "إنشاء متجر إلكتروني في مصر للمحلات والبراندات يعرض المنتجات والأسعار ويستقبل الطلبات على واتساب.",
            path: "/store-offer",
            serviceType: "تصميم متجر إلكتروني",
            price: startPrice,
          }),
          breadcrumbSchema([
            { name: "الرئيسية", path: "/" },
            { name: "تصميم متجر إلكتروني", path: "/store-offer" },
          ]),
        ]}
      />
      {/* الهيرو — الهيدر والفوتر العامين بييجوا من الـ layout، فالصفحة مركزة على العرض بس */}
      <section className="relative overflow-hidden bg-night">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 start-1/4 h-72 w-72 rounded-full bg-primary/35 blur-[90px] sm:h-96 sm:w-96 sm:blur-[120px]" />
          <div className="absolute -bottom-32 end-0 h-72 w-72 rounded-full bg-accent/20 blur-[90px] sm:h-96 sm:w-96 sm:blur-[130px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/15 via-transparent to-night" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:px-6 sm:py-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-gradient-to-br from-white/20 via-primary/25 to-accent/10 px-4 py-1.5 text-xs font-bold text-violet-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] sm:text-sm">
            <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
            متجر إلكتروني بطلب على واتساب
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl font-heading text-4xl font-extrabold leading-[1.3] text-balance text-white sm:text-6xl sm:leading-[1.15]">
            لسه بترد على بكام؟{" "}
            <span className="bg-gradient-to-l from-accent via-violet-300 to-primary bg-clip-text text-transparent">
              خلّي متجرك يرد مكانك
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:mt-6 sm:text-lg">
            اعرض منتجاتك وأسعارك في لينك واحد واستقبل طلبات عملائك على واتساب على مدار اليوم.
          </p>

          {startPrice !== null && (
            <p className="mt-6 text-slate-300">
              {plans.length > 1 ? "يبدأ من " : "بسعر "}
              <span className="font-heading text-3xl font-extrabold text-white sm:text-4xl">
                {formatPrice(startPrice)}
              </span>
              {deliveryTime && <span className="ms-2 text-sm font-semibold text-accent">التسليم: {deliveryTime}</span>}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#lead-form"
              className="rounded-full bg-primary px-8 py-3.5 font-extrabold text-white shadow-lg shadow-primary/40 transition hover:bg-primary-dark"
            >
              اطلب متجرك
            </a>
            <Link
              href="/demo"
              className="rounded-full border border-white/30 bg-white/10 px-8 py-3.5 font-bold text-white transition hover:border-accent hover:text-accent"
            >
              جرّب الديمو بنفسك
            </Link>
            <WhatsAppButton
              href={whatsappHref}
              source="store-offer-hero"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-8 py-3.5 font-bold text-white shadow-lg shadow-green-500/25 transition hover:brightness-95"
            >
              <WhatsAppIcon />
              كلمنا واتساب
            </WhatsAppButton>
          </div>
        </div>
      </section>

      {/* المميزات من الكتالوج */}
      {features.length > 0 && (
        <section className="bg-mist py-14 dark:bg-night sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
              متجرك هيكون فيه إيه؟
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-start gap-3 rounded-3xl border border-line bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5"
                >
                  <span className="glass-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-primary dark:text-accent">
                    <CheckIcon />
                  </span>
                  <p className="font-bold leading-relaxed text-ink dark:text-white">{feature}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <div key={step.title} className="rounded-3xl bg-night p-6 text-white">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent font-heading text-lg font-extrabold">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-extrabold text-white">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate-300">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* متاجر عملاء حقيقية من سابقة الأعمال */}
      {clientStores.length > 0 && (
        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
              متاجر سلّمناها وشغالة
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center leading-relaxed text-secondary dark:text-slate-400">
              دي متاجر حقيقية من شغلنا، افتح أي واحد فيهم وشوفه بنفسك قبل ما تقرر.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {clientStores.map((store) => (
                <article
                  key={store.id}
                  className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm dark:border-white/10 dark:bg-white/5"
                >
                  {store.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={store.image_url}
                      alt={store.title}
                      loading="lazy"
                      decoding="async"
                      width={960}
                      height={600}
                      className="aspect-[16/10] w-full bg-mist object-contain dark:bg-white/5"
                    />
                  ) : (
                    <div aria-hidden="true" className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-primary to-accent font-heading text-6xl font-extrabold text-white">
                      {store.title.trim().charAt(0)}
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    {store.category && (
                      <p className="text-xs font-bold text-primary dark:text-accent">{store.category}</p>
                    )}
                    <h3 className="mt-1.5 font-heading text-xl font-extrabold text-ink dark:text-white">
                      {store.title}
                    </h3>
                    <div className="mt-auto flex flex-wrap gap-2 pt-5">
                      <a
                        href={store.link as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-primary to-primary-dark px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/25 transition hover:shadow-primary/45"
                      >
                        زيارة المتجر
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                          <path d="M7 17 17 7" />
                          <path d="M8 7h9v9" />
                        </svg>
                      </a>
                      <WhatsAppButton
                        href={whatsappLink(settings.whatsapp_number, `عايز متجر زي ${store.title}`)}
                        source="store-offer-client-store"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-green-500/20 transition hover:brightness-95"
                      >
                        عايز متجر زيه
                      </WhatsAppButton>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* مقارنة الأساسي والاحترافي بأسعار الكتالوج */}
      {plans.length > 0 && (
        <section className="bg-mist py-14 dark:bg-night sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 className="text-center font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
              اختار اللي يناسب نشاطك
            </h2>
            {deliveryTime && (
              <p className="mt-3 text-center font-semibold text-secondary dark:text-slate-400">
                مدة التسليم: {deliveryTime}
              </p>
            )}
            <div className={`mt-10 grid gap-5 ${plans.length > 1 ? "md:grid-cols-2" : "mx-auto max-w-md"}`}>
              {plans.map((plan) => (
                <article
                  key={plan.name}
                  className={`flex h-full flex-col rounded-[2rem] p-7 ${
                    plan.highlighted
                      ? "bg-night text-white shadow-xl shadow-primary/25 ring-2 ring-primary"
                      : "border border-line bg-white shadow-sm dark:border-white/10 dark:bg-white/5"
                  }`}
                >
                  <h3 className={`font-heading text-2xl font-extrabold ${plan.highlighted ? "text-white" : "text-ink dark:text-white"}`}>
                    {plan.name}
                  </h3>
                  <p className="mt-4">
                    <span className={`font-heading text-4xl font-extrabold ${plan.highlighted ? "text-white" : "text-primary dark:text-accent"}`}>
                      {formatPrice(plan.price)}
                    </span>
                    {plan.oldPrice !== null && plan.oldPrice > plan.price && (
                      <span className={`ms-2 font-bold line-through ${plan.highlighted ? "text-slate-400" : "text-slate-400"}`}>
                        {formatPrice(plan.oldPrice)}
                      </span>
                    )}
                  </p>
                  <ul className="mb-7 mt-6 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 leading-relaxed">
                        <span className={plan.highlighted ? "mt-0.5 text-accent" : "mt-0.5 text-primary dark:text-accent"}>
                          <CheckIcon className="h-4.5 w-4.5" />
                        </span>
                        <span className={plan.highlighted ? "text-slate-200" : "text-secondary dark:text-slate-300"}>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {plan.deliveryTime && (
                    <p className={`mt-5 text-sm font-semibold ${plan.highlighted ? "text-slate-300" : "text-secondary dark:text-slate-400"}`}>
                      التسليم: {plan.deliveryTime}
                    </p>
                  )}
                  <Link
                    href={plan.href}
                    className={`mt-auto block rounded-full py-3.5 text-center font-extrabold transition ${
                      plan.highlighted
                        ? "bg-gradient-to-l from-primary to-accent text-white shadow-lg shadow-primary/40 hover:brightness-110"
                        : "bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary-dark"
                    }`}
                  >
                    اطلب {plan.name}
                  </Link>
                </article>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-secondary dark:text-slate-400">
              مش متأكد أنهي أنسب لك؟{" "}
              <Link href="/demo" className="font-bold text-primary underline-offset-4 hover:underline dark:text-accent">
                جرّب نموذج تجريبي الأول
              </Link>{" "}
              أو سيب بياناتك تحت وهنرشح لك الأنسب.
            </p>
          </div>
        </section>
      )}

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
              جاهز تخلي متجرك يرد مكانك؟
            </h2>
            <p className="mt-3 leading-relaxed text-secondary dark:text-slate-300">
              سيب اسمك ورقم موبايلك ونوع نشاطك، وهنكلمك نرتب معاك منتجاتك ونبدأ.
              ولو حابب تكلمنا دلوقتي على طول، الواتساب مفتوح.
            </p>
            <WhatsAppButton
              href={whatsappHref}
              source="store-offer-lead"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white shadow-lg shadow-green-500/25 transition hover:brightness-95"
            >
              <WhatsAppIcon />
              كلمنا واتساب دلوقتي
            </WhatsAppButton>
          </div>
          <LeadForm
            source="store-offer"
            service={basic?.name ?? "متجر إلكتروني بطلب على واتساب"}
            whatsappHref={whatsappHref}
            title="اطلب متجرك"
            submitLabel="ابعت وهنكلمك"
          />
        </div>
      </section>

      {/* CTA واتساب ثابت — على الشمال عشان ميزحمش زرار الواتساب العائم والتنقل السفلي */}
      <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-3 right-20 z-40 md:bottom-6 md:left-6 md:right-auto">
        <WhatsAppButton
          href={whatsappHref}
          source="store-offer-sticky"
          className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-extrabold text-white shadow-xl shadow-green-600/30 transition hover:brightness-95"
        >
          <WhatsAppIcon />
          اطلب متجرك على واتساب
        </WhatsAppButton>
      </div>
    </div>
  );
}
