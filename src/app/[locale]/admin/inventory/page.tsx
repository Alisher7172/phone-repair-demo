import { setRequestLocale } from "next-intl/server";
import { InventoryPosClient } from "@/components/admin/InventoryPosClient";

export default async function AdminInventoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <InventoryPosClient />;
}
