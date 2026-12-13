import { unstable_cache } from "next/cache";
import { getPublicClient } from "./supabase";
import type { SiteSettings } from "./types";

export const DEFAULT_SETTINGS: SiteSettings = {
  store_name: "Pixo",
  whatsapp_number: "01117543009",
  instapay_address: "a7m3d.attia@instapay",
  vodafone_cash_number: "01121341717",
  facebook_url: "",
  instagram_url: "",
  tiktok_url: "",
  hero_title: "حلول ديجيتال جاهزة لبيزنس أقوى",
  hero_subtitle:
    "متاجر إلكترونية، منيو ديجيتال، أنظمة حجز، تصميم وهوية بصرية، وباقات تسويق — كل اللي بيزنسك محتاجه في مكان واحد، بأسعار ثابتة وواضحة، وتسليم في معاد محدد.",
  announcement_text: "حلول ديجيتال جاهزة لبيزنسك — متجر ومنيو وحجز وتسويق وفريق ذكاء اصطناعي",
};

/** إعدادات المتجر: من قاعدة البيانات لو متاحة، وإلا الافتراضية */
async function getSettingsUncached(): Promise<SiteSettings> {
  try {
    const supabase = getPublicClient();
    if (!supabase) return DEFAULT_SETTINGS;
    const { data, error } = await supabase.from("settings").select("*").limit(1).maybeSingle();
    if (error || !data) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...data };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** إعدادات مكاشة للصفحات العامة (5 دقائق + إبطال فوري من الأدمن) */
export const getSettings = unstable_cache(getSettingsUncached, ["settings"], {
  revalidate: 300,
  tags: ["settings"],
});

/** نسخة طازة لصفحة إتمام الطلب — بيانات الدفع لازم تكون لحظية */
export const getSettingsFresh = getSettingsUncached;
