import { NextResponse } from "next/server";
import { adminGuard, readJson } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/admin-activity";
import { sendCapiEvent } from "@/lib/capi";
import { clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const { data, error } = await guard.admin.from("orders").select("*").eq("id", id).maybeSingle();
  if (error || !data) return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });

  let receipt_signed_url: string | null = null;
  if (data.receipt_url) {
    const { data: signed } = await guard.admin.storage.from("receipts").createSignedUrl(data.receipt_url, 60 * 60);
    receipt_signed_url = signed?.signedUrl ?? null;
  }
  // صور المنتجات — روابط موقّعة (ساعة) لنفس الباكت الخاص
  let product_photos_signed_urls: string[] = [];
  const photoPaths = Array.isArray(data.product_photos) ? (data.product_photos as string[]) : [];
  if (photoPaths.length > 0) {
    const signed = await Promise.all(
      photoPaths.map(async (p) => {
        const { data: s } = await guard.admin.storage.from("receipts").createSignedUrl(p, 60 * 60);
        return s?.signedUrl ?? null;
      })
    );
    product_photos_signed_urls = signed.filter((u): u is string => Boolean(u));
  }
  // تسميات الحقول العامة للطلب — من تعريف المنتج نفسه (عشان الأدمن يشوفها بأسمائها)
  let extra_field_labels: { key: string; label: string }[] = [];
  const extraObj =
    data.extra_fields && typeof data.extra_fields === "object" && !Array.isArray(data.extra_fields)
      ? (data.extra_fields as Record<string, unknown>)
      : {};
  if (data.product_id && Object.keys(extraObj).length > 0) {
    const { data: prod } = await guard.admin
      .from("products")
      .select("details")
      .eq("id", data.product_id)
      .maybeSingle();
    const fields = (prod?.details as { order?: { fields?: { key: string; label: string }[] } } | null)?.order?.fields;
    if (Array.isArray(fields)) {
      extra_field_labels = fields.filter((f) => f.key in extraObj).map((f) => ({ key: f.key, label: f.label }));
    }
  }
  return NextResponse.json({ order: { ...data, receipt_signed_url, product_photos_signed_urls, extra_field_labels } });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });

  const payload: Record<string, unknown> = {};
  const validStatuses = ["pending", "paid", "in_progress", "delivered", "cancelled"];
  if (typeof body.status === "string" && validStatuses.includes(body.status)) payload.status = body.status;
  if (typeof body.admin_notes === "string") payload.admin_notes = body.admin_notes;

  // الحالة قبل التحديث — عشان نعرف هل ده انتقال فعلي لـ paid ولا حفظ متكرر
  let previousOrder: {
    status: string;
    order_number: string;
    total: number | string;
    phone: string | null;
    whatsapp: string | null;
    email: string | null;
    product_name: string | null;
  } | null = null;
  if (payload.status === "paid") {
    const { data } = await guard.admin
      .from("orders")
      .select("status, order_number, total, phone, whatsapp, email, product_name")
      .eq("id", id)
      .maybeSingle();
    previousOrder = data ?? null;
  }

  const { error } = await guard.admin.from("orders").update(payload).eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر حفظ التعديلات" }, { status: 500 });

  // حدث Purchase لميتا (Conversions API) — بيتبعت بس عند الانتقال الفعلي
  // لحالة paid (تأكيد الدفع اليدوي)، مش عند إنشاء الطلب ولا عند أي حفظ
  // متكرر وهو paid أصلاً. نفس event_id بتاع حدث OrderSubmitted.
  // لو META_CAPI_TOKEN مش مضبوط، sendCapiEvent بترجع false من غير خطأ.
  if (payload.status === "paid" && previousOrder && previousOrder.status !== "paid") {
    const order = previousOrder;
    await Promise.race([
      sendCapiEvent({
        eventName: "Purchase",
        eventId: `order_${order.order_number}`,
        eventTime: Math.floor(Date.now() / 1000),
        phone: order.phone ?? order.whatsapp,
        email: order.email,
        clientIp: clientIp(req),
        userAgent: req.headers.get("user-agent"),
        value: Number(order.total),
        currency: "EGP",
        contentName: order.product_name ?? undefined,
        orderNumber: order.order_number,
      }),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]).catch(() => undefined);
  }

  // إلغاء الطلب بيلغي عمولات الشريك اللي لسه «قيد الانتظار» عليه —
  // العمولات المتاحة أو المدفوعة مبتتلمسش. ده أفضل جهد: لو فشل
  // (زي إن جدول العمولات لسه مش موجود) تغيير الحالة بيكمل عادي.
  if (payload.status === "cancelled") {
    try {
      const { error: commissionError } = await guard.admin
        .from("affiliate_commissions")
        .update({ status: "cancelled" })
        .eq("order_id", id)
        .eq("status", "pending");
      if (commissionError) {
        console.error("admin/orders: تعذر إلغاء عمولات الطلب الملغي", commissionError.message);
      }
    } catch (err) {
      console.error("admin/orders: تعذر إلغاء عمولات الطلب الملغي", err);
    }
  }

  void logAdminActivity(
    guard.admin,
    guard.email,
    "update",
    "order",
    id,
    payload.status ? { status: payload.status } : { admin_notes_updated: true }
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard(req);
  if (guard instanceof NextResponse) return guard;
  const { id } = await params;
  const { data: order } = await guard.admin.from("orders").select("id, receipt_url, product_photos").eq("id", id).maybeSingle();
  if (!order) return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
  const toRemove: string[] = [];
  if (order.receipt_url) toRemove.push(order.receipt_url as string);
  if (Array.isArray(order.product_photos)) toRemove.push(...(order.product_photos as string[]));
  if (toRemove.length > 0) {
    await guard.admin.storage.from("receipts").remove(toRemove);
  }
  const { error } = await guard.admin.from("orders").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "تعذر حذف الطلب" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
