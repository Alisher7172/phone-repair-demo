import { setRequestLocale } from "next-intl/server";
import { AccountPortalClient } from "@/components/account/AccountPortalClient";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AccountPortalClient />;
}
