"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { SnowToggle } from "./Snowfall";
import WhatsAppButton from "./WhatsAppButton";
import { GlassIcon, Icon, SERVICE_ITEMS } from "./Icons";
import { whatsappLink } from "@/lib/utils";
import { christmasIsActive } from "@/lib/christmas";

/**
 * الهيدر الرئيسي: شريط زجاجي ثابت، قائمة خدمات كبيرة على سطح المكتب،
 * وقائمة موبايل نظيفة فيها زر بدء المشروع وزر تواصل واتساب.
 * زر «ابدأ مشروعك» بيروح لصفحة الاستشارة، والواتساب للتواصل المباشر.
 */

const MAIN_LINKS = [
  { href: "/works", label: "أعمالنا" },
  { href: "/#pricing", label: "الباقات والأسعار" },
  ...(christmasIsActive()
    ? [{ href: "/christmas", label: "عروض الكريسماس", gift: true }]
    : []),
  { href: "/ai-workforce", label: "الذكاء الاصطناعي" },
  { href: "/about", label: "من نحن" },
];

const SHIELD_ITEM = {
  key: "pixo-shield",
  name: "الحراسة الرقمية",
  description: "Pixo Shield لحماية حساباتك وخصوصيتك",
  icon: "shield" as const,
  href: "/#pixo-shield",
};

const SECONDARY_LINKS = [
  { href: "/products", label: "كل المنتجات" },
  { href: "/blog", label: "المدونة" },
  { href: "/track", label: "تتبع طلبك" },
  { href: "/contact", label: "تواصل معنا" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navLinkClass(active: boolean) {
  return `rounded-full px-3 py-1.5 text-sm font-bold transition-colors duration-200 ${
    active
      ? "bg-primary text-white shadow-md shadow-primary/30"
      : "text-secondary hover:bg-primary-light/70 hover:text-ink dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
  }`;
}

function mobileLinkClass(active: boolean) {
  return `rounded-2xl px-3 py-2.5 text-[15px] font-bold transition-colors duration-200 ${
    active
      ? "bg-primary text-white shadow-md shadow-primary/30"
      : "text-ink hover:bg-primary-light/70 dark:text-slate-100 dark:hover:bg-white/10"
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

  // إغلاق القوائم عند تغيير الصفحة، من غير effect
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
    setServicesOpen(false);
  }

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
  const whatsappHref = whatsappLink(whatsappNumber, "عايز أستفسر عن خدمات Pixo");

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
              <Icon
                name="chevron-down"
                className={`h-4 w-4 transition-transform duration-200 ${servicesOpen ? "rotate-180" : ""}`}
              />
            </button>
            {MAIN_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className={navLinkClass(isActive(pathname, link.href))}
              >
                <span className="inline-flex items-center gap-1">
                  {"gift" in link && link.gift ? <Icon name="gift" className="h-4 w-4" /> : null}
                  {link.label}
                </span>
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <SnowToggle />
            <ThemeToggle />
            <Link
              href="/consultation"
              className="hidden items-center gap-1.5 rounded-full bg-gradient-to-l from-primary to-royal px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-primary/30 transition-all duration-200 hover:shadow-primary/45 sm:inline-flex sm:px-5 sm:py-2.5"
            >
              ابدأ مشروعك
              <Icon name="arrow-up-left" className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors duration-200 hover:border-primary hover:text-primary dark:border-white/15 dark:text-slate-100 dark:hover:border-violet-300 dark:hover:text-violet-300 lg:hidden"
            >
              <Icon name={mobileOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>

        {servicesOpen ? (
          <div className="absolute inset-x-0 top-full z-50 hidden pt-2 lg:block">
            <div className="glass-nav animate-fade-up mx-auto max-w-3xl overflow-hidden rounded-[28px]">
              <nav className="grid grid-cols-2 gap-1 p-3" aria-label="خدماتنا">
                {[...SERVICE_ITEMS, SHIELD_ITEM].map((service) => (
                  <Link
                    key={service.key}
                    href={service.href}
                    onClick={() => setServicesOpen(false)}
                    className="flex items-start gap-3 rounded-2xl p-2.5 transition-colors duration-200 hover:bg-primary-light/70 dark:hover:bg-white/5"
                  >
                    <GlassIcon name={service.icon} />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-ink dark:text-white">
                        {service.name}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-relaxed text-secondary dark:text-slate-300">
                        {service.description}
                      </span>
                    </span>
                  </Link>
                ))}
              </nav>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-line bg-mist/70 px-5 py-3 dark:border-white/10 dark:bg-white/5">
                {SECONDARY_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setServicesOpen(false)}
                    className="text-sm font-semibold text-secondary transition-colors duration-200 hover:text-primary dark:text-slate-200 dark:hover:text-violet-300"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {mobileOpen ? (
        <div className="glass-nav animate-fade-up mx-auto mt-2 max-h-[calc(100dvh-5rem)] max-w-6xl overflow-x-hidden overflow-y-auto rounded-[24px] p-2.5 lg:hidden">
          <nav className="flex flex-col" aria-label="قائمة الموبايل">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-current={pathname === "/" ? "page" : undefined}
              className={mobileLinkClass(pathname === "/")}
            >
              الرئيسية
            </Link>

            <p className="mt-2.5 px-3 text-xs font-bold tracking-wide text-secondary dark:text-slate-300">
              خدماتنا
            </p>
            <div className="mt-1 grid grid-cols-1 gap-0.5 min-[420px]:grid-cols-2">
              {[...SERVICE_ITEMS, SHIELD_ITEM].map((service) => (
                <Link
                  key={service.key}
                  href={service.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-2xl px-2.5 py-1.5 transition-colors duration-200 hover:bg-primary-light/70 dark:hover:bg-white/10"
                >
                  <GlassIcon
                    name={service.icon}
                    className="h-9 w-9 rounded-xl"
                    iconClassName="h-[18px] w-[18px]"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-snug text-ink dark:text-white">
                      {service.name}
                    </span>
                    <span className="block text-xs leading-snug text-secondary dark:text-slate-300">
                      {service.description}
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-2 flex flex-col border-t border-line pt-2 dark:border-white/10">
              {MAIN_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={mobileLinkClass(isActive(pathname, item.href))}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {"gift" in item && item.gift ? <Icon name="gift" className="h-4 w-4" /> : null}
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-1 border-t border-line pt-2.5 dark:border-white/10">
              {SECONDARY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-2xl px-3 py-2 text-sm font-semibold text-secondary transition-colors duration-200 hover:bg-primary-light/70 hover:text-ink dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <Link
              href="/consultation"
              onClick={() => setMobileOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary to-royal px-5 py-3 text-[15px] font-extrabold text-white shadow-md shadow-primary/30"
            >
              ابدأ مشروعك
              <Icon name="arrow-up-left" className="h-4 w-4" />
            </Link>
            <WhatsAppButton
              href={whatsappHref}
              source="header-mobile-whatsapp"
              className="mt-2 flex items-center justify-center gap-2 rounded-full border border-primary/30 bg-white/70 px-5 py-3 text-[15px] font-extrabold text-primary transition-colors duration-200 hover:bg-primary-light/70 dark:border-white/20 dark:bg-white/5 dark:text-violet-200 dark:hover:bg-white/10"
            >
              <Icon name="whatsapp" className="h-5 w-5" />
              تواصل واتساب
            </WhatsAppButton>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
