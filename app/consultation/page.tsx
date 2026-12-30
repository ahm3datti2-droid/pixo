import type { Metadata } from "next";
import ConsultationForm from "@/components/ConsultationForm";
import WhatsAppButton from "@/components/WhatsAppButton";
import { fetchCategories } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";
import { pageSeo } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageSeo("/consultation", {
  title: "استشارة مجانية لتصميم موقع أو متجر إلكتروني",
  description:
    "اطلب استشارة مجانية من فريق Pixo: سيب رقمك وهنكلمك في الوقت المناسب، نسمع نشاطك ونرشح لك الحل الأنسب لموقعك أو متجرك الإلكتروني من غير أي التزام.",
});

export default async function ConsultationPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; cycle?: string }>;
}) {
  const { service: requestedService, cycle } = await searchParams;
  const [categories, settings] = await Promise.all([fetchCategories(), getSettings()]);

  const categoryNames = Array.from(new Set(categories.map((c) => c.name).filter(Boolean)));
  const serviceOptions = Array.from(
    new Set([...(requestedService ? [requestedService] : []), ...categoryNames, "مش متأكد، عايز ترشيح"])
  );

  const whatsappHref = whatsappLink(
    settings.whatsapp_number,
    "أهلاً Pixo، عايز استشارة مجانية عن الحل المناسب لبيزنسي"
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-block rounded-full bg-primary-light px-4 py-1.5 text-sm font-bold text-primary-dark dark:bg-primary/20 dark:text-accent">
          استشارة مجانية وبدون التزام
        </span>
        <h1 className="mt-4 font-heading text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
          احصل على استشارة مجانية
        </h1>
        <p className="mt-3 leading-relaxed text-secondary dark:text-slate-400">
          مش متأكد إيه الحل المناسب لبيزنسك؟ سيب بياناتك وهنكلمك في الوقت اللي يناسبك،
          نسمعك ونرشح لك الخدمة الأنسب بميزانية واضحة ومن غير أي ضغط للشراء.
        </p>
      </div>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ConsultationForm
            serviceOptions={serviceOptions}
            whatsappHref={whatsappHref}
            initialService={requestedService ?? ""}
            initialMessage={
              requestedService
                ? `طلب ${requestedService}${cycle === "annual" ? " — اشتراك سنوي" : cycle === "monthly" ? " — اشتراك شهري" : ""}`
                : ""
            }
          />
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-3xl bg-gradient-to-br from-primary to-primary-dark p-6 text-white shadow-lg shadow-primary/25">
            <h2 className="font-heading text-lg font-extrabold">مستعجل؟ كلمنا واتساب</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/85">
              لو تفضّل تبدأ على طول، ابعت لنا على واتساب على رقم{" "}
              <span className="font-bold" dir="ltr">{settings.whatsapp_number}</span>{" "}
              وهنرد عليك في أقرب وقت.
            </p>
            <WhatsAppButton
              href={whatsappHref}
              source="consultation-page"
              className="mt-4 inline-block rounded-full bg-[#25D366] px-6 py-3 font-bold text-white transition hover:brightness-95"
            >
              افتح واتساب
            </WhatsAppButton>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5">
            <h2 className="font-heading font-extrabold text-ink dark:text-white">إيه اللي هيحصل بعد ما تبعت؟</h2>
            <ol className="mt-3 space-y-3 text-sm leading-relaxed text-secondary dark:text-slate-400">
              <li>
                <span className="font-bold text-ink dark:text-white">1. هنكلمك</span> في الوقت
                المناسب اللي اخترته على الرقم اللي سيبته.
              </li>
              <li>
                <span className="font-bold text-ink dark:text-white">2. هنسمع احتياجك</span> ونفهم
                طبيعة نشاطك وهدفك.
              </li>
              <li>
                <span className="font-bold text-ink dark:text-white">3. هنرشح لك الحل الأنسب</span>{" "}
                بسعر واضح، وانت تقرر براحتك من غير أي التزام.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
