import type {
  FulfillmentMode,
  RepairBrandId,
  RepairDeviceModel,
  RepairIssue,
} from "@/types/repair";

export const REPAIR_BRANDS: { id: RepairBrandId; name: string; tagline: string }[] = [
  { id: "apple", name: "Apple iPhone", tagline: "iPhone 13 – 16 Pro Max" },
  { id: "samsung", name: "Samsung Galaxy", tagline: "S23 – S25 Ultra & Z Series" },
  { id: "google", name: "Google Pixel", tagline: "Pixel 7 – 9 Pro XL" },
];

export const REPAIR_MODELS: RepairDeviceModel[] = [
  { id: "iphone-16-pro-max", brandId: "apple", name: "iPhone 16 Pro Max", year: 2024, priceMultiplier: 1.25 },
  { id: "iphone-16-pro", brandId: "apple", name: "iPhone 16 Pro", year: 2024, priceMultiplier: 1.2 },
  { id: "iphone-15-pro", brandId: "apple", name: "iPhone 15 Pro / Max", year: 2023, priceMultiplier: 1.1 },
  { id: "iphone-15", brandId: "apple", name: "iPhone 15 / Plus", year: 2023, priceMultiplier: 1.0 },
  { id: "iphone-14-pro", brandId: "apple", name: "iPhone 14 Pro / Max", year: 2022, priceMultiplier: 0.95 },
  { id: "iphone-13", brandId: "apple", name: "iPhone 13 / Mini", year: 2021, priceMultiplier: 0.85 },

  { id: "galaxy-s25-ultra", brandId: "samsung", name: "Galaxy S25 Ultra", year: 2025, priceMultiplier: 1.25 },
  { id: "galaxy-s24-ultra", brandId: "samsung", name: "Galaxy S24 Ultra", year: 2024, priceMultiplier: 1.15 },
  { id: "galaxy-s24", brandId: "samsung", name: "Galaxy S24 / S24+", year: 2024, priceMultiplier: 1.0 },
  { id: "galaxy-z-fold-6", brandId: "samsung", name: "Galaxy Z Fold 6", year: 2024, priceMultiplier: 1.45 },

  { id: "pixel-9-pro-xl", brandId: "google", name: "Pixel 9 Pro / XL", year: 2024, priceMultiplier: 1.15 },
  { id: "pixel-9", brandId: "google", name: "Pixel 9", year: 2024, priceMultiplier: 1.0 },
  { id: "pixel-8-pro", brandId: "google", name: "Pixel 8 Pro", year: 2023, priceMultiplier: 0.9 },
];

export const REPAIR_ISSUES: RepairIssue[] = [
  {
    id: "screen",
    title: {
      en: "Cracked / Dead Screen",
      ru: "Разбит или не работает экран",
      uz: "Singan yoki ishlamaydigan ekran",
    },
    description: {
      en: "OEM OLED display assembly with True Tone & oleophobic coating",
      ru: "Оригинальный OLED-модуль с калибровкой True Tone",
      uz: "True Tone funksiyali OEM OLED ekran moduli",
    },
    basePriceUsd: 139,
    turnaroundMinutes: 45,
  },
  {
    id: "battery",
    title: {
      en: "Battery Drain / Swelling",
      ru: "Быстрый разряд / износ батареи",
      uz: "Batareya tez tugashi / shishishi",
    },
    description: {
      en: "0-cycle high-density cell + waterproof frame reseal",
      ru: "Новый аккумулятор 0 циклов + восстановление влагозащиты",
      uz: "0-siklli yangi batareya + namlikdan himoya",
    },
    basePriceUsd: 69,
    turnaroundMinutes: 35,
  },
  {
    id: "charging-port",
    title: {
      en: "Charging Port / USB-C Issue",
      ru: "Не заряжается / разъём USB-C",
      uz: "Quvvat porti / USB-C muammosi",
    },
    description: {
      en: "Ultrasonic clean or full flex port replacement",
      ru: "Ультразвуковая чистка или замена шлейфа питания",
      uz: "Ultratovushli tozalash yoki portni almashtirish",
    },
    basePriceUsd: 59,
    turnaroundMinutes: 45,
  },
  {
    id: "back-glass",
    title: {
      en: "Shattered Back Glass",
      ru: "Разбита задняя крышка",
      uz: "Singan orqa oyna",
    },
    description: {
      en: "Laser-precision back glass replacement with MagSafe ring",
      ru: "Лазерная замена заднего стекла с сохранением MagSafe",
      uz: "MagSafe halqali lazerli orqa oyna almashtirish",
    },
    basePriceUsd: 89,
    turnaroundMinutes: 60,
  },
  {
    id: "camera-lens",
    title: {
      en: "Camera / Sapphire Lens",
      ru: "Камера или стекло объектива",
      uz: "Kamera yoki obyektiv oynasi",
    },
    description: {
      en: "Sensor diagnostics, focus calibration & sapphire glass swap",
      ru: "Диагностика сенсора и замена сапфирового стекла",
      uz: "Sensor diagnostikasi va sapfir oyna almashtirish",
    },
    basePriceUsd: 79,
    turnaroundMinutes: 40,
  },
  {
    id: "water-damage",
    title: {
      en: "Liquid / Water Diagnostics",
      ru: "Попадание влаги и чистка",
      uz: "Suv ketishi va diagnostika",
    },
    description: {
      en: "Board-level ultrasonic treatment & corrosion inspection",
      ru: "Ультразвуковая ванна и микропайка системной платы",
      uz: "Plata darajasida ultratovushli tozalash",
    },
    basePriceUsd: 49,
    turnaroundMinutes: 120,
  },
];

export const FULFILLMENT_FEES_USD: Record<FulfillmentMode, number> = {
  "drop-off": 0,
  "mail-in": 0,
  "on-site": 19,
};

export const TIME_SLOTS = [
  { id: "09:30", label: "09:30 – 10:30", available: true },
  { id: "11:00", label: "11:00 – 12:00", available: true },
  { id: "12:30", label: "12:30 – 13:30", available: false },
  { id: "14:00", label: "14:00 – 15:00", available: true },
  { id: "15:30", label: "15:30 – 16:30", available: true },
  { id: "17:00", label: "17:00 – 18:00", available: true },
  { id: "18:30", label: "18:30 – 19:30", available: true },
];

export function calculateRepairEstimate(
  modelId: string | null,
  issueIds: string[],
  mode: FulfillmentMode
) {
  const model = REPAIR_MODELS.find((m) => m.id === modelId);
  const multiplier = model?.priceMultiplier ?? 1;

  const selectedIssues = REPAIR_ISSUES.filter((issue) =>
    issueIds.includes(issue.id)
  );

  const partsAndLaborUsd = selectedIssues.reduce(
    (sum, issue) => sum + Math.round(issue.basePriceUsd * multiplier),
    0
  );

  const totalMinutes = selectedIssues.reduce(
    (sum, issue) => sum + issue.turnaroundMinutes,
    0
  );

  const fulfillmentFeeUsd = FULFILLMENT_FEES_USD[mode];
  const totalUsd = partsAndLaborUsd + fulfillmentFeeUsd;

  return {
    partsAndLaborUsd,
    fulfillmentFeeUsd,
    totalUsd,
    totalMinutes,
  };
}
