"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { whatsappLink } from "@/lib/utils";

const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "المنتجات" },
  { href: "/bundle", label: "كوّن باقتك" },
  { href: "/works", label: "أعمالنا" },
  { href: "/blog", label: "المدونة" },
  { href: "/about", label: "من نحن" },
  { href: "/track", label: "تتبع طلبك" },
  { href: "/contact", label: "تواصل معنا" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header({
  whatsappNumber,
  announcementText,
}: {
  whatsappNumber: string;
  announcementText: string;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      {announcementText ? (
        <div className="bg-night px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm">
          {announcementText}
        </div>
      ) : null}
      <div
        className={`border-b border-slate-200/70 bg-white/85 backdrop-blur-xl transition-shadow duration-300 dark:border-white/10 dark:bg-night/85 ${
          scrolled ? "shadow-[0_8px_32px_-16px_rgba(26,26,46,0.25)]" : ""
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center" aria-label="Pixo — الرئيسية">
            <Logo className="h-9 w-9" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-3 py-2 text-[15px] font-semibold transition-colors duration-300 ${
                    active
                      ? "text-primary dark:text-violet-300"
                      : "text-slate-600 hover:text-primary dark:text-slate-300 dark:hover:text-violet-300"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href={whatsappLink(whatsappNumber, "أهلاً Pixo، عايز أستفسر عن منتجاتكم")}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-green-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-95 sm:flex"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.1-.7l.4-.5c.1-.2.1-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.5 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
              </svg>
              واتساب
            </a>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={open}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition-colors duration-300 hover:border-primary hover:text-primary dark:border-white/15 dark:text-slate-200 dark:hover:border-violet-300 dark:hover:text-violet-300 lg:hidden"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <nav className="border-t border-slate-200/70 px-4 py-3 dark:border-white/10 lg:hidden" aria-label="قائمة الموبايل">
            <div className="mx-auto flex max-w-6xl flex-col">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-xl px-3 py-3 text-[15px] font-semibold transition-colors duration-300 ${
                      active
                        ? "bg-primary-light text-primary dark:bg-primary/20 dark:text-violet-300"
                        : "text-slate-700 hover:bg-primary-light hover:text-primary dark:text-slate-200 dark:hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <a
                href={whatsappLink(whatsappNumber, "أهلاً Pixo، عايز أستفسر عن منتجاتكم")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 rounded-full bg-[#25D366] px-3 py-3 text-center text-[15px] font-bold text-white"
              >
                كلمنا واتساب
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
