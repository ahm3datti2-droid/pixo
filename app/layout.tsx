import type { Metadata, Viewport } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import MobileBottomNav from "@/components/MobileBottomNav";
import SiteChatLazy from "@/components/SiteChatLazy";
import MetaPixel from "@/components/MetaPixel";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import AttributionTracker from "@/components/AttributionTracker";
import Snowfall from "@/components/Snowfall";
import { getSettings } from "@/lib/settings";

const headingFont = Alexandria({
  variable: "--font-heading-var",
  subsets: ["arabic", "latin"],
  weight: ["600", "700", "800", "900"],
  display: "swap",
});

const bodyFont = IBM_Plex_Sans_Arabic({
  variable: "--font-body",
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const latinFont = Inter({
  variable: "--font-latin-var",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#6C4DFF",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://pixoeg.store"),
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "Pixo", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  title: {
    default: "Pixo | حلول ديجيتال جاهزة لبيزنس أقوى",
    template: "%s | Pixo",
  },
  description:
    "Pixo متجر مصري للحلول الديجيتال الجاهزة: متاجر إلكترونية، منيو ديجيتال QR، أنظمة حجز، تصميم وهوية بصرية، وباقات تسويق شهرية. الدفع بإنستاباي أو فودافون كاش.",
  keywords: ["متجر إلكتروني", "منيو ديجيتال", "نظام حجز", "لوجو", "هوية بصرية", "تسويق", "موشن جرافيك", "Pixo"],
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: "Pixo",
    title: "Pixo | حلول ديجيتال جاهزة لبيزنس أقوى",
    description: "متاجر إلكترونية، منيو ديجيتال، أنظمة حجز، تصميم وهوية بصرية، وباقات تسويق — بأسعار ثابتة وواضحة.",
    images: [{ url: "/images/pixo-logo.jpg", width: 1640, height: 720, alt: "Pixo" }],
  },
  twitter: { card: "summary_large_image" },
};

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('pixo-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();

  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${headingFont.variable} ${bodyFont.variable} ${latinFont.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-mist font-sans dark:bg-night">
        <MetaPixel />
        <GoogleAnalytics />
        <ServiceWorkerRegister />
        <AttributionTracker />
        <Snowfall />
        <Header whatsappNumber={settings.whatsapp_number} />
        <div className="flex flex-1 flex-col pb-20 md:pb-0">
          <main className="flex-1">{children}</main>
          <Footer settings={settings} />
        </div>
        <FloatingWhatsApp whatsappNumber={settings.whatsapp_number} />
        <SiteChatLazy
          whatsappNumber={settings.whatsapp_number}
          instapay={settings.instapay_address}
          vodafoneCash={settings.vodafone_cash_number}
        />
        <MobileBottomNav whatsappNumber={settings.whatsapp_number} />
      </body>
    </html>
  );
}
