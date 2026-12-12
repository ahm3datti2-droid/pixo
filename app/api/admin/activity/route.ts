import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-api";
import { isMissingTableError } from "@/lib/admin-activity";

export const dynamic = "force-dynamic";

const MISSING_TABLE =
  "جدول سجل النشاط لسه مش جاهز على قاعدة البيانات — شغّل هجرة المرحلة الرابعة الأول وبعدين جرّب تاني";

/**
 * سجل نشاط الأدمن: أحدث 200 حركة، وممكن تصفية حسب النوع (?entity=product).
 * أي صلاحية أدمن تقدر تشوفه، بما فيها المشاهدة فقط.
 */
export async function GET(req: Request) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;

  const entity = new URL(req.url).searchParams.get("entity")?.trim();
  let query = guard.admin
    .from("admin_activity")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (entity) query = query.eq("entity", entity);

  const { data, error } = await query;
  if (error) {
    if (isMissingTableError(error)) return NextResponse.json({ error: MISSING_TABLE }, { status: 503 });
    return NextResponse.json({ error: "تعذر جلب سجل النشاط" }, { status: 500 });
  }
  return NextResponse.json({ activity: data ?? [] });
}
