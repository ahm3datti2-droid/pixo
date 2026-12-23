import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { breadcrumbSchema, faqSchema, pageSeo, serviceSchema } from "@/lib/seo";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = pageSeo("/saudi", {
  title: "تصميم متجر إلكتروني وموقع في السعودية",
  description:
    "Pixo يصمم متجرك الإلكتروني وموقع شركتك في السعودية: متجر بطلب على واتساب، منيو إلكتروني للمطاعم، نظام حجوزات، وهوية بصرية. اطلب عرض سعر حسب مشروعك على واتساب.",
  keywords: [
    "تصميم متجر إلكتروني في السعودية",
    "تكلفة إنشاء متجر إلكتروني في السعودية",
    "شركة تصميم مواقع في السعودية",
    "تصميم موقع لشركة في السعودية",
    "منيو إلكتروني للمطاعم في السعودية",
    "إنشاء متجر إلكتروني في الرياض",
  ],
});

const SERVICES = [
  { title: "متجر إلكتروني", text: "اعرض منتجاتك وأسعارك في رابط واحد، وعميلك يطلب وتوصلك الطلبات على واتساب، من غير عمولة على مبيعاتك." },
  { title: "موقع تعريفي للشركات", text: "موقع احترافي يعرّف عملائك بخدماتك وأعمالك وطريقة التواصل معاك، ويقوّي حضورك في بحث جوجل." },
  { title: "منيو إلكتروني للمطاعم والكافيهات", text: "منيو برمز QR على طاولاتك، تعدّل الأصناف والأسعار في أي وقت من جوالك من غير إعادة طباعة." },
  { title: "نظام حجوزات ومواعيد", text: "عميلك يحجز موعده بنفسه، وإنت تتابع الحجوزات من لوحة واحدة، للعيادات والصالونات والمراكز." },
  { title: "هوية بصرية", text: "شعار وألوان وخطوط تميّز علامتك، من أول واجهة المتجر لحد التغليف وبطاقة العمل." },
  { title: "إدارة صفحات وإعلانات", text: "محتوى وتصميمات وفيديوهات قصيرة وحملات مدروسة توصل لعملائك المستهدفين." },
];

const FAQS = [
  {
    q: "كم تكلفة إنشاء متجر إلكتروني في السعودية؟",
    a: "التكلفة تختلف حسب حجم المتجر وعدد المنتجات والمزايا المطلوبة. في Pixo لا نعرض سعراً ثابتاً للسوق السعودي، بل نرسل لك عرض سعر واضحاً بعد معرفة نشاطك ومتطلباتك، قبل أي التزام.",
  },
  {
    q: "هل تخدمون مدناً سعودية محددة؟",
    a: "نخدم أصحاب الأنشطة في كل مدن السعودية عن بُعد، ومنها الرياض وجدة والدمام ومكة المكرمة والمدينة المنورة والخبر، والتواصل والتنفيذ والتسليم يتم إلكترونياً.",
  },
  {
    q: "كيف أطلب عرض سعر؟",
    a: "راسلنا على واتساب واذكر نوع نشاطك والخدمة المطلوبة، وسنرد عليك بعرض سعر وتفاصيل التنفيذ ومدة التسليم.",
  },
  {
    q: "هل أقدر أشوف نماذج قبل ما أطلب؟",
    a: "نعم، تقدر تجرب نماذج حية من صفحة الديمو وتشوف أعمالنا المنفذة قبل اتخاذ قرارك.",
  },
];

export default function SaudiPage() {
  const wa = whatsappLink(
    "01117543009",
    "أهلاً Pixo، عندي نشاط في السعودية وعايز عرض سعر لتصميم متجر أو موقع إلكتروني",
  );
  return (
    <main className="mx-auto max-w-5xl px-4 py-14">
      <JsonLd data={serviceSchema({ name: "تصميم متجر إلكتروني وموقع في السعودية", description: "تصميم متاجر إلكترونية ومواقع شركات ومنيو إلكتروني وأنظمة حجوزات وهوية بصرية لأصحاب الأنشطة في السعودية، بعرض سعر حسب المشروع.", path: "/saudi", serviceType: "تصميم متاجر ومواقع إلكترونية", areaServed: "Saudi Arabia" })} />
      <JsonLd data={breadcrumbSchema([{ name: "الرئيسية", path: "/" }, { name: "خدماتنا في السعودية", path: "/saudi" }])} />
      <JsonLd data={faqSchema(FAQS)} />

      <p className="text-sm font-bold text-primary dark:text-accent">Pixo في السعودية</p>
      <h1 className="mt-2 text-3xl font-extrabold leading-snug text-ink dark:text-white sm:text-4xl">
        تصميم متجر إلكتروني وموقع لنشاطك في السعودية
      </h1>
      <p className="mt-4 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
        سواء نشاطك في الرياض أو جدة أو الدمام أو أي مدينة سعودية، Pixo يجهز لك حضورك الرقمي كامل:
        متجر إلكتروني يستقبل طلبات عملائك، أو موقع تعريفي لشركتك، أو منيو إلكتروني لمطعمك، أو نظام
        حجوزات، بهوية بصرية تميّز علامتك. السعر يحدد بعرض واضح حسب مشروعك قبل ما نبدأ، من غير مفاجآت.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#25D366] px-7 py-3.5 font-extrabold text-white shadow-lg transition hover:brightness-95">
          اطلب عرض سعر على واتساب
        </a>
        <Link href="/demo" className="rounded-full border border-line bg-white px-7 py-3.5 font-extrabold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white">
          جرّب نموذج حي
        </Link>
        <Link href="/works" className="rounded-full border border-line bg-white px-7 py-3.5 font-extrabold text-ink transition hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-white">
          شوف أعمالنا
        </Link>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold text-ink dark:text-white">خدماتنا لأصحاب الأنشطة في السعودية</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <article key={s.title} className="rounded-[28px] bg-white p-6 shadow-[0_10px_40px_rgba(108,77,255,0.08)] dark:bg-white/5">
              <h3 className="font-extrabold text-ink dark:text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-[28px] bg-white p-6 shadow-[0_10px_40px_rgba(108,77,255,0.08)] dark:bg-white/5 sm:p-8">
        <h2 className="text-2xl font-extrabold text-ink dark:text-white">تكلفة إنشاء متجر إلكتروني في السعودية</h2>
        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">
          أسعار المتاجر في السوق السعودي تختلف كثيراً حسب المنصة وحجم المشروع والمزايا، وعشان كده ما
          بنعرضش رقم عام قد لا يناسب مشروعك. ابعتلنا نوع نشاطك وعدد منتجاتك تقريباً والمزايا اللي
          تحتاجها، وهنبعتلك عرض سعر مفصل بمدة تنفيذ محددة، وتقدر تقارنه براحتك قبل أي قرار.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold text-ink dark:text-white">أسئلة شائعة</h2>
        <div className="mt-5 space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="rounded-3xl bg-white p-5 shadow-[0_10px_40px_rgba(108,77,255,0.08)] dark:bg-white/5">
              <summary className="cursor-pointer font-extrabold text-ink dark:text-white">{f.q}</summary>
              <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-12 text-center">
        <h2 className="text-2xl font-extrabold text-ink dark:text-white">جاهز تبدأ مشروعك؟</h2>
        <p className="mx-auto mt-2 max-w-xl leading-relaxed text-slate-600 dark:text-slate-300">
          ابعتلنا نوع نشاطك على واتساب، وهنرد عليك بعرض سعر واضح وتفاصيل التنفيذ.
        </p>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block rounded-full bg-[#25D366] px-8 py-3.5 font-extrabold text-white shadow-lg transition hover:brightness-95">
          كلمنا واتساب
        </a>
      </section>
    </main>
  );
}
