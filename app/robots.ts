import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // صفحات خاصة أو وظيفية ما لهاش قيمة في البحث
        disallow: [
          "/admin",
          "/api/",
          "/checkout/",
          "/invoice/",
          "/my-subscription",
          "/affiliate/dashboard",
          "/track",
          "/quote",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
