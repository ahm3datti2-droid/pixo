"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import WhatsAppButton from "./WhatsAppButton";
import { whatsappLink } from "@/lib/utils";

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-5 w-5",
  "aria-hidden": true,
} as const;

type Service = {
  href: string;
  name: string;
  description: string;
  icon: React.ReactNode;
};

const SERVICES: Service[] = [
  {
    href: "/ai-workforce",
    name: "PIXO AI Workforce",
    description: "فريق موظفين ذكاء اصطناعي لبيزنسك",
    icon: (
      <svg {...iconProps}>
        <path d="M12 8V4H8" />
        <rect width="16" height="12" x="4" y="8" rx="2" />
        <path d="M2 14h2" />
        <path d="M20 14h2" />
        <path d="M15 13v2" />
        <path d="M9 13v2" />
      </svg>
    ),
  },
  {
    href: `/products/${encodeURIComponent("متجر-إلكتروني-بطلب-على-واتساب")}`,
    name: "متجر إلكتروني",
    description: "متجر كامل بطلبات واتساب ودفع محلي",
    icon: (
      <svg {...iconProps}>
        <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
        <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
        <path d="M2 7h20" />
        <path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7" />
      </svg>
    ),
  },
  {
    href: "/products",
    name: "تطوير مواقع إلكترونية",
    description: "موقع سريع يعرض خدماتك ويجيب عملاء",
    icon: (
      <svg {...iconProps}>
        <rect width="18" height="14" x="3" y="4" rx="2" />
        <path d="M3 9h18" />
        <path d="m9 21 3-3 3 3" />
      </svg>
    ),
  },
  {
    href: `/products/${encodeURIComponent("منيو-ديجيتال-qr-للمطاعم-والكافيهات")}`,
    name: "منيو ديجيتال QR",
    description: "منيو تفاعلي للمطاعم والكافيهات",
    icon: (
      <svg {...iconProps}>
        <rect width="5" height="5" x="3" y="3" rx="1" />
        <rect width="5" height="5" x="16" y="3" rx="1" />
        <rect width="5" height="5" x="3" y="16" rx="1" />
        <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
        <path d="M21 21v.01" />
        <path d="M12 7v3a2 2 0 0 1-2 2H7" />
        <path d="M3 12h.01" />
        <path d="M12 3h.01" />
        <path d="M12 16v.01" />
        <path d="M16 12h1" />
        <path d="M21 12v.01" />
        <path d="M12 21v-1" />
      </svg>
    ),
  },
  {
    href: `/products/${encodeURIComponent("نظام-حجز-للعيادات-والصالونات")}`,
    name: "نظام حجز",
    description: "حجوزات العيادات والصالونات بسهولة",
    icon: (
      <svg {...iconProps}>
        <path d="M8 2v4" />
        <path d="M16 2v4" />
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M3 10h18" />
        <path d="m9 16 2 2 4-4" />
      </svg>
    ),
  },
  {
    href: `/products/${encodeURIComponent("لوجو-وهوية-بصرية")}`,
    name: "لوجو وهوية بصرية",
    description: "هوية كاملة تعكس قوة براندك",
    icon: (
      <svg {...iconProps}>
        <path d="M12 22a10 10 0 1 1 10-10c0 2.2-1.8 4-4 4h-2a2 2 0 0 0-1.4 3.4c.3.3.4.7.4 1.1 0 1.4-1.1 2.5-2.5 2.5Z" />
        <circle cx="7.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
        <circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none" />
        <circle cx="16.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    href: `/products/${encodeURIComponent("باقة-تسويق-basic")}`,
    name: "باقات تسويق",
    description: "تسويق شهري يجيب عملاء حقيقيين",
    icon: (
      <svg {...iconProps}>
        <path d="m3 11 18-5v12L3 14v-3z" />
        <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
      </svg>
    ),
  },
];

const SECONDARY_LINKS = [
  { href: "/products", label: "كل المنتجات" },
  { href: "/blog", label: "المدونة" },
  { href: "/track", label: "تتبع طلبك" },
  { href: "/contact", label: "تواصل معنا" },
];

const MAIN_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/works", label: "أعمالنا" },
  { href: "/products", label: "المنتجات" },
  { href: "/about", label: "من نحن" },
];

function isActive(pathname: string, href: string) {
  if (href === "/" || href === "/products") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navLinkClass(active: boolean) {
  return `rounded-full px-3 py-1.5 text-sm font-bold transition-colors duration-200 ${
    active
      ? "bg-primary text-white shadow-md shadow-primary/30 dark:bg-primary dark:text-white"
      : "text-secondary hover:bg-primary-light/60 hover:text-ink dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
  }`;
}

export default function Header({ whatsappNumber }: { whatsappNumber: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname() ?? "/";
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close every menu on route change.
  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  // Close on Escape and on outside click.
  useEffect(() => {
    if (!servicesOpen && !mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [servicesOpen, mobileOpen]);

  const servicesActive =
    pathname.startsWith("/products/") || isActive(pathname, "/ai-workforce");
  const ctaHref = whatsappLink(whatsappNumber, "عايز أبدأ مشروعي مع Pixo");

  return (
    <header ref={headerRef} className="sticky top-2 z-50 mt-2 px-3 sm:top-3 sm:mt-3 sm:px-6">
      <div className="relative mx-auto max-w-6xl" onMouseLeave={() => setServicesOpen(false)}>
        <div
          className={`glass-nav flex items-center justify-between gap-2 rounded-full px-2.5 transition-shadow duration-200 sm:px-4 ${
            scrolled
              ? "py-1 shadow-[0_14px_32px_-18px_rgba(42,22,96,0.45)] sm:py-1.5"
              : "py-1.5 shadow-[0_10px_24px_-16px_rgba(42,22,96,0.35)] sm:py-2"
          }`}
        >
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Pixo — الرئيسية">
            <Logo className="h-9 w-9 sm:h-10 sm:w-10" />
            <span className="text-gradient font-latin text-lg font-extrabold tracking-tight sm:text-xl">
              Pixo
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="التنقل الرئيسي">
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={navLinkClass(pathname === "/")}
            >
              الرئيسية
            </Link>
            <button
              type="button"
              onMouseEnter={() => setServicesOpen(true)}
              onClick={() => setServicesOpen((value) => !value)}
              aria-expanded={servicesOpen}
              aria-haspopup="true"
              className={`flex items-center gap-1 ${navLinkClass(servicesActive || servicesOpen)}`}
            >
              خدماتنا
              <svg
                {...iconProps}
                className={`h-4 w-4 transition-transform duration-200 ${servicesOpen ? "rotate-180" : ""}`}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {MAIN_LINKS.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className={navLinkClass(isActive(pathname, link.href))}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <ThemeToggle />
            <WhatsAppButton
              href={ctaHref}
              source="header-cta"
              className="hidden items-center gap-1.5 rounded-full bg-gradient-to-l from-primary to-royal px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-primary/30 transition-all duration-200 hover:shadow-primary/45 sm:inline-flex sm:px-5 sm:py-2.5"
            >
              ابدأ مشروعك
              <svg {...iconProps} className="h-4 w-4">
                <path d="M17 7H7v10" />
                <path d="M17 17 7 7" />
              </svg>
            </WhatsAppButton>
            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors duration-200 hover:border-primary hover:text-primary dark:border-white/15 dark:text-slate-200 dark:hover:border-violet-300 dark:hover:text-violet-300 lg:hidden"
            >
              <svg {...iconProps}>
                {mobileOpen ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Services dropdown — pt-2 wrapper bridges the hover gap under the bar */}
        {servicesOpen ? (
          <div className="absolute inset-x-0 top-full z-50 hidden pt-2 lg:block">
            <div className="glass-nav animate-fade-up mx-auto max-w-2xl overflow-hidden rounded-[28px]">
              <nav className="grid grid-cols-2 gap-1 p-3" aria-label="خدماتنا">
                {SERVICES.map((service) => (
                  <Link
                    key={service.href + service.name}
                    href={service.href}
                    onClick={() => setServicesOpen(false)}
                    className="group flex items-start gap-3 rounded-2xl p-2.5 transition-colors duration-200 hover:bg-primary-light/70 dark:hover:bg-white/5"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center glass-icon rounded-2xl text-primary dark:text-violet-200">
                      {service.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-ink dark:text-white">
                        {service.name}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-relaxed text-secondary dark:text-slate-400">
                        {service.description}
                      </span>
                    </span>
                  </Link>
                ))}
              </nav>
              <Link
                href="/ai-workforce"
                onClick={() => setServicesOpen(false)}
                className="group mx-3 mb-3 flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-l from-royal to-abyss p-3 pe-5 text-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/pixo-dashboard-wide.jpg"
                  alt="لوحة تحكم PIXO AI Workforce"
                  width={112}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-28 shrink-0 rounded-2xl object-cover ring-1 ring-white/25"
                />
                <span className="min-w-0">
                  <span dir="ltr" className="block text-start font-latin text-sm font-extrabold tracking-wide text-accent">
                    PIXO AI Workforce
                  </span>
                  <span className="mt-0.5 block text-sm font-bold">فريقك الجديد مش بشر</span>
                  <span className="block text-[13px] text-violet-200/85">
                    خمسة موظفين ذكاء اصطناعي والدفع بعد التفعيل
                  </span>
                </span>
              </Link>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-line bg-mist/70 px-5 py-3 dark:border-white/10 dark:bg-white/5">
                {SECONDARY_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setServicesOpen(false)}
                    className="text-sm font-semibold text-secondary transition-colors duration-200 hover:text-primary dark:text-slate-300 dark:hover:text-violet-300"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Mobile panel */}
      {mobileOpen ? (
        <div className="glass-nav animate-fade-up mx-auto mt-2 max-h-[calc(100dvh-5rem)] max-w-6xl overflow-x-hidden overflow-y-auto rounded-[24px] p-2.5 lg:hidden">
          <nav className="flex flex-col" aria-label="قائمة الموبايل">
            {MAIN_LINKS.slice(0, 1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={`rounded-2xl px-3 py-2 text-[15px] font-bold transition-colors duration-200 ${
                  isActive(pathname, item.href)
                    ? "bg-primary text-white shadow-md shadow-primary/30 dark:bg-primary dark:text-white"
                    : "text-ink hover:bg-primary-light/60 dark:text-slate-100 dark:hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            ))}

            <p className="mt-2.5 px-3 text-xs font-bold tracking-wide text-secondary dark:text-slate-400">
              خدماتنا
            </p>
            <div className="mt-1 flex flex-col">
              {SERVICES.map((service) => (
                <Link
                  key={service.href + service.name}
                  href={service.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-2xl px-2.5 py-1.5 transition-colors duration-200 hover:bg-primary-light/60 dark:hover:bg-white/10"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center glass-icon rounded-lg text-primary dark:text-violet-200">
                    {service.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-ink dark:text-white">
                      {service.name}
                    </span>
                    <span className="block truncate text-xs text-secondary dark:text-slate-400">
                      {service.description}
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            {MAIN_LINKS.slice(1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={`rounded-2xl px-3 py-2 text-[15px] font-bold transition-colors duration-200 ${
                  isActive(pathname, item.href)
                    ? "bg-primary text-white shadow-md shadow-primary/30 dark:bg-primary dark:text-white"
                    : "text-ink hover:bg-primary-light/60 dark:text-slate-100 dark:hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-2.5 grid grid-cols-2 gap-1 border-t border-line pt-2.5 dark:border-white/10">
              {SECONDARY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-2xl px-3 py-2 text-sm font-semibold text-secondary transition-colors duration-200 hover:bg-primary-light/60 hover:text-ink dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <WhatsAppButton
              href={ctaHref}
              source="header-cta"
              className="mt-3 flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary to-royal px-5 py-3 text-[15px] font-extrabold text-white shadow-md shadow-primary/30"
            >
              ابدأ مشروعك
              <svg {...iconProps} className="h-4 w-4">
                <path d="M17 7H7v10" />
                <path d="M17 17 7 7" />
              </svg>
            </WhatsAppButton>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
