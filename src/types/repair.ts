import type { Locale } from "@/i18n/routing";

export type RepairBrandId = "apple" | "samsung" | "google";

export type FulfillmentMode = "drop-off" | "mail-in" | "on-site";

export interface RepairDeviceModel {
  id: string;
  brandId: RepairBrandId;
  name: string;
  year: number;
  priceMultiplier: number;
}

export interface RepairIssue {
  id: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  basePriceUsd: number;
  turnaroundMinutes: number;
}

export interface CustomerIntakeData {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  acceptTerms: boolean;
}
