import type { Metadata } from "next";
import Link from "next/link";
import DemoStore from "@/components/DemoStore";
import { pageSeo } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const revalidate = 300;

export const metadata: Metadata = pageSeo("/demo", {
  title: "جرّب تصميم متجر إلكتروني ومنيو مطعم قبل ما تطلب",
  description:
    "جرّب نماذج تجريبية لمتاجر ملابس وعطور وموبايلات ومفروشات وتجميل ومنيو مطعم قبل ما تطلب تصميم متجرك الإلكتروني من Pixo: بحث وأقسام وسلة وطلب واتساب تجريبي.",
  keywords: ["تصميم متجر ملابس إلكتروني", "تصميم متجر إلكتروني", "تصميم منيو إلكتروني للمطاعم"],
});

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ model?: string }>;
}) {
  const [{ model }, settings] = await Promise.all([searchParams, getSettings()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl bg-amber-50 p-6 text-center dark:bg-amber-500/10 sm:p-8">
        <p className="text-sm font-extrabold text-amber-700 dark:text-amber-300">نموذج تجريبي</p>
        <h1 className="mt-1 font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
          جرّب بنفسك قبل ما تطلب
        </h1>
        <p className="mx-auto mt-2 max-w-2xl leading-relaxed text-amber-800 dark:text-amber-200">
          اختار نموذج قريب من نشاطك وجرّبه زي عميلك بالظبط: ابحث، صفّي بالأقسام،
          افتح منتج واختار المقاس أو اللون، ضيف للسلة وشوف رسالة طلب الواتساب.
          كل ده تجريبي — مفيش طلبات حقيقية بتتسجل ولا فلوس بتتدفع.
        </p>
      </div>

      <section className="mt-10">
        <DemoStore whatsappNumber={settings.whatsapp_number} initialModel={model} />
      </section>

      <section className="mt-14 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-line bg-white p-7 dark:border-white/10 dark:bg-white/5">
          <h2 className="font-heading text-2xl font-extrabold text-ink dark:text-white">منيو QR تجريبي كامل</h2>
          <p className="mt-2 leading-relaxed text-secondary dark:text-slate-300">
            شوف شكل المنيو الديجيتال اللي بنعمله للمطاعم والكافيهات في صفحة لوحده،
            زي ما العميل هيشوفه لما يمسح كود الـ QR من على الترابيزة.
          </p>
          <Link
            href="/demo/menu"
            className="mt-5 inline-block rounded-full bg-primary px-7 py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
          >
            افتح المنيو التجريبي
          </Link>
        </div>
        <div className="rounded-3xl bg-night p-7 text-white">
          <h2 className="font-heading text-2xl font-extrabold text-white">عجبك اللي شفته؟</h2>
          <p className="mt-2 leading-relaxed text-slate-300">
            اطلب متجر زي النماذج دي بمنتجاتك وأسعارك وألوان علامتك،
            وطلبات عملائك توصلك جاهزة على واتساب.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/store-offer"
              className="rounded-full bg-accent px-7 py-3 font-extrabold text-night transition hover:brightness-95"
            >
              اطلب متجر زي ده
            </Link>
            <Link
              href="/consultation"
              className="rounded-full border border-white/30 px-7 py-3 font-bold text-white transition hover:border-accent hover:text-accent"
            >
              اطلب استشارة مجانية
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
