"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { whatsappLink } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  external?: boolean;
  icon: React.ReactNode;
};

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

const ITEMS: NavItem[] = [
  {
    href: "/",
    label: "الرئيسية",
    icon: (
      <svg {...iconProps}>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9.5 21v-6h5v6" />
      </svg>
    ),
  },
  {
    href: "/products",
    label: "خدماتنا",
    icon: (
      <svg {...iconProps}>
        <path d="M4 4h7v7H4z" />
        <path d="M13 4h7v7h-7z" />
        <path d="M4 13h7v7H4z" />
        <path d="M13 13h7v7h-7z" />
      </svg>
    ),
  },
  {
    href: "/christmas",
    label: "العروض",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="8" width="18" height="4" rx="1" />
        <path d="M5 12v9h14v-9" />
        <path d="M12 8v13" />
        <path d="M12 8a3 3 0 1 1 3-3c0 2-3 3-3 3z" />
        <path d="M12 8a3 3 0 1 0-3-3c0 2 3 3 3 3z" />
      </svg>
    ),
  },
  {
    href: "/works",
    label: "أعمالنا",
    icon: (
      <svg {...iconProps}>
        <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path d="M9 6V5a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3v1" />
        <path d="M3 13h18" />
      </svg>
    ),
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function MobileBottomNav({ whatsappNumber }: { whatsappNumber: string }) {
  const pathname = usePathname() ?? "/";

  return (
    <nav
      aria-label="التنقل السريع"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 md:hidden"
    >
      <div className="glass-nav mx-auto flex max-w-md items-stretch overflow-hidden rounded-full px-1 py-1">
        {ITEMS.map((item) => {
          const active = !item.external && isActive(pathname, item.href);
          const classes = `flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] font-bold leading-none transition-all duration-200 ${
            active ? "text-white" : "text-secondary dark:text-slate-300"
          }`;
          const inner = (
            <>
              <span
                className={`rounded-full px-3.5 py-1 transition-all duration-200 ${
                  active ? "bg-gradient-to-l from-primary to-royal shadow-md shadow-primary/40" : ""
                }`}
              >
                {item.icon}
              </span>
              <span className={`max-w-full truncate ${active ? "text-primary dark:text-violet-200" : ""}`}>{item.label}</span>
            </>
          );
          return item.external ? (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="كلمنا واتساب"
              className={classes}
            >
              {inner}
            </a>
          ) : (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={classes}>
              {inner}
            </Link>
          );
        })}
        <a
          href={whatsappLink(whatsappNumber, "عايز أبدأ مشروعي مع Pixo")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="كلمنا واتساب"
          className="flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] font-bold leading-none text-secondary transition-all duration-200 dark:text-slate-300"
        >
          <span className="rounded-full px-3.5 py-1 text-[#1faa55]">
            <svg {...iconProps}>
              <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z" />
              <path d="M9 9.5c.5 2.5 3 5 5.5 5.5l1.5-1.5 2.5 1c-.5 1.5-1.5 2-3 1.8C11 15.6 8.4 13 7.7 8.5 7.5 7 8 6 9.5 5.5l1 2.5L9 9.5z" />
            </svg>
          </span>
          <span className="max-w-full truncate">واتساب</span>
        </a>
      </div>
    </nav>
  );
}
