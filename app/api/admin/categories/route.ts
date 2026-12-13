import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { adminGuard, readJson } from "@/lib/admin-api";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { data, error } = await guard.admin.from("categories").select("*").order("sort_order", { ascending: true });
  if (error) return NextResponse.json({ error: "تعذر جلب التصنيفات" }, { status: 500 });
  return NextResponse.json({ categories: data });
}

export async function POST(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const body = await readJson(req);
  const name = String(body?.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "اسم التصنيف مطلوب" }, { status: 400 });
  // parent_id = null → تصنيف رئيسي؛ غير null → فرع داخل تصنيف رئيسي (عمق واحد بس)
  const parentRaw = body?.parent_id == null ? null : String(body.parent_id).trim();
  const parent_id = parentRaw ? parentRaw : null;
  if (parent_id) {
    const { data: parent } = await guard.admin.from("categories").select("id, parent_id").eq("id", parent_id).maybeSingle();
    if (!parent) return NextResponse.json({ error: "التصنيف الرئيسي مش موجود" }, { status: 400 });
    if (parent.parent_id) return NextResponse.json({ error: "الفرع مينفعش يبقى جواه فرع تاني — اختار تصنيف رئيسي" }, { status: 400 });
  }
  const imageRaw = body?.image_url == null ? null : String(body.image_url).trim();
  const image_url = imageRaw ? imageRaw : null;
  const { data, error } = await guard.admin
    .from("categories")
    .insert({ name, slug: slugify(name), sort_order: Number(body?.sort_order ?? 99), parent_id, image_url })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: "تعذر إضافة التصنيف" }, { status: 500 });
  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ ok: true, category: data });
}
