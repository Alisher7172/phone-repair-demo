import { setRequestLocale } from "next-intl/server";
import { RepairWizardClient } from "@/components/repair/RepairWizardClient";

export default async function RepairPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <RepairWizardClient />;
}
