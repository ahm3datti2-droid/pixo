import type { MetadataRoute } from "next";
import { fetchProducts } from "@/lib/data";
import { ARTICLES } from "@/lib/articles";
import { CASE_STUDIES } from "@/lib/case-studies";
import { SITE_URL } from "@/lib/seo";
import { christmasIsActive } from "@/lib/christmas";

const BASE = SITE_URL;

/** صفحات عامة قابلة للفهرسة بأولوياتها — الصفحات الخاصة بره الخريطة */
const STATIC_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
  { path: "", priority: 1, changeFrequency: "daily" },
  { path: "/store-offer", priority: 0.9, changeFrequency: "weekly" },
  { path: "/website-design", priority: 0.9, changeFrequency: "weekly" },
  { path: "/saudi", priority: 0.9, changeFrequency: "weekly" },
  { path: "/products", priority: 0.9, changeFrequency: "weekly" },
  { path: "/works", priority: 0.8, changeFrequency: "weekly" },
  { path: "/blog", priority: 0.8, changeFrequency: "weekly" },
  { path: "/demo", priority: 0.8, changeFrequency: "weekly" },
  { path: "/demo/menu", priority: 0.7, changeFrequency: "monthly" },
  { path: "/ai-workforce", priority: 0.8, changeFrequency: "weekly" },
  { path: "/bundle", priority: 0.7, changeFrequency: "weekly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
  { path: "/consultation", priority: 0.7, changeFrequency: "monthly" },
  { path: "/affiliate", priority: 0.6, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.3, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
  { path: "/refund", priority: 0.3, changeFrequency: "monthly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = christmasIsActive()
    ? [...STATIC_PAGES, { path: "/christmas", priority: 0.8, changeFrequency: "weekly" as const }]
    : STATIC_PAGES;

  const entries: MetadataRoute.Sitemap = pages.map((p) => ({
    url: `${BASE}${p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  for (const article of ARTICLES) {
    entries.push({
      url: `${BASE}/blog/${encodeURIComponent(article.slug)}`,
      lastModified: new Date(article.date),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }
  for (const study of CASE_STUDIES) {
    entries.push({
      url: `${BASE}/works/${study.slug}`,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }
  const products = await fetchProducts();
  for (const product of products) {
    entries.push({
      url: `${BASE}/products/${encodeURIComponent(product.slug)}`,
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }
  return entries;
}
