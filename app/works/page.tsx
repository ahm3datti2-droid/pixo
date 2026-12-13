import type { Metadata } from "next";
import { fetchPortfolio } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { pageSeo } from "@/lib/seo";
import WorksExplorer from "@/components/WorksExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...pageSeo("/works"),
  title: "أعمالنا",
  description: "مشاريع حقيقية من شغل Pixo: متاجر إلكترونية ومواقع وأنظمة ومنصات منشورة وشغالة، ادخل شوفها بنفسك.",
};

export default async function WorksPage() {
  const [portfolio, settings] = await Promise.all([fetchPortfolio(), getSettings()]);

  return <WorksExplorer portfolio={portfolio} whatsappNumber={settings.whatsapp_number} />;
}
