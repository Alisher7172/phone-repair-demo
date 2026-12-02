"use client";

import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown, Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function LocaleSwitcher() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("locale");
  const tCommon = useTranslations("common");

  const handleSelect = (nextLocale: Locale) => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={tCommon("language")}
          className="gap-1.5 rounded-xl border-border/80 bg-white/80 px-3 font-semibold text-foreground hover:bg-soft-lilac/60 hover:text-electric-indigo"
        >
          <Globe className="h-3.5 w-3.5 text-stitch-blue" />
          <span>{t(locale)}</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {routing.locales.map((loc) => {
          const isActive = loc === locale;
          return (
            <DropdownMenuItem
              key={loc}
              onClick={() => handleSelect(loc)}
              className={
                isActive ? "bg-soft-lilac/70 text-electric-indigo font-semibold" : ""
              }
            >
              <span className="flex items-center gap-2">
                <span className="inline-block w-6 text-xs font-bold uppercase text-stitch-blue">
                  {t(loc)}
                </span>
                <span>{t(`${loc}Full`)}</span>
              </span>
              {isActive && <Check className="h-4 w-4 text-electric-indigo" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
