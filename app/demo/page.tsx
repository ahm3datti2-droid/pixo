import type { Metadata } from "next";
import Link from "next/link";
import DemoStore from "@/components/DemoStore";
import { pageSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...pageSeo("/demo"),
  title: "جرّب بنفسك — ديمو حي",
  description: "جرّب متجر تجريبي ومنيو QR تجريبي قبل ما تطلب من Pixo — من غير أي طلبات حقيقية.",
};

export default function DemoPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl bg-amber-50 p-6 text-center dark:bg-amber-500/10">
        <h1 className="text-3xl font-extrabold text-ink dark:text-white">جرّب بنفسك — ديمو حي</h1>
        <p className="mx-auto mt-2 max-w-2xl leading-relaxed text-amber-800 dark:text-amber-200">
          دي نسخة تجريبية للعرض بس — مش متجر حقيقي، ومفيش أي طلبات بتتسجل ولا فلوس بتتدفع ولا رسايل بتتبعت.
        </p>
      </div>

      {/* متجر تجريبي */}
      <section className="mt-10">
        <h2 className="text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">متجر تجريبي</h2>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          ضيف منتجات للسلة وجرّب إتمام الطلب — هتشوف رسالة الواتساب اللي كانت هتتبعت، من غير ما تتبعت فعلاً.
        </p>
        <div className="mt-6">
          <DemoStore />
        </div>
      </section>

      {/* منيو QR تجريبي */}
      <section className="mt-14">
        <h2 className="text-2xl font-extrabold text-ink dark:text-white sm:text-3xl">منيو QR تجريبي</h2>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          دي شكل المنيو الديجيتال اللي بنعمله للمطاعم والكافيهات — افتحه وشوف الأقسام والأسعار.
        </p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* موبايل موك-أب — مفيش مكتبة QR في المشروع، فالمنيو بيتفتح بزرار */}
          <div className="mx-auto w-full max-w-xs">
            <div className="rounded-[2.5rem] border-8 border-night bg-white p-4 shadow-xl dark:bg-night">
              <div className="mx-auto mb-3 h-5 w-24 rounded-full bg-night dark:bg-white/20" />
              <div className="rounded-2xl bg-mist p-4 dark:bg-white/10">
                <p className="text-center text-lg font-extrabold text-ink dark:text-white">مطعم الديمو</p>
                <p className="mt-1 text-center text-xs text-slate-400">منيو ديجيتال — تجريبي</p>
                <div className="mt-4 space-y-2">
                  <div className="rounded-xl bg-white p-3 text-sm font-bold text-ink shadow-sm dark:bg-white/10 dark:text-white">مشويات</div>
                  <div className="rounded-xl bg-white p-3 text-sm font-bold text-ink shadow-sm dark:bg-white/10 dark:text-white">بيتزا</div>
                  <div className="rounded-xl bg-white p-3 text-sm font-bold text-ink shadow-sm dark:bg-white/10 dark:text-white">مشروبات</div>
                </div>
                <Link
                  href="/demo/menu"
                  className="mt-4 block rounded-full bg-primary py-3 text-center font-bold text-white"
                >
                  افتح المنيو
                </Link>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-center">
            <h3 className="text-xl font-extrabold text-ink dark:text-white">إزاي بيشتغل المنيو الديجيتال؟</h3>
            <ul className="mt-4 space-y-3 leading-relaxed text-slate-600 dark:text-slate-300">
              <li>• العميل بيمسح كود الـ QR من على الترابيزة وبيشوف المنيو على موبايله</li>
              <li>• الأسعار والأصناف بتتعدل في أي وقت من لوحة تحكم بسيطة، والتعديل بيظهر فوراً</li>
              <li>• من غير طباعة منيو ورق تاني، ومن غير تطبيق ينزّله العميل</li>
            </ul>
            <div className="mt-6">
              <Link
                href="/demo/menu"
                className="inline-block rounded-full bg-primary px-7 py-3.5 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
              >
                افتح المنيو التجريبي ←
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-14 overflow-hidden rounded-[2rem] bg-gradient-to-l from-primary to-[#2b1a7a] p-8 text-center text-white sm:p-12">
        <h2 className="text-2xl font-extrabold sm:text-3xl">عجبك اللي شفته؟</h2>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-white/85">
          اطلب متجر أو منيو زي ده لبيزنسك — الأسعار ثابتة وواضحة على صفحة المنتجات.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="rounded-full bg-accent px-7 py-3.5 font-bold text-night transition hover:brightness-95">
            تصفح المنتجات
          </Link>
          <Link href="/bundle" className="rounded-full bg-white px-7 py-3.5 font-bold text-primary transition hover:bg-white/90">
            كوّن باقتك
          </Link>
        </div>
      </section>
    </div>
  );
}
