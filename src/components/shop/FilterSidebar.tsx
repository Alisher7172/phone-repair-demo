"use client";

import { useTranslations } from "next-intl";
import { Check, RotateCcw } from "lucide-react";
import {
  COLOR_OPTIONS,
  DEVICE_BRANDS,
  MAX_CATALOG_PRICE,
  PRODUCT_CATEGORIES,
} from "@/data/products";
import type {
  CatalogFilters,
  ColorKey,
  DeviceBrandId,
  ProductCategory,
} from "@/types/catalog";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

interface FilterSidebarProps {
  filters: CatalogFilters;
  onToggleBrand: (brand: DeviceBrandId) => void;
  onToggleModel: (modelId: string) => void;
  onToggleCategory: (category: ProductCategory) => void;
  onToggleColor: (color: ColorKey) => void;
  onMaxPriceChange: (price: number) => void;
  onInStockChange: (inStock: boolean) => void;
  onClearAll: () => void;
  activeFilterCount: number;
}

export function FilterSidebar({
  filters,
  onToggleBrand,
  onToggleModel,
  onToggleCategory,
  onToggleColor,
  onMaxPriceChange,
  onInStockChange,
  onClearAll,
  activeFilterCount,
}: FilterSidebarProps) {
  const t = useTranslations("shop");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <h2 className="font-display text-base font-bold text-foreground">
          {t("filterTitle")}
        </h2>
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="h-8 gap-1 px-2.5 text-xs font-semibold text-hibiscus-pink hover:bg-hibiscus-pink/10 hover:text-hibiscus-pink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t("clearAll")}</span>
          </Button>
        )}
      </div>

      {/* In Stock Switch */}
      <div className="flex items-center justify-between rounded-2xl bg-soft-lilac/50 px-4 py-3">
        <label
          htmlFor="in-stock-switch"
          className="cursor-pointer text-sm font-semibold text-electric-indigo"
        >
          {t("inStockOnly")}
        </label>
        <Switch
          id="in-stock-switch"
          checked={filters.inStockOnly}
          onCheckedChange={onInStockChange}
        />
      </div>

      {/* Price Slider */}
      <div className="space-y-3 border-b border-border pb-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-foreground">
            {t("priceSection")}
          </span>
          <span className="rounded-lg bg-soft-lilac px-2.5 py-0.5 text-xs font-bold text-electric-indigo">
            {t("upToPrice", { price: filters.maxPrice })}
          </span>
        </div>
        <Slider
          min={20}
          max={MAX_CATALOG_PRICE}
          step={5}
          value={[filters.maxPrice]}
          onValueChange={(val) => onMaxPriceChange(val[0] ?? MAX_CATALOG_PRICE)}
        />
        <div className="flex justify-between text-[11px] font-medium text-muted-foreground">
          <span>$20</span>
          <span>${MAX_CATALOG_PRICE}</span>
        </div>
      </div>

      {/* Category Checkboxes */}
      <div className="space-y-3 border-b border-border pb-5">
        <h3 className="text-sm font-bold text-foreground">
          {t("categorySection")}
        </h3>
        <div className="space-y-2.5">
          {PRODUCT_CATEGORIES.map((category) => {
            const checked = filters.categories.includes(category);
            return (
              <label
                key={category}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground/90 hover:text-electric-indigo"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => onToggleCategory(category)}
                />
                <span className={cn(checked && "font-semibold text-electric-indigo")}>
                  {t(`categories.${category}`)}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Color Swatches */}
      <div className="space-y-3 border-b border-border pb-5">
        <h3 className="text-sm font-bold text-foreground">
          {t("colorSection")}
        </h3>
        <div className="flex flex-wrap gap-2.5">
          {COLOR_OPTIONS.map((color) => {
            const selected = filters.colors.includes(color.key);
            const isLight = color.key === "frost";
            return (
              <button
                key={color.key}
                type="button"
                title={t(`colors.${color.key}`)}
                aria-label={t(`colors.${color.key}`)}
                aria-pressed={selected}
                onClick={() => onToggleColor(color.key)}
                className={cn(
                  "relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-all",
                  selected
                    ? "ring-2 ring-electric-indigo ring-offset-2 scale-105"
                    : "border-border hover:scale-105"
                )}
                style={{ backgroundColor: color.hex }}
              >
                {selected && (
                  <Check
                    className={cn(
                      "h-4 w-4 stroke-[3]",
                      isLight ? "text-navy-dark" : "text-white"
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Device Brand / Model Accordion */}
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-foreground">
          {t("deviceSection")}
        </h3>
        <Accordion
          type="multiple"
          defaultValue={["apple", "samsung", "google"]}
          className="w-full"
        >
          {DEVICE_BRANDS.map((brand) => {
            const brandChecked = filters.brands.includes(brand.id);
            return (
              <AccordionItem key={brand.id} value={brand.id}>
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <span>{brand.label}</span>
                    {brandChecked && (
                      <span className="h-2 w-2 rounded-full bg-stitch-blue" />
                    )}
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 pl-1">
                    <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-electric-indigo">
                      <Checkbox
                        checked={brandChecked}
                        onCheckedChange={() => onToggleBrand(brand.id)}
                      />
                      <span>{brand.label}</span>
                    </label>
                    <div className="space-y-2 border-l-2 border-soft-lilac pl-3">
                      {brand.models.map((model) => {
                        const modelChecked = filters.models.includes(model.id);
                        return (
                          <label
                            key={model.id}
                            className="flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground hover:text-foreground"
                          >
                            <Checkbox
                              checked={modelChecked}
                              onCheckedChange={() => onToggleModel(model.id)}
                            />
                            <span
                              className={cn(
                                modelChecked && "font-semibold text-foreground"
                              )}
                            >
                              {model.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
    </div>
  );
}
