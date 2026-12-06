import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  const payload: Record<string, unknown> = {};
  if ("contacted" in body) payload.contacted = body.contacted === true;
  const { error } = await guard.admin.from("abandoned_checkouts").update(payload).eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر تحديث الحالة" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
