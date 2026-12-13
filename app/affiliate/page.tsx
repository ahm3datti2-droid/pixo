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
            <h2 className="font-heading font-extrabold text-ink dark:text-white">الشروط بوضوح</h2>
            <ul className="mt-3 list-disc space-y-2 pe-5 text-sm leading-relaxed text-secondary dark:text-slate-400">
              {TERMS.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
