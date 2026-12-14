import type { Metadata } from "next";
import Link from "next/link";
import AffiliateRegisterForm from "./RegisterForm";
import { pageSeo } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = {
  ...pageSeo("/affiliate"),
  title: "اكسب مع Pixo — برنامج شركاء التسويق",
  description:
    "انضم لبرنامج شركاء Pixo واكسب عمولة افتراضية 15% على كل طلب يتم من رابط الإحالة بتاعك، بعد تأكيد الطلب وتحصيل قيمته. التسجيل مجاني والحساب بيبدأ قيد المراجعة.",
};

const STEPS = [
  {
    title: "سجّل بياناتك",
    text: "املأ فورم التسجيل باسمك ورقم موبايلك وطريقة استلام العمولة المناسبة ليك.",
  },
  {
    title: "استنى التفعيل",
    text: "حسابك بيبدأ قيد المراجعة، وبنفعّله من عندنا بعد ما نراجع الطلب. هتاخد كود شريك خاص بيك من أول التسجيل.",
  },
  {
    title: "شارك رابط الإحالة",
    text: "بعد التفعيل هتلاقي رابط الإحالة بتاعك في لوحة الشريك، شاركه مع أي صاحب بيزنس محتاج موقع أو متجر أو خدمة رقمية.",
  },
  {
    title: "اكسب عمولتك",
    text: "كل طلب يتم من رابطك ويتأكد ويتحصّل بتتحسب عليه عمولتك، وتقدر تطلب سحب رصيدك المتاح من لوحة الشريك.",
  },
];

const FAQ = [
  {
    q: "أبدأ إزاي خطوة بخطوة؟",
    a: "سجل من الفورم اللي في الصفحة دي باسمك ورقم موبايلك وطريقة استلام العمولة. هيظهر لك كودك ولينكك الخاص على طول، وبعدها ابعتلنا على واتساب من الزر اللي هيظهر لك عشان نفعّل حسابك بسرعة.",
  },
  {
    q: "يعني إيه حسابي قيد المراجعة؟",
    a: "كل حساب جديد بيبدأ قيد المراجعة، واللينك بيبدأ يحسب العملاء بعد ما نفعّل الحساب من عندنا. أسرع طريقة للتفعيل إنك تبعتلنا واتساب بعد التسجيل باسمك وكودك.",
  },
  {
    q: "لينكي الخاص شكله إيه؟",
    a: "لينكك بيبقى على شكل pixoeg.store/?ref=CODE وكلمة CODE هي كودك الخاص. أي عميل يفتح اللينك ده بيتحفظ إنه جاي منك لمدة 30 يوم على نفس الجهاز والمتصفح.",
  },
  {
    q: "العمولة 15% بتتحسب على إيه بالظبط؟",
    a: "على إجمالي قيمة الطلب اللي العميل عمله من الموقع. مثال: طلب بـ 4,500 جنيه عمولته 675 جنيه. النسبة الافتراضية 15% والإدارة ممكن تعدلها لحساب معين بالاتفاق.",
  },
  {
    q: "العمولة بتتأكد إمتى وأقدر أسحبها إمتى؟",
    a: "أول ما العميل يعمل الطلب العمولة بتظهر عندك قيد التأكيد. بتتحول لمتاحة للسحب بعد ما نحصّل قيمة الطلب وتنتهي فترة الاسترجاع ونراجعها من الإدارة. لو الطلب اتلغى العمولة بتتلغي معاه.",
  },
  {
    q: "في حد أدنى للسحب؟",
    a: "لا، مفيش حد أدنى. تقدر تطلب سحب أي مبلغ في حدود رصيدك المتاح من لوحة المسوق، وطلب السحب بيتراجع من الإدارة قبل الصرف.",
  },
  {
    q: "بستلم فلوسي إزاي؟",
    a: "على الطريقة اللي اخترتها وقت التسجيل: إنستاباي أو فودافون كاش أو تحويل بنكي أو كاش، وبيانات الاستلام اللي سجلتها في حسابك.",
  },
  {
    q: "أدخل لوحة المسوق إزاي؟",
    a: "من صفحة لوحة المسوق برقم موبايلك وكودك الخاص، من غير باسورد. هتلاقي هناك لينكك وعمولاتك ورصيدك وطلبات السحب.",
  },
  {
    q: "لو العميل طلب بعد فترة أو كلمنا واتساب على طول؟",
    a: "لو العميل فتح لينكك وبعدين طلب من الموقع خلال 30 يوم من نفس الجهاز، العمولة بتتحسب لك حتى لو الطلب اتعمل بعد أيام. لكن لو العميل كلمنا واتساب مباشرة من غير ما يفتح لينكك ولا يطلب من الموقع، النظام مش هيعرف إنه جاي منك، فخليه يفتح اللينك الأول.",
  },
  {
    q: "ينفع أطلب لنفسي من لينكي؟",
    a: "لا، إحالة النفس ممنوعة والنظام بيمنعها تلقائيا لو الطلب اتعمل برقم موبايلك المسجل في حساب المسوق.",
  },
];

const TERMS = [
  "نسبة العمولة الافتراضية 15% من قيمة الطلب، والإدارة ممكن تعدّل النسبة لحساب معين بالاتفاق مع صاحبه.",
  "العمولة بتتأكد وتبقى متاحة للسحب بعد تحصيل قيمة الطلب وانتهاء فترة الاسترجاع، مش بمجرد تسجيل الطلب.",
  "ممنوع استخدام رابط الإحالة بتاعك في طلباتك الشخصية، والعمولة على الطلب الذاتي بتتلغي.",
  "الطلبات الوهمية أو الملغية أو المسترجعة عمولتها بتتلغي، وممكن الحساب يتوقف لو اتكرر الموضوع.",
  "طلب السحب بيتراجع من الإدارة قبل الصرف، وبيتصرف على طريقة الاستلام اللي سجلتها في حسابك.",
  "مفيش أي وعد بمبلغ معين، عمولتك بتتوقف على الطلبات الحقيقية اللي تتم من رابطك وتتأكد.",
];

export default function AffiliatePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-block rounded-full bg-primary-light px-4 py-1.5 text-sm font-bold text-primary-dark dark:bg-primary/20 dark:text-accent">
          برنامج شركاء التسويق
        </span>
        <h1 className="mt-4 font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
          اكسب مع Pixo
        </h1>
        <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">
          لو تعرف أصحاب بيزنس محتاجين موقع أو متجر إلكتروني أو أي خدمة رقمية، رشّح لهم Pixo
          برابط الإحالة بتاعك واكسب عمولة افتراضية{" "}
          <span className="font-extrabold text-ink dark:text-white">15%</span> على كل طلب يتأكد
          ويتحصّل من رابطك. النسبة ممكن الإدارة تعدّلها لحساب معين بالاتفاق.
        </p>
        <p className="mt-3 text-sm text-secondary dark:text-slate-400">
          عندك حساب شريك بالفعل؟{" "}
          <Link href="/affiliate/dashboard" className="font-bold text-primary-dark underline dark:text-accent">
            تابع عمولاتك من لوحة الشريك
          </Link>
        </p>
      </div>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <AffiliateRegisterForm />
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-3xl border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5">
            <h2 className="font-heading font-extrabold text-ink dark:text-white">إزاي بيشتغل البرنامج؟</h2>
            <ol className="mt-3 space-y-3 text-sm leading-relaxed text-secondary dark:text-slate-400">
              {STEPS.map((step, index) => (
                <li key={step.title}>
                  <span className="font-bold text-ink dark:text-white">
                    {index + 1}. {step.title}
                  </span>{" "}
                  {step.text}
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5">
            <h2 className="font-heading font-extrabold text-ink dark:text-white">ازاي بيشتغل بالتفصيل؟</h2>
            <ol className="mt-3 space-y-3 text-sm leading-relaxed text-secondary dark:text-slate-400">
              <li><span className="font-bold text-ink dark:text-white">1. سجل</span> من الفورم، وهيظهر لك كودك ولينكك الخاص فورا.</li>
              <li><span className="font-bold text-ink dark:text-white">2. فعّل حسابك</span> الحساب بيبدأ قيد المراجعة، وابعت واتساب من الزر اللي هيظهر بعد التسجيل عشان يتفعل بسرعة.</li>
              <li><span className="font-bold text-ink dark:text-white">3. شارك لينكك</span> على شكل pixoeg.store/?ref=CODE، والعميل اللي يفتحه بيتحفظ إنه منك لمدة 30 يوم.</li>
              <li><span className="font-bold text-ink dark:text-white">4. العميل يطلب من الموقع</span> فتظهر عمولتك 15% من إجمالي الطلب قيد التأكيد في لوحتك.</li>
              <li><span className="font-bold text-ink dark:text-white">5. العمولة تتأكد</span> بعد تحصيل قيمة الطلب وانتهاء فترة الاسترجاع، وبتبقى متاحة للسحب.</li>
              <li><span className="font-bold text-ink dark:text-white">6. اطلب السحب</span> من لوحة المسوق بأي مبلغ في حدود رصيدك المتاح، من غير حد أدنى، وبيتصرف بعد مراجعة الإدارة على طريقة الاستلام المسجلة.</li>
            </ol>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5">
            <h2 className="font-heading font-extrabold text-ink dark:text-white">الشروط بوضوح</h2>
            <ul className="mt-3 list-disc space-y-2 pe-5 text-sm leading-relaxed text-secondary dark:text-slate-400">
              {TERMS.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className="mx-auto mt-12 max-w-3xl">
        <h2 className="text-center font-heading text-2xl font-extrabold text-ink dark:text-white">
          أسئلة المسوقين الشائعة
        </h2>
        <div className="mt-6 space-y-3">
          {FAQ.map((item) => (
            <details
              key={item.q}
              className="rounded-3xl border border-line bg-white p-5 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5"
            >
              <summary className="cursor-pointer font-heading font-extrabold text-ink dark:text-white">
                {item.q}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-secondary dark:text-slate-400">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-secondary dark:text-slate-400">
          لسه عندك سؤال؟{" "}
          <a
            href="https://wa.me/201117543009?text=%D8%B9%D9%86%D8%AF%D9%8A%20%D8%B3%D8%A4%D8%A7%D9%84%20%D8%B9%D9%86%20%D8%A7%D9%84%D8%AA%D8%B3%D9%88%D9%8A%D9%82%20%D8%A8%D8%A7%D9%84%D8%B9%D9%85%D9%88%D9%84%D8%A9"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-primary-dark underline dark:text-accent"
          >
            كلمنا واتساب
          </a>
        </p>
      </section>
    </div>
  );
}
