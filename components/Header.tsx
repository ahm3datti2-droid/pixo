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
];

const SECONDARY_LINKS = [
  { href: "/products", label: "كل المنتجات" },
  { href: "/blog", label: "المدونة" },
  { href: "/track", label: "تتبع طلبك" },
  { href: "/contact", label: "تواصل معنا" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navLinkClass(active: boolean) {
  return `rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors duration-300 ${
    active
      ? "bg-primary-light text-primary dark:bg-primary/20 dark:text-violet-200"
      : "text-secondary hover:bg-primary-light/60 hover:text-ink dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
  }`;
}

export default function Header({
  whatsappNumber,
  announcementText,
}: {
  whatsappNumber: string;
  announcementText: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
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
    setMegaOpen(false);
  }, [pathname]);

  // Close on Escape and on outside click.
  useEffect(() => {
    if (!megaOpen && !mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [megaOpen, mobileOpen]);

  const solutionsActive = isActive(pathname, "/products") || isActive(pathname, "/ai-workforce");
  const ctaHref = whatsappLink(whatsappNumber, "عايز أبدأ مشروعي مع Pixo");

  return (
    <>
      {announcementText ? (
        <div className="bg-gradient-to-l from-primary to-deep px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm">
          {announcementText}
        </div>
      ) : null}

      <header ref={headerRef} className="sticky top-3 z-50 mt-3 px-3 sm:px-6">
        <div className="relative mx-auto max-w-6xl" onMouseLeave={() => setMegaOpen(false)}>
          <div
            className={`flex items-center justify-between gap-2 rounded-full border border-line/70 bg-white/75 px-3 backdrop-blur-xl transition-all duration-300 sm:rounded-[28px] sm:px-5 dark:border-white/10 dark:bg-night/75 ${
              scrolled
                ? "py-2 shadow-[0_18px_48px_-12px_rgba(20,20,25,0.28)]"
                : "py-3 shadow-[0_12px_40px_-12px_rgba(20,20,25,0.18)] sm:py-3.5"
            }`}
          >
            <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Pixo — الرئيسية">
              <Logo className="h-10 w-10" />
              <span className="font-latin text-xl font-extrabold tracking-tight text-ink dark:text-white">
                Pixo
              </span>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                className={navLinkClass(pathname === "/")}
              >
                الرئيسية
              </Link>
              <button
                type="button"
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((value) => !value)}
                aria-expanded={megaOpen}
                aria-haspopup="true"
                className={`flex items-center gap-1.5 ${navLinkClass(solutionsActive || megaOpen)}`}
              >
                حلولنا
                <svg
                  {...iconProps}
                  className={`h-4 w-4 transition-transform duration-300 ${megaOpen ? "rotate-180" : ""}`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <Link
                href="/works"
                aria-current={isActive(pathname, "/works") ? "page" : undefined}
                className={navLinkClass(isActive(pathname, "/works"))}
              >
                أعمالنا
              </Link>
              <Link
                href="/bundle"
                aria-current={isActive(pathname, "/bundle") ? "page" : undefined}
                className={navLinkClass(isActive(pathname, "/bundle"))}
              >
                الباقات
              </Link>
              <Link
                href="/about"
                aria-current={isActive(pathname, "/about") ? "page" : undefined}
                className={navLinkClass(isActive(pathname, "/about"))}
              >
                من نحن
              </Link>
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle />
              <WhatsAppButton
                href={ctaHref}
                source="header-cta"
                className="hidden items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-dark sm:inline-flex"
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
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition-colors duration-300 hover:border-primary hover:text-primary dark:border-white/15 dark:text-slate-200 dark:hover:border-violet-300 dark:hover:text-violet-300 lg:hidden"
              >
                <svg {...iconProps}>
                  {mobileOpen ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
                </svg>
              </button>
            </div>
          </div>

          {/* Mega menu — pt-3 wrapper bridges the hover gap under the pill */}
          {megaOpen ? (
            <div className="absolute inset-x-0 top-full z-50 hidden pt-3 lg:block">
              <div className="animate-fade-up overflow-hidden rounded-[28px] border border-line/70 bg-white/90 shadow-[0_24px_64px_-16px_rgba(20,20,25,0.28)] backdrop-blur-xl dark:border-white/10 dark:bg-night/90">
                <nav className="grid grid-cols-3 gap-1.5 p-4" aria-label="حلولنا">
                  {SERVICES.map((service) => (
                    <Link
                      key={service.href}
                      href={service.href}
                      onClick={() => setMegaOpen(false)}
                      className="group flex items-start gap-3 rounded-2xl p-3 transition-colors duration-300 hover:bg-primary-light/70 dark:hover:bg-white/5"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary transition-transform duration-300 group-hover:scale-105 dark:bg-primary/20 dark:text-violet-300">
                        {service.icon}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15px] font-bold text-ink dark:text-white">
                          {service.name}
                        </span>
                        <span className="mt-0.5 block text-[13px] leading-relaxed text-secondary dark:text-slate-400">
                          {service.description}
                        </span>
                      </span>
                    </Link>
                  ))}
                </nav>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line bg-mist/70 px-7 py-3.5 dark:border-white/10 dark:bg-white/5">
                  {SECONDARY_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMegaOpen(false)}
                      className="text-sm font-semibold text-secondary transition-colors duration-300 hover:text-primary dark:text-slate-300 dark:hover:text-violet-300"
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
          <div className="animate-fade-up mx-auto mt-3 max-h-[calc(100dvh-7rem)] max-w-6xl overflow-y-auto rounded-[28px] border border-line/70 bg-white/90 p-4 shadow-[0_24px_64px_-16px_rgba(20,20,25,0.28)] backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-night/90">
            <nav className="flex flex-col" aria-label="قائمة الموبايل">
              {[
                { href: "/", label: "الرئيسية" },
                { href: "/works", label: "أعمالنا" },
                { href: "/bundle", label: "الباقات" },
                { href: "/about", label: "من نحن" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={`rounded-2xl px-3 py-2.5 text-[15px] font-bold transition-colors duration-300 ${
                    isActive(pathname, item.href)
                      ? "bg-primary-light text-primary dark:bg-primary/20 dark:text-violet-200"
                      : "text-ink hover:bg-primary-light/60 dark:text-slate-100 dark:hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <p className="mt-4 px-3 text-xs font-bold tracking-wide text-secondary dark:text-slate-400">
                حلولنا
              </p>
              <div className="mt-1.5 flex flex-col">
                {SERVICES.map((service) => (
                  <Link
                    key={service.href}
                    href={service.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-300 hover:bg-primary-light/60 dark:hover:bg-white/10"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary dark:bg-primary/20 dark:text-violet-300">
                      {service.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-bold text-ink dark:text-white">
                        {service.name}
                      </span>
                      <span className="block text-[13px] text-secondary dark:text-slate-400">
                        {service.description}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-1.5 border-t border-line pt-4 dark:border-white/10">
                {SECONDARY_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-2xl px-3 py-2.5 text-sm font-semibold text-secondary transition-colors duration-300 hover:bg-primary-light/60 hover:text-ink dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <WhatsAppButton
                href={ctaHref}
                source="header-cta"
                className="mt-4 flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-primary/25 transition-colors duration-300 hover:bg-primary-dark"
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
    </>
  );
}
