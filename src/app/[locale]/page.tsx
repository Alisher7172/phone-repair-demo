import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  Clock,
  SearchCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-soft-lilac/60 via-background to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-electric-indigo/15 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-electric-indigo shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-hibiscus-pink" />
              <span>{t("badge")}</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-navy-dark sm:text-5xl lg:text-6xl">
              {t("heroTitle")}
            </h1>

            <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t("heroSubtitle")}
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Button asChild size="lg" variant="default">
                <Link href="/repair">
                  <Wrench className="h-4 w-4" />
                  <span>{t("ctaRepair")}</span>
                </Link>
              </Button>
              <Button asChild size="lg" variant="accent">
                <Link href="/shop">
                  <ShoppingBag className="h-4 w-4" />
                  <span>{t("ctaShop")}</span>
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/track-repair">
                  <SearchCheck className="h-4 w-4 text-electric-indigo" />
                  <span>{t("ctaTrack")}</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* Trust Bar */}
          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-white p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-soft-lilac text-electric-indigo">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-foreground">
                {t("trust.warrantyTitle")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t("trust.warrantyDesc")}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-stitch-blue/10 text-stitch-blue">
                <Clock className="h-5 w-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-foreground">
                {t("trust.speedTitle")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t("trust.speedDesc")}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-hibiscus-pink/10 text-hibiscus-pink">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-foreground">
                {t("trust.partsTitle")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t("trust.partsDesc")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-2xl font-extrabold text-navy-dark sm:text-3xl">
              {t("quickActions.title")}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              {t("quickActions.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Link
              href="/shop"
              className="group flex flex-col justify-between rounded-2xl border border-border bg-white p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-stitch-blue/50 hover:shadow-lg"
            >
              <div>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-stitch-blue/10 text-stitch-blue">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground group-hover:text-electric-indigo">
                  {t("quickActions.shopCardTitle")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t("quickActions.shopCardDesc")}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-stitch-blue">
                <span>{t("ctaShop")}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/repair"
              className="group flex flex-col justify-between rounded-2xl border border-electric-indigo/20 bg-gradient-to-br from-electric-indigo to-stitch-blue p-7 text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-xl"
            >
              <div>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white">
                  <Wrench className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-bold">
                  {t("quickActions.repairCardTitle")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/85">
                  {t("quickActions.repairCardDesc")}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <span>{t("ctaRepair")}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/track-repair"
              className="group flex flex-col justify-between rounded-2xl border border-border bg-white p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-hibiscus-pink/50 hover:shadow-lg"
            >
              <div>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-hibiscus-pink/10 text-hibiscus-pink">
                  <SearchCheck className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground group-hover:text-hibiscus-pink">
                  {t("quickActions.trackCardTitle")}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t("quickActions.trackCardDesc")}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-hibiscus-pink">
                <span>{t("ctaTrack")}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
