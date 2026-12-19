import type { Metadata } from "next";
import { fetchPortfolio } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { pageSeo } from "@/lib/seo";
import WorksExplorer from "@/components/WorksExplorer";

export const revalidate = 300;

export const metadata: Metadata = pageSeo("/works", {
  title: "أعمالنا في تصميم المواقع والمتاجر الإلكترونية",
  description:
    "مشاريع حقيقية من شغل Pixo: متاجر إلكترونية ومواقع شركات وأنظمة ومنصات منشورة وشغالة في مصر، ادخل شوفها بنفسك قبل ما تطلب.",
  keywords: ["شركة تصميم مواقع في مصر", "تصميم متجر إلكتروني"],
});

export default async function WorksPage() {
  const [portfolio, settings] = await Promise.all([fetchPortfolio(), getSettings()]);

  return <WorksExplorer portfolio={portfolio} whatsappNumber={settings.whatsapp_number} />;
}
