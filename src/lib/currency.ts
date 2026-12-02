import type { Locale } from "@/i18n/routing";

export const FREE_SHIPPING_THRESHOLD_USD = 75;

const CURRENCY_CONFIG: Record<
  Locale,
  { code: string; rate: number; symbol: string; decimals: number }
> = {
  en: { code: "USD", rate: 1, symbol: "$", decimals: 2 },
  ru: { code: "RUB", rate: 90, symbol: "₽", decimals: 0 },
  uz: { code: "UZS", rate: 12800, symbol: "so'm", decimals: 0 },
};

export function formatPrice(usdAmount: number, locale: Locale): string {
  const cfg = CURRENCY_CONFIG[locale] ?? CURRENCY_CONFIG.en;
  const converted = usdAmount * cfg.rate;

  if (locale === "en") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: usdAmount % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(converted);
  }

  if (locale === "ru") {
    return `${new Intl.NumberFormat("ru-RU", {
      maximumFractionDigits: 0,
    }).format(Math.round(converted))} ₽`;
  }

  return `${new Intl.NumberFormat("uz-UZ", {
    maximumFractionDigits: 0,
  }).format(Math.round(converted / 1000) * 1000)} so'm`;
}
