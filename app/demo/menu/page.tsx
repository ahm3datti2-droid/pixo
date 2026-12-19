import type { Metadata } from "next";
import Link from "next/link";
import { pageSeo } from "@/lib/seo";


export const metadata: Metadata = pageSeo("/demo/menu", {
  title: "منيو إلكتروني تجريبي للمطاعم والكافيهات",
  description:
    "شوف شكل المنيو الإلكتروني اللي Pixo بتصممه للمطاعم والكافيهات بكود QR: أقسام وأصناف وأسعار تتعدل من الموبايل من غير طباعة كل مرة.",
  keywords: ["تصميم منيو إلكتروني للمطاعم"],
});

/** منيو تجريبي — أصناف وأسعار للعرض بس، مش مطعم حقيقي */
const MENU = [
  {
    category: "مشويات",
    items: [
      { name: "كفتة مشوية (تجريبي)", desc: "كفتة بلدي على الفحم مع عيش وسلطة", price: 120 },
      { name: "فراخ مشوية (تجريبي)", desc: "نص فرخة متبلة ومشوية على الفحم", price: 150 },
      { name: "ريش ضاني (تجريبي)", desc: "ريش ضاني مشوية مع أرز وخضار", price: 220 },
    ],
  },
  {
    category: "بيتزا",
    items: [
      { name: "بيتزا مارجريتا (تجريبي)", desc: "صلصة طماطم وجبنة موزاريلا وريحان", price: 110 },
      { name: "بيتزا فراخ (تجريبي)", desc: "قطع فراخ وصوص باربكيو وجبنة", price: 140 },
      { name: "بيتزا خضار (تجريبي)", desc: "فلفل وطماطم وزيتون وجبنة موزاريلا", price: 100 },
    ],
  },
  {
    category: "مشروبات",
    items: [
      { name: "عصير مانجو فريش (تجريبي)", desc: "مانجو طبيعي من غير سكر مضاف", price: 45 },
      { name: "ميلك شيك شوكولاتة (تجريبي)", desc: "آيس كريم فانيليا وصوص شوكولاتة", price: 60 },
      { name: "شاي نعناع (تجريبي)", desc: "شاي بلدي مع نعناع فريش", price: 25 },
    ],
  },
];

export default function DemoMenuPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl bg-amber-50 p-4 text-center text-sm font-bold text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
        نموذج تجريبي — مش مطعم حقيقي، والأسعار دي للعرض بس
      </div>

      <div className="mt-6 text-center">
        <h1 className="text-3xl font-extrabold text-ink dark:text-white">مطعم الديمو</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">منيو ديجيتال — امسح الكود أو افتح اللينك من أي موبايل</p>
      </div>

      {MENU.map((section) => (
        <section key={section.category} className="mt-8">
          <h2 className="border-b-2 border-primary pb-2 text-xl font-extrabold text-ink dark:text-white">{section.category}</h2>
          <ul className="mt-4 space-y-4">
            {section.items.map((item) => (
              <li key={item.name} className="flex items-start justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
                <div>
                  <p className="font-bold text-ink dark:text-white">{item.name}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
                <span className="shrink-0 rounded-full bg-primary-light px-3 py-1.5 font-extrabold text-primary dark:bg-primary/20 dark:text-accent">
                  {item.price} ج.م
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <div className="mt-10 rounded-3xl bg-night p-6 text-center text-white">
        <h2 className="text-xl font-extrabold">عايز منيو زي ده لمطعمك؟</h2>
        <p className="mt-2 text-white/80">منيو ديجيتال QR بيتحدث في ثواني من غير طباعة تاني.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/products/منيو-ديجيتال-qr-للمطاعم-والكافيهات"
            className="rounded-full bg-accent px-7 py-3 font-bold text-night transition hover:brightness-95"
          >
            شوف منيو QR للمطاعم والكافيهات
          </Link>
          <Link
            href="/demo?model=menu"
            className="rounded-full border border-white/30 px-7 py-3 font-bold text-white transition hover:border-accent hover:text-accent"
          >
            جرّب طلب منيو تجريبي
          </Link>
          <Link
            href="/demo"
            className="rounded-full border border-white/30 px-7 py-3 font-bold text-white transition hover:border-accent hover:text-accent"
          >
            كل النماذج التجريبية
          </Link>
        </div>
      </div>
    </div>
  );
}
