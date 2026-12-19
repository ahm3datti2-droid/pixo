import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";
import { pageSeo } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageSeo("/about", {
  title: "من نحن: شركة برمجة وتصميم مواقع في مصر",
  description:
    "Pixo شركة مصرية لتصميم وبرمجة المواقع والمتاجر الإلكترونية وأنظمة إدارة الأعمال لأصحاب النشاطات، بأسعار ثابتة وواضحة وتسليم في معاد محدد ودعم مباشر على واتساب.",
  keywords: ["شركة برمجة مواقع في مصر", "شركة تصميم مواقع في مصر"],
});

export default async function AboutPage() {
  const settings = await getSettings();
  const wa = whatsappLink(settings.whatsapp_number, "أهلاً Pixo، عايز أستفسر عن خدماتكم");

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-14">
      <h1 className="font-heading text-3xl font-extrabold text-ink dark:text-white">من نحن</h1>
      <div className="mt-6 space-y-5 rounded-[28px] border border-line bg-white p-6 text-lg leading-relaxed text-slate-600 shadow-sm sm:p-8 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
        <p>
          <strong className="text-primary dark:text-accent">Pixo</strong> متجر مصري للحلول الديجيتال الجاهزة.
          إحنا بنبني منتجات رقمية وخدمات ثابتة السعر تساعد أصحاب البيزنس — من المحلات الصغيرة للعيادات
          والكافيهات والبراندات — إنهم يشتغلوا أونلاين بشكل احترافي من غير تعقيد ومن غير تكاليف مبالغ فيها.
        </p>
        <p>
          فكرتنا بسيطة: بدل ما تدفع آلاف الجنيهات في تطوير مخصص بياخد شهور، تختار حل جاهز ومجرّب،
          تدفع سعره الواضح، وتستلمه في معاد محدد. متجر إلكتروني بطلب على واتساب، منيو ديجيتال بكود QR،
          نظام حجز، لوجو وهوية بصرية، أو باقة تسويق شهرية — كل حاجة ليها سعر ثابت ومدة تسليم مكتوبة قبل ما تطلب.
        </p>
        <p>
          إحنا مؤمنين إن البيزنس المصري يستاهل أدوات ديجيتال قوية وبأسعار في متناوله، وإن الدفع لازم يكون
          سهل: إنستاباي أو فودافون كاش، من غير بوابات دفع معقدة. وهدفنا إن كل عميل يخلص طلبه وهو عارف
          بالظبط هيستلم إيه وإمتى وبكام.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {[
          { t: "أسعار ثابتة", d: "السعر اللي شايفه هو اللي بتدفعه — من غير مصاريف مخفية ولا مفاجآت." },
          { t: "تسليم في معاده", d: "كل منتج ليه مدة تسليم واضحة، وبنتابع معاك على واتساب لحد التسليم." },
          { t: "دعم بعد التسليم", d: "بعد ما تستلم شغلك بنفضل معاك لو محتاج تعديل أو مساعدة." },
        ].map((c) => (
          <div key={c.t} className="rounded-[28px] border border-line bg-white p-6 shadow-[0_2px_24px_-8px_rgba(20,20,25,0.08)] dark:border-white/10 dark:bg-white/5">
            <h2 className="font-heading font-extrabold text-ink dark:text-white">{c.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-secondary dark:text-slate-400">{c.d}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-[32px] bg-gradient-to-l from-primary to-primary-dark p-8 text-center text-white">
        <h2 className="font-heading text-2xl font-extrabold">عندك سؤال أو فكرة مشروع؟</h2>
        <p className="mt-2 text-white/85">كلمنا واتساب وهنرد عليك في أقرب وقت.</p>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block rounded-full bg-accent px-7 py-3.5 font-bold text-night transition hover:brightness-95">
          كلمنا واتساب
        </a>
        <Link href="/products" className="mt-3 block font-bold text-white underline sm:inline-block sm:mr-4 sm:mt-0">
          أو تصفح المنتجات
        </Link>
      </div>
    </div>
  );
}
