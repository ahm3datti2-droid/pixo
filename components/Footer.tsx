import Link from "next/link";
import Logo from "./Logo";
import type { SiteSettings } from "@/lib/types";
import { whatsappLink } from "@/lib/utils";

// Behance icon hidden 8 Dec 2026 (temporarily): Adobe deactivated the Behance
// account (ahmedattia126) for 'Spam' overnight, so the footer link is dead.
// Restore by setting BEHANCE_ENABLED back to true once the account/appeal is resolved.
const BEHANCE_ENABLED = false;

const SERVICES = [
  { href: "/store-offer", label: "تصميم متجر إلكتروني" },
  { href: "/website-design", label: "تصميم موقع لشركة" },
  { href: "/saudi", label: "تصميم متجر إلكتروني في السعودية" },
  { href: `/products/${encodeURIComponent("منيو-ديجيتال-qr-للمطاعم-والكافيهات")}`, label: "تصميم منيو إلكتروني للمطاعم" },
  { href: `/products/${encodeURIComponent("نظام-حجز-للعيادات-والصالونات")}`, label: "نظام حجز للعيادات والصالونات" },
  { href: `/products/${encodeURIComponent("لوجو-وهوية-بصرية")}`, label: "تصميم هوية بصرية" },
  { href: "/ai-workforce", label: "موظفو ذكاء اصطناعي" },
  { href: `/products/${encodeURIComponent("باقة-تسويق-basic")}`, label: "باقات تسويق" },
];

const IMPORTANT_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "كل المنتجات" },
  { href: "/works", label: "أعمالنا" },
  { href: "/bundle", label: "الباقات" },
  { href: "/blog", label: "المدونة" },
  { href: `/blog/${encodeURIComponent("تكلفة-إنشاء-متجر-إلكتروني-في-مصر")}`, label: "تكلفة إنشاء متجر إلكتروني" },
  { href: "/about", label: "من نحن" },
  { href: "/contact", label: "تواصل معنا" },
  { href: "/consultation", label: "استشارة مجانية" },
  { href: "/affiliate", label: "اكسب مع Pixo" },
  { href: "/my-subscription", label: "اشتراكي" },
];

const POLICY_LINKS = [
  { href: "/terms", label: "الشروط والأحكام" },
  { href: "/privacy", label: "سياسة الخصوصية" },
  { href: "/refund", label: "سياسة الاسترجاع" },
];

function ColumnHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-4 flex items-center gap-2 text-[15px] font-bold text-white">
      <span className="h-2 w-2 shrink-0 rounded-[3px] bg-accent" aria-hidden="true" />
      {children}
    </h3>
  );
}

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm text-slate-400 transition-colors duration-200 hover:text-accent"
      >
        {label}
      </Link>
    </li>
  );
}

const socialClass =
  "glass-icon-dark flex h-11 w-11 items-center justify-center rounded-2xl text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:text-white";

export default function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-abyss via-plum to-abyss text-slate-300">
      <div aria-hidden="true" className="pixel-field pointer-events-none absolute inset-x-0 top-0 h-80" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 end-[-6%] h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-24 start-[-6%] h-72 w-72 rounded-full bg-accent/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pt-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-2.5">
            <Logo className="h-12 w-12" dark />
            <span className="text-gradient-bright font-latin text-3xl font-black tracking-tight">Pixo</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">{settings.hero_title}</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
            متجر مصري للحلول الديجيتال الجاهزة والخدمات الثابتة السعر — من غير شحن ومن غير تعقيد.
          </p>
          <div className="mt-5 flex gap-2">
            <a href={whatsappLink(settings.whatsapp_number, "أهلاً Pixo، عايز أستفسر عن منتجاتكم")} target="_blank" rel="noopener noreferrer" aria-label="واتساب" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#25D366] shadow-lg shadow-[#25D366]/30 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-white" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
            </a>
            {settings.facebook_url ? (
              <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك" className={socialClass}>
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7V11H8.3v3h2.4v7h2.8z" /></svg>
              </a>
            ) : null}
            {settings.instagram_url ? (
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="إنستجرام" className={socialClass}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" /></svg>
              </a>
            ) : null}
            {settings.tiktok_url ? (
              <a href={settings.tiktok_url} target="_blank" rel="noopener noreferrer" aria-label="تيك توك" className={socialClass}>
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true"><path d="M16.6 3c.4 2.1 1.8 3.6 4 3.9v3.1c-1.5 0-2.9-.5-4-1.3v6.1c0 3.4-2.6 6.2-6 6.2S4.5 18.2 4.5 14.8s2.7-6.2 6-6.2c.3 0 .7 0 1 .1v3.2c-.3-.1-.7-.2-1-.2-1.7 0-3 1.4-3 3.1s1.3 3.1 3 3.1 3-1.4 3-3.1V3h3.1z" /></svg>
              </a>
            ) : null}
            {BEHANCE_ENABLED ? (
              <a href="https://www.behance.net/ahmedattia126" target="_blank" rel="noopener noreferrer" aria-label="Behance — شوف أعمالنا" title="Behance — شوف أعمالنا" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1769FF] text-sm font-black text-white transition-colors duration-200 hover:brightness-110">
                Bē
              </a>
            ) : null}
          </div>
          <a
            href={whatsappLink(settings.whatsapp_number, "أهلاً Pixo، عايز أستفسر عن منتجاتكم")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#25D366]/30 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
            كلمنا واتساب
          </a>
        </div>

        <div className="lg:col-span-2">
          <ColumnHeading>الخدمات</ColumnHeading>
          <ul className="space-y-2.5">
            {SERVICES.map((service) => (
              <FooterLink key={service.href} href={service.href} label={service.label} />
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <ColumnHeading>روابط مهمة</ColumnHeading>
          <ul className="space-y-2.5">
            {IMPORTANT_LINKS.map((link) => (
              <FooterLink key={link.href} href={link.href} label={link.label} />
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <ColumnHeading>السياسات</ColumnHeading>
          <ul className="space-y-2.5">
            {POLICY_LINKS.map((link) => (
              <FooterLink key={link.href} href={link.href} label={link.label} />
            ))}
          </ul>
          <div className="mt-6">
            <ColumnHeading>تتبع الطلبات</ColumnHeading>
            <Link
              href="/track"
              className="glass-card-dark inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-white transition-colors duration-200 hover:bg-primary"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5" />
                <path d="M12 22V12" />
              </svg>
              تتبع طلبك
            </Link>
          </div>
        </div>

        <div className="lg:col-span-2">
          <ColumnHeading>تواصل</ColumnHeading>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li>
              واتساب / موبايل:{" "}
              <a href={whatsappLink(settings.whatsapp_number)} target="_blank" rel="noopener noreferrer" className="font-bold text-white transition-colors duration-200 hover:text-accent" dir="ltr">
                {settings.whatsapp_number}
              </a>
            </li>
            <li>
              البريد:{" "}
              <a href="mailto:info@pixoeg.store" className="font-bold text-white transition-colors duration-200 hover:text-accent" dir="ltr">
                info@pixoeg.store
              </a>
            </li>
            <li>العملة: الجنيه المصري (ج.م)</li>
            <li>التسليم: رقمي بالكامل — بدون شحن</li>
          </ul>
          <div className="mt-6">
            <ColumnHeading>طرق الدفع</ColumnHeading>
            <div className="flex flex-wrap gap-2">
              <span className="glass-card-dark rounded-full px-4 py-2 font-latin text-xs font-extrabold text-slate-100" dir="ltr">
                InstaPay
              </span>
              <span className="glass-card-dark rounded-full px-4 py-2 font-latin text-xs font-extrabold text-slate-100" dir="ltr">
                Vodafone Cash
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-14 max-w-6xl border-t border-white/10 px-4 py-5 text-center text-xs text-slate-500 sm:px-6">
        © {new Date().getFullYear()} {settings.store_name} — جميع الحقوق محفوظة.
      </div>

      <div
        className="pointer-events-none relative -mb-[4vw] select-none overflow-hidden"
        aria-hidden="true"
      >
        <div className="text-gradient-bright translate-y-1/4 text-center font-latin text-[19vw] leading-none font-black tracking-tight opacity-25">
          PIXO
        </div>
      </div>
    </footer>
  );
}
