import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { TrackRepairClient } from "@/components/track/TrackRepairClient";

export default async function TrackRepairPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12">
          <div className="h-12 w-64 animate-pulse rounded-xl bg-muted" />
          <div className="mt-6 h-72 animate-pulse rounded-2xl bg-muted" />
        </div>
      }
    >
      <TrackRepairClient />
    </Suspense>
  );
}
