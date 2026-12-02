import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export default async function ShopPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-muted" />
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl bg-muted"
              />
            ))}
          </div>
        </div>
      }
    >
      <ShopCatalogClient />
    </Suspense>
  );
}
