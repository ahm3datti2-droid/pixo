import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { adminGuard, readJson } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  const payload: Record<string, unknown> = {};
  if ("name" in body) payload.name = String(body.name).trim();
  if ("sort_order" in body) payload.sort_order = Number(body.sort_order);
  if ("image_url" in body) {
    const raw = body.image_url == null ? null : String(body.image_url).trim();
    payload.image_url = raw ? raw : null;
  }
  if ("parent_id" in body) {
    const raw = body.parent_id == null ? null : String(body.parent_id).trim();
    const newParent = raw ? raw : null;
    if (newParent === id) {
      return NextResponse.json({ error: "التصنيف مينفعش يبقى فرع من نفسه" }, { status: 400 });
    }
    if (newParent) {
      const { data: parent } = await guard.admin.from("categories").select("id, parent_id").eq("id", newParent).maybeSingle();
      if (!parent) return NextResponse.json({ error: "التصنيف الرئيسي مش موجود" }, { status: 400 });
      if (parent.parent_id) return NextResponse.json({ error: "الفرع مينفعش يبقى جواه فرع تاني — اختار تصنيف رئيسي" }, { status: 400 });
      // تصنيف تحته فروع مينفعش يتحوّل لفرع جوّه تصنيف تاني (عمق واحد بس)
      const { count: kids } = await guard.admin.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id);
      if ((kids ?? 0) > 0) {
        return NextResponse.json({ error: "التصنيف ده تحته فروع — مينفعش يبقى فرع جوّه تصنيف تاني" }, { status: 400 });
      }
    }
    payload.parent_id = newParent;
  }
  const { error } = await guard.admin.from("categories").update(payload).eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر حفظ التعديلات" }, { status: 500 });
  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const { count: kids } = await guard.admin.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id);
  if ((kids ?? 0) > 0) {
    return NextResponse.json({ error: "مش هينفع تمسح التصنيف ده — فيه فروع تحته. امسح الفروع الأول" }, { status: 400 });
  }
  const { count } = await guard.admin.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
  if ((count ?? 0) > 0) {
    return NextResponse.json({ error: "مش هينفع تمسح التصنيف ده — فيه منتجات مربوطة بيه. انقل المنتجات لتصنيف تاني الأول" }, { status: 400 });
  }
  const { error } = await guard.admin.from("categories").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر حذف التصنيف" }, { status: 500 });
  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ ok: true });
}
