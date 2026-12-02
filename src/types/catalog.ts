import type { Locale } from "@/i18n/routing";

export type ProductCategory =
  | "cases"
  | "chargers"
  | "screen-protectors"
  | "audio"
  | "power-banks";

export type DeviceBrandId = "apple" | "samsung" | "google";

export type ColorKey =
  | "obsidian"
  | "indigo"
  | "hibiscus"
  | "titanium"
  | "frost"
  | "alpine";

export type ProductBadge = "bestseller" | "new" | "sale" | "magsafe";

export type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "newest";

export interface DeviceBrandGroup {
  id: DeviceBrandId;
  label: string;
  models: {
    id: string;
    label: string;
  }[];
}

export interface ColorOption {
  key: ColorKey;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  category: ProductCategory;
  brands: DeviceBrandId[];
  models: string[];
  colors: ColorKey[];
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  badge?: ProductBadge;
  featuredRank: number;
  createdAt: string;
}

export interface CatalogFilters {
  brands: DeviceBrandId[];
  models: string[];
  categories: ProductCategory[];
  colors: ColorKey[];
  maxPrice: number;
  inStockOnly: boolean;
  sort: SortOption;
}
