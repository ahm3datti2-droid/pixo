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
import JsonLd from "@/components/JsonLd";
import { SITE_URL, organizationSchema, websiteSchema } from "@/lib/seo";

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
  metadataBase: new URL(SITE_URL),
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "Pixo", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  // تحقق Search Console بوسم HTML لو أحمد حط القيمة في Vercel
  // (التحقق الحالي بالدومين شغال أصلاً، فده اختياري)
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  title: {
    default: "شركة تصميم مواقع ومتاجر إلكترونية في مصر | Pixo",
    template: "%s | Pixo",
  },
  description:
    "Pixo شركة تصميم وبرمجة مواقع في مصر لأصحاب النشاطات: تصميم متجر إلكتروني بطلب على واتساب، تصميم موقع لشركة، منيو إلكتروني للمطاعم، وهوية بصرية، بأسعار واضحة بالجنيه وتسليم في معاد محدد.",
  keywords: [
    "شركة تصميم مواقع في مصر",
    "تصميم متجر إلكتروني",
    "إنشاء متجر إلكتروني في مصر",
    "تصميم موقع لشركة",
    "تصميم مواقع للمحلات",
    "تصميم منيو إلكتروني للمطاعم",
    "شركة برمجة مواقع في مصر",
    "تصميم هوية بصرية",
    "تصميم مواقع بأسعار مناسبة",
    "Pixo",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: "Pixo",
    url: "/",
    title: "شركة تصميم مواقع ومتاجر إلكترونية في مصر | Pixo",
    description:
      "تصميم متجر إلكتروني، تصميم موقع لشركة، منيو إلكتروني للمطاعم، وهوية بصرية، بأسعار واضحة بالجنيه وتسليم في معاد محدد.",
    images: [{ url: "/images/pixo-logo.jpg", width: 1640, height: 720, alt: "Pixo — شركة تصميم مواقع ومتاجر إلكترونية في مصر" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "شركة تصميم مواقع ومتاجر إلكترونية في مصر | Pixo",
    description:
      "تصميم متجر إلكتروني، تصميم موقع لشركة، منيو إلكتروني للمطاعم، وهوية بصرية، بأسعار واضحة بالجنيه.",
    images: ["/images/pixo-logo.jpg"],
  },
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
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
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
