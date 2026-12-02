import type { Locale } from "@/i18n/routing";
import { PRODUCTS } from "@/data/products";

export type InventoryType = "retail" | "spare-part";

export interface InventoryItem {
  id: string;
  sku: string;
  name: Record<Locale, string>;
  type: InventoryType;
  categoryLabel: string;
  stock: number;
  maxStock: number;
  priceUsd: number;
}

const SPARE_PARTS: InventoryItem[] = [
  {
    id: "part-1",
    sku: "PRT-IP16P-OLED",
    name: {
      en: "iPhone 16 Pro OEM OLED Assembly",
      ru: "OLED-дисплей iPhone 16 Pro (OEM)",
      uz: "iPhone 16 Pro OEM OLED displeyi",
    },
    type: "spare-part",
    categoryLabel: "Display",
    stock: 7,
    maxStock: 25,
    priceUsd: 165,
  },
  {
    id: "part-2",
    sku: "PRT-IP16P-BAT",
    name: {
      en: "iPhone 16 Pro 0-Cycle Battery Cell",
      ru: "АКБ iPhone 16 Pro (0 циклов)",
      uz: "iPhone 16 Pro 0-siklli batareyasi",
    },
    type: "spare-part",
    categoryLabel: "Battery",
    stock: 18,
    maxStock: 30,
    priceUsd: 42,
  },
  {
    id: "part-3",
    sku: "PRT-S25U-USBC",
    name: {
      en: "Galaxy S25 Ultra USB-C Sub-Board",
      ru: "Нижняя плата USB-C Galaxy S25 Ultra",
      uz: "Galaxy S25 Ultra USB-C platasi",
    },
    type: "spare-part",
    categoryLabel: "Charging",
    stock: 4,
    maxStock: 20,
    priceUsd: 38,
  },
  {
    id: "part-4",
    sku: "PRT-PX9P-LENS",
    name: {
      en: "Pixel 9 Pro Sapphire Camera Glass",
      ru: "Сапфировое стекло камеры Pixel 9 Pro",
      uz: "Pixel 9 Pro sapfir kamera oynasi",
    },
    type: "spare-part",
    categoryLabel: "Optics",
    stock: 15,
    maxStock: 25,
    priceUsd: 24,
  },
  {
    id: "part-5",
    sku: "PRT-IP15P-BACK",
    name: {
      en: "iPhone 15 Pro Titanium Back Glass",
      ru: "Заднее стекло iPhone 15 Pro (Титан)",
      uz: "iPhone 15 Pro Titan orqa oynasi",
    },
    type: "spare-part",
    categoryLabel: "Housing",
    stock: 3,
    maxStock: 15,
    priceUsd: 68,
  },
];

const RETAIL_ITEMS: InventoryItem[] = PRODUCTS.map((product, index) => ({
  id: product.id,
  sku: `ACC-${String(index + 101).padStart(4, "0")}`,
  name: product.name,
  type: "retail",
  categoryLabel: product.category,
  stock: product.stockCount,
  maxStock: 80,
  priceUsd: product.price,
}));

export const INITIAL_INVENTORY: InventoryItem[] = [
  ...RETAIL_ITEMS,
  ...SPARE_PARTS,
];
