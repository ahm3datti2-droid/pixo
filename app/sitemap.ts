import type { MetadataRoute } from "next";
import { fetchProducts } from "@/lib/data";
import { ARTICLES } from "@/lib/articles";
import { CASE_STUDIES } from "@/lib/case-studies";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://pixo.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ["", "/products", "/christmas", "/store-offer", "/website-design", "/ai-workforce", "/bundle", "/demo", "/demo/menu", "/works", "/blog", "/about", "/contact", "/consultation", "/affiliate", "/track", "/terms", "/privacy", "/refund"];
  const entries: MetadataRoute.Sitemap = staticPages.map((p) => ({
    url: `${BASE}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "" ? "daily" : "weekly",
    priority: p === "" ? 1 : 0.8,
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
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }
  const products = await fetchProducts();
  for (const product of products) {
    entries.push({
      url: `${BASE}/products/${encodeURIComponent(product.slug)}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }
  return entries;
}
