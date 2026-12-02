import { setRequestLocale } from "next-intl/server";
import { CrmBoardClient } from "@/components/admin/CrmBoardClient";

export default async function AdminCrmPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <CrmBoardClient />;
}
