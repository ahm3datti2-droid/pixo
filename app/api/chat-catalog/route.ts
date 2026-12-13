import { NextResponse } from "next/server";
import { fetchProducts } from "@/lib/data";

/**
 * كتالوج خفيف للمساعد الذكي — بيتحمل من المتصفح وقت الحاجة بس،
 * بدل ما يتحقن في HTML كل صفحة. البيانات مكاشة 5 دقائق.
 */
export const revalidate = 300;

export async function GET() {
  const products = await fetchProducts();
  const slim = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    price: p.price,
    delivery_type: p.delivery_type,
    delivery_time: p.delivery_time,
    short_description: p.short_description,
    features: p.features,
    details: p.details?.monthly_fee != null ? { monthly_fee: p.details.monthly_fee } : null,
  }));
  return NextResponse.json(
    { products: slim },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
