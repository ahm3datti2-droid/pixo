"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
    href: "/works",
    label: "الأعمال",
    icon: (
      <svg {...iconProps}>
        <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path d="M9 6V5a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3v1" />
        <path d="M3 13h18" />
      </svg>
    ),
  },
  {
    href: "/about",
    label: "من نحن",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
      </svg>
    ),
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function MobileBottomNav() {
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
      </div>
    </nav>
  );
}
