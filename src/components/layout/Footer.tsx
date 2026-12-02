"use client";

import { useTranslations } from "next-intl";
import { Clock, MapPin, Phone, Smartphone } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function Footer() {
  const t = useTranslations("footer");
  const tCommon = useTranslations("common");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-electric-indigo to-stitch-blue text-white shadow-sm">
                <Smartphone className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-extrabold text-electric-indigo">
                {tCommon("brandName")}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("description")}
            </p>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              {t("shopTitle")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/shop?category=cases"
                  className="transition-colors hover:text-electric-indigo"
                >
                  {t("shopLinks.cases")}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=chargers"
                  className="transition-colors hover:text-electric-indigo"
                >
                  {t("shopLinks.chargers")}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=screen-protectors"
                  className="transition-colors hover:text-electric-indigo"
                >
                  {t("shopLinks.screenProtectors")}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=audio"
                  className="transition-colors hover:text-electric-indigo"
                >
                  {t("shopLinks.audio")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Repair Links */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              {t("repairTitle")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/repair"
                  className="transition-colors hover:text-electric-indigo"
                >
                  {t("repairLinks.book")}
                </Link>
              </li>
              <li>
                <Link
                  href="/track-repair"
                  className="transition-colors hover:text-electric-indigo"
                >
                  {t("repairLinks.track")}
                </Link>
              </li>
              <li>
                <Link
                  href="/repair"
                  className="transition-colors hover:text-electric-indigo"
                >
                  {t("repairLinks.warranty")}
                </Link>
              </li>
              <li>
                <Link
                  href="/repair"
                  className="transition-colors hover:text-electric-indigo"
                >
                  {t("repairLinks.diagnostics")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Studio */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              {t("supportTitle")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-stitch-blue" />
                <span>{t("address")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-stitch-blue" />
                <span>{t("hours")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-stitch-blue" />
                <span>{t("phone")}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>{t("copyright", { year })}</p>
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-foreground">
              {t("privacy")}
            </Link>
            <Link href="/" className="hover:text-foreground">
              {t("terms")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
