"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import type { CaseStudy } from "@/lib/case-studies";
import { DELIVERY_TYPE_LABELS, formatPrice, whatsappLink } from "@/lib/utils";
import ProductVisual from "./ProductVisual";
import ProductCard from "./ProductCard";
import WhatsAppButton from "./WhatsAppButton";

/**
 * «المشكلة اللي بيحلها» — مفيش حقل مخصص في details، فالنص هنا متاخد
 * من وصف المنتج نفسه (نفس الحقائق، من غير أي ادعاءات جديدة).
 * المنتجات اللي مش في الخريطة: بنحاول نستخرج جملة من الوصف فيها
 * إشارة واضحة لمشكلة، ولو مفيش القسم بيختفي خالص.
 */
const PROBLEM_BY_SLUG: Record<string, string> = {
  "متجر-إلكتروني-بطلب-على-واتساب":
    "لو منتجاتك مش معروضة في مكان واحد بصور وأسعار واضحة، العميل بيحتاج يسأل قبل ما يطلب. المتجر ده بيعرض منتجاتك، والعميل يختار اللي عايزه ويبعت الطلب مباشرة على واتساب من غير أي تعقيد أو بوابات دفع.",
  "منيو-ديجيتال-qr-للمطاعم-والكافيهات":
    "المنيو الورق بيبهدل وبيحتاج طباعة من جديد مع كل تغيير في الأسعار أو الأصناف، والعميل بيستنى حد يجيبله المنيو. المنيو الديجيتال بيفتح من كود QR على الترابيزة، وأي تعديل في الأسعار أو الأصناف بيظهر فوراً لكل العملاء.",
  "نظام-حجز-للعيادات-والصالونات":
    "المكالمات واللخبطة في المواعيد بتاخد وقتك ووقت العميل. نظام الحجز بيخلي العميل يختار المعاد المتاح ويحجز بنفسه، ويوصلك إشعار فوري على واتساب بكل حجز جديد، وتشوف حجوزات اليوم كاملة في مكان واحد.",
  "لوجو-وهوية-بصرية":
    "علامتك التجارية محتاجة شكل مميز من أول نظرة، مش قالب جاهز. بنبدأ بفهم نشاطك وجمهورك، وبعدين بنقدم لك 3 أفكار مختلفة تختار منها، وبتستلم اللوجو بكل الصيغ اللي تحتاجها للسوشيال ميديا والمطبوعات.",
  "فيديو-موشن-جرافيك-لافتتاح-محل":
    "إعلان افتتاح محلك أو إطلاق منتج جديد محتاج يوصل رسالته في ثواني ويخلي الناس تتفاعل وتشارك. الفيديو بيجمع بين الحركة والألوان والكتابة الواضحة عشان يوصل رسالتك بسرعة وبمقاسات جاهزة للفيسبوك والإنستجرام وواتساب.",
  "صور-منتجات-احترافية-بالذكاء-الاصطناعي":
    "صور المنتجات الاحترافية عادة محتاجة مصور وستوديو. هنا بتصور منتجك بموبايلك على أي خلفية، وبيتحول لصورة ستوديو احترافية جاهزة لصفحتك ومتجرك وإعلاناتك.",
  "باقة-تسويق-basic":
    "المشاريع اللي لسه بتبدأ محتاجة حضور ثابت على السوشيال ميديا. الباقة بتدير صفحتك على فيسبوك وإنستجرام بمحتوى منتظم وتصاميم احترافية، وكل شهر بيوصلك تقرير مبسط يوضح وصول المنشورات والتفاعل وعدد الرسائل.",
  "باقة-تسويق-professional":
    "النمو الأسرع محتاج وصول أكبر واستهداف دقيق لجمهورك، عشان كل جنيه إعلان يوصلك لعميل محتمل فعلاً. الباقة بتدير حملاتك الممولة وبتتابع أداءها أسبوعياً مع تعديل الاستهداف والميزانية حسب النتائج.",
  "باقة-تسويق-premium":
    "براندك محتاج فريق تسويق كامل من غير ما توظف حد. الباقة بتديك مدير حساب مخصص وخطة محتوى وإعلانات شهرية كاملة ومتابعة يومية لصفحاتك وحملاتك، عشان التسويق يبقى شغال وانت مركز في شغلك.",
  "30-قالب-بوست-جاهز-للمطاعم":
    "كل بوست جديد مش لازم يستنى مصمم. القوالب جاهزة للتعديل على Canva من الموبايل أو الكمبيوتر: غيّر النص والصورة والأسعار وانشر في دقايق، وبتشتريها مرة واحدة وتستخدمها على طول من غير اشتراك شهري.",
  "اشتراك-chatgpt-plus-شهري":
    "وقت الضغط الردود ممكن تبقى أبطأ والوصول أصعب. اشتراك Plus بيديك سرعة أعلى في الردود وأولوية في الوصول وقت الضغط، وبنفعله لك على حسابك بعد تأكيد الدفع.",
  "اشتراك-claude-plus-شهري":
    "الكتابة والتلخيص والبرمجة وتحليل الملفات بياخدوا وقت طويل لو عملتهم لوحدك. اشتراك Claude Plus بيديك مساعد ذكي يساعدك فيهم، وبنفعله لك على حسابك بعد تأكيد الدفع.",
  "بيزنسك-أونلاين-في-48-ساعة":
    "فاتح بيزنس جديد ومحتاج تبدأ أونلاين صح من غير ما تستنى أسابيع. الباقة بتجهز لك اللوجو والكارت الديجيتال وواتساب بيزنس وتسجيل النشاط على خرائط جوجل، كل ده في باقة واحدة وبسعر ثابت.",
  "عرض-البلاك-فرايدي":
    "تجهيز كل اللي بيزنسك محتاجه عشان يبقى أونلاين خدمة خدمة بيكلف أكتر من طلبهم مع بعض. العرض بيجمع الموقع والمنيو أو البديل المناسب لنشاطك واللوجو والموشن والتصميمات في عرض واحد وبسعر واحد.",
  "متجر-إلكتروني-احترافي":
    "المتجر الأساسي مناسب للبداية، لكن لو منتجاتك كتير أو عايز تصميم مخصص بالكامل وصفحة عروض وخصومات ومتابعة لزيارات متجرك، المتجر الاحترافي بيديك منتجات غير محدودة وتصميم مخصص وربط بجوجل أناليتكس، والعميل يطلب مباشرة على واتساب.",
  "تصميم-مواقع-الشركات":
    "شركتك محتاجة موقع تعريفي يعرض خدماتها بشكل احترافي ويحوّل الزوار لطلبات تواصل، وكل شركة ليها نطاق مختلف في الصفحات والمحتوى والخصائص. عشان كده السعر بيتحدد حسب النطاق المطلوب، وبنرجع لك بعرض سعر واضح قبل ما تبدأ.",
  "باقة-البداية-الكاملة-متجر-تسويق":
    "البداية أونلاين محتاجة متجر جاهز وتسويق يوصل الناس ليه من أول أسبوع. الباقة بتجمع المتجر الإلكتروني مع أول شهر من باقة التسويق Basic بسعر أقل من شراء كل حاجة لوحدها.",
};

/** تجربة مباشرة جاهزة لمنتجات معينة لو مفيش demo_url في البيانات */
const DEMO_BY_SLUG: Record<string, string> = {
  "متجر-إلكتروني-بطلب-على-واتساب": "/demo",
  "متجر-إلكتروني-احترافي": "/demo",
  "منيو-ديجيتال-qr-للمطاعم-والكافيهات": "/demo/menu",
};

function sentencesOf(text: string): string[] {
  return text
    .split(/\n+/)
    .flatMap((para) => para.split(/(?<=[.؟!])\s+/))
    .map((s) => s.trim())
    .filter(Boolean);
}

/** كل النصوص اللي في سجل المنتج نفسه، بترتيب الأقصر والأوضح الأول */
function productCorpus(product: Product): string[] {
  return [
    ...product.features,
    ...(product.details?.included?.items.map((i) => `${i.title}: ${i.desc}`) ?? []),
    ...(product.details?.note ? [product.details.note] : []),
    ...sentencesOf(product.description),
    ...(product.details?.faq?.map((f) => f.a) ?? []),
  ];
}

function problemText(product: Product): string | null {
  const known = PROBLEM_BY_SLUG[product.slug];
  if (known) return known;
  const cue = /(من غير ما|مش محتاج|بيقلل|لخبطة|بدل ما|من غير تعقيد|بيبهدل|من غير طباعة)/;
  const found = sentencesOf(product.description).find((s) => cue.test(s) && s.length <= 240);
  return found ?? null;
}

/** نص التجديد/الاستضافة من بيانات المنتج لو مذكور، وإلا null */
function renewalText(product: Product): string | null {
  const pattern = /(تجديد|بتتجدد|تتجدد|استضافة|هوستنج|بدون اشتراك|من غير اشتراك)/;
  return productCorpus(product).find((s) => pattern.test(s) && s.length <= 240) ?? null;
}

/** التعديلات والدعم بس لو مذكورين صراحة في بيانات المنتج */
function revisionsSupportText(product: Product): string | null {
  const corpus = productCorpus(product);
  const revision = corpus.find((s) => /(تعديلان|تعديلين|تعديل واحد|تعديلات مجان)/.test(s) && s.length <= 160);
  const support = corpus.find((s) => /(دعم واتساب|دعم فني|دعم أثناء)/.test(s) && s.length <= 160);
  const parts = [revision, support].filter((s): s is string => Boolean(s));
  return parts.length > 0 ? [...new Set(parts)].join(" • ") : null;
}

const WHATSAPP_ICON = (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 shrink-0" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export default function ProductDetails({
  product,
  related,
  works,
  whatsappNumber,
}: {
  product: Product;
  related: Product[];
  /** أمثلة حقيقية من سابقة الأعمال ذات صلة بالمنتج (فاضية = رابط عام بس) */
  works: CaseStudy[];
  whatsappNumber: string;
}) {
  // سعر صفر = عرض سعر فقط، وAI Workforce تفعيل بالتواصل من غير دفع مقدم
  const isQuoteOnly = product.price <= 0;
  const isAiWorkforce = product.slug === "pixo-ai-workforce";
  const monthlyFee = product.details?.monthly_fee ?? null;
  // باقة بنفس السعر الأساسي (زي «أساسي») هي الاختيار الافتراضي،
  // ومفيش زر «السعر الأساسي» مكرر جنبها بنفس السعر
  const basePackage = product.packages.find((p) => p.price === product.price) ?? null;
  const [selectedPackage, setSelectedPackage] = useState<string | null>(basePackage?.id ?? null);
  const [activeImage, setActiveImage] = useState(0);

  const pkg = product.packages.find((p) => p.id === selectedPackage) ?? null;
  const price = pkg ? pkg.price : product.price;
  const hasPackages = product.packages.length > 0 && !isQuoteOnly && !isAiWorkforce;
  // المعرض بيعرض كل صور البانر الحقيقية بتاعة المنتج من قاعدة البيانات
  // أو الـfallback زي ما هي، من غير أي رسومات بديلة.
  const images = product.images ?? [];
  const checkoutHref = pkg
    ? `/checkout/${encodeURIComponent(product.slug)}?package=${encodeURIComponent(pkg.id)}`
    : `/checkout/${encodeURIComponent(product.slug)}`;
  const waHref = whatsappLink(whatsappNumber, `عايز أستفسر عن ${product.name}`);
  const demoHref = product.demo_url ?? DEMO_BY_SLUG[product.slug] ?? null;
  const problem = problemText(product);
  const renewal = renewalText(product);
  // من غير مبالغ مخترعة: لو التجديد/الاستضافة مش مذكورين في البيانات،
  // بنوضح بس إنهم بيبانوا قبل تأكيد الطلب — وده للاشتراكات وأنظمة الويب بس
  const isWebService =
    product.delivery_type === "subscription" ||
    (product.category_name?.includes("أنظمة") ?? false) ||
    /(متجر|منيو|نظام حجز|موقع)/.test(product.name);
  const revisionsSupport = revisionsSupportText(product);
  const infoRows: { label: string; value: string }[] = [
    { label: "نوع المنتج", value: DELIVERY_TYPE_LABELS[product.delivery_type] },
    ...(product.delivery_time ? [{ label: "مدة التسليم", value: product.delivery_time }] : []),
    ...(renewal
      ? [{ label: "التجديد والاستضافة", value: renewal }]
      : isWebService
        ? [{ label: "رسوم التجديد والاستضافة", value: "إن وجدت بتتوضح قبل تأكيد الطلب" }]
        : []),
    ...(revisionsSupport ? [{ label: "التعديلات والدعم", value: revisionsSupport }] : []),
    {
      label: "الدفع",
      value: isQuoteOnly
        ? "حسب عرض السعر المتفق عليه قبل التنفيذ"
        : isAiWorkforce
          ? "الدفع بعد التفعيل، من غير دفع مقدم"
          : "إنستاباي أو فودافون كاش",
    },
  ];
  // المميزات بتظهر حتى لو فيه «الباقة فيها إيه؟» — بس من غير تكرار العناوين نفسها
  const includedTitles = product.details?.included?.items.map((i) => i.title) ?? [];
  const extraFeatures = product.details?.included
    ? product.features.filter((f) => !includedTitles.some((t) => f.includes(t) || t.includes(f)))
    : [];

  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative overflow-hidden rounded-[28px] border border-white/70 bg-white/60 shadow-[0_24px_56px_-28px_rgba(108,77,255,0.55)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
            {images.length > 0 ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[activeImage]?.url} alt={product.name} width={800} height={600} loading="lazy" decoding="async" className="aspect-[4/3] w-full bg-[#F6F2FF] object-contain" />
            ) : (
              <ProductVisual product={product} className="aspect-[4/3] w-full" big />
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((im, i) => (
                <button
                  key={im.id}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-28 shrink-0 overflow-hidden rounded-[20px] border-2 shadow-sm transition duration-300 ${i === activeImage ? "border-primary shadow-primary/30" : "border-white/60 opacity-70 hover:opacity-100 dark:border-white/10"}`}
                  aria-label={`صورة ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={im.url} alt={`${product.name} — صورة ${i + 1}`} width={800} height={600} loading="lazy" decoding="async" className="h-full w-full bg-[#F6F2FF] object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="glass-icon rounded-full px-3 py-1 font-bold text-primary dark:text-violet-200">
              {product.category_name ?? "عام"}
            </span>
            {product.is_new && (
              <span className="rounded-full bg-emerald-500 px-3 py-1 font-bold text-white">جديد</span>
            )}
            {product.badge && (
              <span className="rounded-full bg-amber-500 px-3 py-1 font-bold text-white">{product.badge}</span>
            )}
            <span className="glass-icon rounded-full px-3 py-1 font-bold text-slate-600 dark:text-slate-200">
              {DELIVERY_TYPE_LABELS[product.delivery_type]}
            </span>
            {product.delivery_time && (
              <span className="glass-icon rounded-full px-3 py-1 font-bold text-slate-600 dark:text-slate-200">
                التسليم: {product.delivery_time}
              </span>
            )}
          </div>

          <h1 className="mt-4 font-heading text-3xl font-extrabold leading-snug text-ink dark:text-white">{product.name}</h1>
          <p className="mt-3 text-lg leading-relaxed text-secondary dark:text-slate-400">{product.short_description}</p>

          <div className="glass-icon mt-5 inline-flex items-end gap-3 rounded-[20px] px-5 py-3.5">
            {isQuoteOnly ? (
              <span className="font-heading text-3xl font-extrabold text-primary dark:text-accent">اطلب عرض سعر</span>
            ) : (
              <span className="font-heading text-4xl font-extrabold text-primary dark:text-accent">{formatPrice(price)}</span>
            )}
            {!isQuoteOnly && product.old_price && product.old_price > product.price && (!pkg || pkg.id === basePackage?.id) && (
              <span className="pb-1 text-lg text-slate-400 line-through">{formatPrice(product.old_price)}</span>
            )}
            {!isQuoteOnly && product.delivery_type === "subscription" && <span className="pb-1 text-sm text-slate-400">/ شهرياً</span>}
          </div>
          {isQuoteOnly && (
            <p className="mt-2 text-sm font-semibold text-secondary dark:text-slate-400">
              السعر بيتحدد حسب نطاق الموقع وعدد الصفحات والخصائص المطلوبة، وبيوصلك في عرض سعر واضح قبل أي التزام.
            </p>
          )}
          {!isQuoteOnly && monthlyFee != null && monthlyFee > 0 && (
            <p className="mt-2 text-sm font-semibold text-secondary dark:text-slate-400">
              سعر الإعداد مرة واحدة: {formatPrice(price)}
              {isAiWorkforce ? " والدفع بعد التفعيل" : ""}. ويضاف دعم فني شهري {formatPrice(monthlyFee)} / شهرياً
              منفصل عن سعر الإعداد.
            </p>
          )}
          {!isQuoteOnly && product.delivery_type === "subscription" && product.slug.startsWith("باقة-تسويق") && (
            <p className="mt-2 text-sm font-semibold text-secondary dark:text-slate-400">
              اشتراك شهري، وميزانية الإعلانات غير مشمولة في سعر الإدارة.
            </p>
          )}

          {hasPackages && (
            <div className="mt-6">
              <h2 className="font-bold text-ink dark:text-white">اختار الباقة المناسبة ليك:</h2>
              <div className="mt-3 space-y-3">
                {product.packages.map((p) => {
                  const chosen = pkg ? pkg.id === p.id : false;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPackage(p.id)}
                      className={`w-full rounded-[20px] border-2 p-4 text-right transition ${
                        chosen ? "border-primary bg-primary-light/60 dark:bg-primary/15" : "border-white/70 bg-white/60 backdrop-blur hover:border-primary/50 dark:border-white/15 dark:bg-white/[0.05]"
                      }`}
                    >
                      <span className="flex items-center justify-between">
                        <span className="font-bold text-ink dark:text-white">{p.name}</span>
                        <span className="font-extrabold text-primary dark:text-accent">{formatPrice(p.price)}</span>
                      </span>
                      <span className="mt-2 block text-sm leading-relaxed text-secondary dark:text-slate-400">
                        {p.features.join(" • ")}
                      </span>
                    </button>
                  );
                })}
                {!basePackage && (
                <button
                  type="button"
                  onClick={() => setSelectedPackage(null)}
                  className={`w-full rounded-[20px] border-2 p-4 text-right transition ${
                    !pkg ? "border-primary bg-primary-light/60 dark:bg-primary/15" : "border-white/70 bg-white/60 backdrop-blur hover:border-primary/50 dark:border-white/15 dark:bg-white/[0.05]"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className="font-bold text-ink dark:text-white">السعر الأساسي</span>
                    <span className="font-extrabold text-primary dark:text-accent">{formatPrice(product.price)}</span>
                  </span>
                  <span className="mt-2 block text-sm leading-relaxed text-secondary dark:text-slate-400">
                    {product.features.slice(0, 3).join(" • ")}
                  </span>
                </button>
                )}
              </div>
            </div>
          )}

          {demoHref && (
            <a
              href={demoHref}
              {...(demoHref.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="glass-icon mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold text-primary transition duration-300 hover:text-primary-dark dark:text-accent dark:hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              تجربة مباشرة
            </a>
          )}

          <div className="mt-6 space-y-3">
            {isQuoteOnly ? (
              <Link
                href="/consultation"
                className="block rounded-full bg-gradient-to-l from-primary to-primary-dark py-4 text-center text-lg font-extrabold text-white shadow-xl shadow-primary/35 transition duration-300 hover:brightness-110"
              >
                اطلب عرض سعر
              </Link>
            ) : isAiWorkforce ? (
              <>
                <Link
                  href="/consultation"
                  className="block rounded-full bg-gradient-to-l from-primary to-primary-dark py-4 text-center text-lg font-extrabold text-white shadow-xl shadow-primary/35 transition duration-300 hover:brightness-110"
                >
                  اطلب التفعيل
                </Link>
                <p className="text-center text-sm font-semibold text-secondary dark:text-slate-400">
                  من غير دفع مقدم — الدفع بعد التفعيل، وحدود الدعم وتكاليف التشغيل بتتوضح قبل التعاقد.
                </p>
              </>
            ) : (
              <Link
                href={checkoutHref}
                className="block rounded-full bg-gradient-to-l from-primary to-primary-dark py-4 text-center text-lg font-extrabold text-white shadow-xl shadow-primary/35 transition duration-300 hover:brightness-110"
              >
                اطلب دلوقتي — {formatPrice(price)}
                {product.delivery_type === "subscription" ? " / شهرياً" : ""}
              </Link>
            )}
            <WhatsAppButton
              href={waHref}
              source="product-page"
              className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 text-center text-base font-extrabold text-white shadow-lg shadow-green-500/25 transition hover:brightness-95"
            >
              {WHATSAPP_ICON}
              استفسر واتساب
            </WhatsAppButton>
            <p className="text-center text-xs text-slate-400">زر الواتساب بيفتح رسالة جاهزة فيها اسم المنتج — اسأل عن أي حاجة قبل ما تطلب</p>
          </div>
        </div>
      </div>

      {/* المشكلة اللي بيحلها — من وصف المنتج نفسه، وبيختفي لو مفيش نص مناسب */}
      {problem && (
        <div className="mt-12 rounded-[28px] border border-primary/25 bg-gradient-to-bl from-primary-light/80 via-white/60 to-[#dff6fc]/70 p-6 shadow-[0_16px_40px_-24px_rgba(108,77,255,0.55)] backdrop-blur-xl dark:border-primary/30 dark:from-primary/15 dark:via-white/[0.04] dark:to-[#00CFF0]/10">
          <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">المشكلة اللي بيحلها</h2>
          <p className="mt-3 leading-relaxed text-secondary dark:text-slate-300">{problem}</p>
        </div>
      )}

      {/* Features + description — لو المنتج فيه «الباقة فيها إيه؟» بيحل محل كارت المميزات */}
      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        {product.details?.included ? (
          <div className="rounded-[28px] border border-white/70 bg-white/70 p-6 shadow-[0_16px_40px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
            <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">{product.details.included.title}</h2>
            <ul className="mt-4 space-y-4">
              {product.details.included.items.map((item) => (
                <li key={item.title} className="flex items-start gap-2.5 text-secondary dark:text-slate-300">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-600 dark:bg-emerald-500/20">✓</span>
                  <span className="leading-relaxed">
                    <span className="font-bold text-ink dark:text-white">{item.title}</span>
                    <span className="block text-sm text-secondary dark:text-slate-400">{item.desc}</span>
                  </span>
                </li>
              ))}
            </ul>
            {product.details.note && (
              <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-slate-400 dark:border-white/10">
                {product.details.note}
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-[28px] border border-white/70 bg-white/70 p-6 shadow-[0_16px_40px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
            <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">هتاخد إيه بالظبط؟</h2>
            <ul className="mt-4 space-y-3">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-secondary dark:text-slate-300">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-600 dark:bg-emerald-500/20">✓</span>
                  <span className="leading-relaxed">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="rounded-[28px] border border-white/70 bg-white/70 p-6 shadow-[0_16px_40px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
          <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">تفاصيل المنتج</h2>
          {product.description.split("\n").map((para, i) => (
            <p key={i} className="mt-3 leading-relaxed text-secondary dark:text-slate-300">
              {para}
            </p>
          ))}
          <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm dark:border-white/10">
            {infoRows.map((row) => (
              <p key={row.label} className="flex justify-between gap-6">
                <span className="shrink-0 text-slate-400">{row.label}</span>
                <span className="text-left font-bold leading-relaxed text-ink dark:text-white">{row.value}</span>
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* مميزات إضافية — بتظهر بس لو فيه included ومميزات مش مكررة فيه */}
      {extraFeatures.length > 0 && (
        <div className="mt-8 rounded-[28px] border border-white/70 bg-white/70 p-6 shadow-[0_16px_40px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
          <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">المميزات</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {extraFeatures.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-secondary dark:text-slate-300">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-600 dark:bg-emerald-500/20">✓</span>
                <span className="leading-relaxed">{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Steps + tips — من details بتاع المنتج، بتظهر بس لو موجودة */}
      {product.details?.steps && (
        <div className="mt-12">
          <h2 className="font-heading text-2xl font-extrabold text-ink dark:text-white">{product.details.steps.title}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {product.details.steps.items.map((step, i) => (
              <div
                key={step}
                className="relative rounded-[28px] border border-white/70 bg-white/70 p-6 text-center shadow-[0_16px_40px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]"
              >
                <div className="glass-icon-dark mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[#00CFF0] font-heading text-2xl font-extrabold text-white">
                  {i + 1}
                </div>
                <p className="mt-4 font-bold leading-relaxed text-ink dark:text-white">{step}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {product.details?.tips && (
        <div className="mt-8 rounded-[28px] border border-amber-200/80 bg-amber-50/70 p-6 shadow-[0_16px_40px_-24px_rgba(245,158,11,0.5)] backdrop-blur-xl dark:border-amber-500/30 dark:bg-amber-500/10">
          <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">{product.details.tips.title}</h2>
          <ul className="mt-4 space-y-3">
            {product.details.tips.items.map((tip) => (
              <li key={tip} className="flex items-start gap-2.5 text-secondary dark:text-slate-300">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true"><path d="M9 18h6" /><path d="M10 22h4" /><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z" /></svg></span>
                <span className="leading-relaxed">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* أمثلة حقيقية من سابقة الأعمال — روابط /works بس، من غير أمثلة مخترعة */}
      <div className="mt-12 rounded-[28px] border border-white/70 bg-white/70 p-6 shadow-[0_16px_40px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
        <h2 className="font-heading text-xl font-extrabold text-ink dark:text-white">أمثلة من شغلنا الحقيقي</h2>
        {works.length > 0 ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work) => (
              <Link
                key={work.slug}
                href={`/works/${work.slug}`}
                className="group rounded-[20px] border border-white/70 bg-white/60 p-5 backdrop-blur transition duration-300 motion-safe:hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_16px_36px_-20px_rgba(108,77,255,0.55)] dark:border-white/10 dark:bg-white/[0.04]"
              >
                <span className="text-xs font-bold text-primary dark:text-violet-300">{work.category}</span>
                <span className="mt-1.5 block font-extrabold text-ink group-hover:text-primary dark:text-white dark:group-hover:text-accent">
                  {work.title}
                </span>
                <span className="mt-2 block text-sm font-bold text-slate-400">شوف دراسة الحالة</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">
            شوف نماذج حقيقية من المواقع والأنظمة اللي بنيناها قبل ما تطلب.
          </p>
        )}
        <Link
          href="/works"
          className="glass-icon mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-bold text-primary transition duration-300 hover:text-primary-dark dark:text-accent dark:hover:text-white"
        >
          شوف سابقة أعمالنا
        </Link>
      </div>

      {/* Product FAQ */}
      <div className="mx-auto mt-12 max-w-3xl">
        <h2 className="text-center font-heading text-2xl font-extrabold text-ink dark:text-white">أسئلة عن المنتج ده</h2>
        <div className="mt-5 space-y-3">
          {product.details?.faq?.map((item) => (
            <details key={item.q} className="rounded-[20px] border border-white/70 bg-white/70 p-5 shadow-[0_14px_36px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
              <summary className="cursor-pointer list-none font-bold text-ink dark:text-white">{item.q}</summary>
              <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">{item.a}</p>
            </details>
          ))}
          <details className="rounded-[20px] border border-white/70 bg-white/70 p-5 shadow-[0_14px_36px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
            <summary className="cursor-pointer list-none font-bold text-ink dark:text-white">إزاي أطلب المنتج ده؟</summary>
            <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">
              {isQuoteOnly
                ? "اضغط على زر «اطلب عرض سعر» وسيب بياناتك، وهنكلمك نفهم نطاق الموقع المطلوب ونرجع لك بعرض سعر واضح قبل أي التزام. وتقدر كمان تستفسر على واتساب من الزر اللي فوق."
                : isAiWorkforce
                  ? "اضغط على زر «اطلب التفعيل» وسيب بياناتك، وهنكلمك نجهز الفريق الذكي على طبيعة نشاطك. الدفع بيكون بعد التفعيل، من غير أي دفع مقدم أو تحويل قبل ما الخدمة تشتغل."
                  : "اضغط على زر «اطلب دلوقتي»، املى بياناتك، وادفع بإنستاباي أو فودافون كاش، وارفع سكرين شوت التحويل. هنأكد طلبك ونبدأ التنفيذ أو نبعت لك رابط التحميل. ولو عندك سؤال قبل ما تطلب، زر «استفسر واتساب» بيفتح رسالة جاهزة فيها اسم المنتج."}
            </p>
          </details>
          <details className="rounded-[20px] border border-white/70 bg-white/70 p-5 shadow-[0_14px_36px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
            <summary className="cursor-pointer list-none font-bold text-ink dark:text-white">هستلم إمتى؟</summary>
            <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">
              {isQuoteOnly
                ? "مدة التنفيذ بتتحدد في عرض السعر حسب نطاق الموقع المطلوب، وهنبلغك بكل خطوة على واتساب."
                : isAiWorkforce
                  ? "معاد التفعيل بيُتفق عليه عند التعاقد حسب طبيعة نشاطك، وهنبلغك بكل خطوة على واتساب."
                  : product.delivery_type === "instant_download"
                    ? "التحميل فوري — أول ما نأكد الدفع بيوصلك رابط التحميل، وتقدر تنزله من صفحة تتبع طلبك."
                    : product.delivery_time
                      ? `مدة التسليم هي ${product.delivery_time} من تأكيد الدفع، وهنبلغك بكل خطوة على واتساب.`
                      : "هنبلغك بمعاد التسليم على واتساب بعد تأكيد الدفع، وهنبلغك بكل خطوة لحد ما تستلم."}
            </p>
          </details>
          <details className="rounded-[20px] border border-white/70 bg-white/70 p-5 shadow-[0_14px_36px_-24px_rgba(108,77,255,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
            <summary className="cursor-pointer list-none font-bold text-ink dark:text-white">أقدر أتابع طلبي؟</summary>
            <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">
              أيوه، من صفحة «تتبع طلبك» برقم الطلب ورقم موبايلك هتشوف حالة الطلب لحظة بلحظة.
            </p>
          </details>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="font-heading text-2xl font-extrabold text-ink dark:text-white">منتجات مكملة ومشابهة</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* شريط طلب ثابت للموبايل — فوق شريط التنقل السفلي (ارتفاعه حوالي 65px
          + safe-area) من غير ما يغطيه، وارتفاع الشريط نفسه 56px بس */}
      <div className="fixed inset-x-0 bottom-[calc(4.0625rem+env(safe-area-inset-bottom))] z-40 border-t border-white/60 bg-white/80 shadow-[0_-12px_36px_-18px_rgba(108,77,255,0.5)] backdrop-blur-xl dark:border-white/10 dark:bg-night/85 md:hidden">
        <div className="flex h-14 items-center gap-2 px-3">
          <div className="shrink-0 leading-tight">
            <span className="block text-[11px] font-bold text-slate-400">{isQuoteOnly ? "التسعير" : "السعر"}</span>
            <span className="block text-base font-extrabold text-primary dark:text-accent">
              {isQuoteOnly ? "حسب النطاق" : formatPrice(price)}
            </span>
          </div>
          <Link
            href={isQuoteOnly || isAiWorkforce ? "/consultation" : checkoutHref}
            className="flex h-11 flex-1 items-center justify-center rounded-full bg-gradient-to-l from-primary to-primary-dark text-base font-extrabold text-white shadow-lg shadow-primary/35"
          >
            {isQuoteOnly ? "اطلب عرض سعر" : isAiWorkforce ? "اطلب التفعيل" : "اطلب الآن"}
          </Link>
          <WhatsAppButton
            href={waHref}
            source="product-page"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-green-500/25"
          >
            {WHATSAPP_ICON}
            <span className="sr-only">استفسر واتساب عن {product.name}</span>
          </WhatsAppButton>
        </div>
      </div>
    </div>
  );
}
