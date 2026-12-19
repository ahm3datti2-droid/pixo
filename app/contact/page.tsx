import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";
import { pageSeo } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageSeo("/contact", {
  title: "تواصل معنا لطلب تصميم موقع أو متجر إلكتروني",
  description:
    "كلمنا على واتساب 01117543009 أو ابعت رسالة من النموذج لطلب تصميم موقع أو متجر إلكتروني أو منيو مطعم، وفريق Pixo هيرد عليك في أقرب وقت.",
});

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14">
      <h1 className="font-heading text-3xl font-extrabold text-ink dark:text-white">تواصل معنا</h1>
      <p className="mt-2 text-secondary dark:text-slate-400">عندك سؤال أو عايز تطلب خدمة مخصوصة؟ ابعت لنا أو كلمنا واتساب.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ContactForm />
        </div>
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-[28px] bg-gradient-to-br from-primary to-primary-dark p-6 text-white shadow-lg">
            <h2 className="font-heading text-lg font-extrabold">أسرع طريقة للتواصل</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/85">
              كلمنا واتساب على رقم <span className="font-bold" dir="ltr">{settings.whatsapp_number}</span> وهنرد عليك في أقرب وقت.
            </p>
            <a
              href={whatsappLink(settings.whatsapp_number, "أهلاً Pixo، عايز أستفسر عن منتجاتكم")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-full bg-[#25D366] px-6 py-3 font-bold text-white transition hover:brightness-95"
            >
              افتح واتساب
            </a>
          </div>
          <div className="rounded-[28px] border border-primary/25 bg-primary-light p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-primary/40 dark:bg-primary/15">
            <h2 className="font-heading font-extrabold text-ink dark:text-white">عايز استشارة مجانية أو مكالمة؟</h2>
            <p className="mt-2 text-sm leading-relaxed text-secondary dark:text-slate-300">
              سيب رقمك وهنكلمك في الوقت المناسب ليك، نسمع احتياجك ونرشح لك الحل الأنسب لبيزنسك بدون أي التزام.
            </p>
            <Link
              href="/consultation"
              className="mt-4 inline-block rounded-full bg-primary px-6 py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
            >
              اطلب استشارة مجانية
            </Link>
          </div>
          <div className="rounded-[28px] border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5">
            <h2 className="font-heading font-extrabold text-ink dark:text-white">معلومات التواصل</h2>
            <ul className="mt-3 space-y-2 text-sm text-secondary dark:text-slate-400">
              <li>واتساب / موبايل: <span className="font-bold text-ink dark:text-white" dir="ltr">{settings.whatsapp_number}</span></li>
              <li>البريد الإلكتروني: <a href="mailto:info@pixoeg.store" className="font-bold text-primary hover:underline dark:text-accent" dir="ltr">info@pixoeg.store</a></li>
              <li>المقر: الإسماعيلية، مصر — بنخدم كل المحافظات أونلاين</li>
              <li>مواعيد الرد: يومياً على واتساب</li>
              <li>الموقع الإلكتروني: <span className="font-bold text-ink dark:text-white" dir="ltr">www.pixoeg.store</span></li>
              <li>فيسبوك: <a href="https://www.facebook.com/pixo.egypt" target="_blank" rel="noopener noreferrer" className="font-bold text-primary hover:underline dark:text-accent" dir="ltr">facebook.com/pixo.egypt</a></li>
              <li>إنستجرام: <a href="https://www.instagram.com/pixo_egy" target="_blank" rel="noopener noreferrer" className="font-bold text-primary hover:underline dark:text-accent" dir="ltr">@pixo_egy</a></li>
              <li>الدفع: إنستاباي أو فودافون كاش</li>
              <li>العملة: الجنيه المصري (ج.م)</li>
              <li>كل منتجاتنا رقمية — بدون شحن</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
