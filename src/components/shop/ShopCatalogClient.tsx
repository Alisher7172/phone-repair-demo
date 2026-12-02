"use client";

import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowUpDown,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  DEVICE_BRANDS,
  MAX_CATALOG_PRICE,
  PRODUCTS,
} from "@/data/products";
import type {
  CatalogFilters,
  ColorKey,
  DeviceBrandId,
  ProductCategory,
  SortOption,
} from "@/types/catalog";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FilterSidebar } from "@/components/shop/FilterSidebar";
import { ProductCard } from "@/components/shop/ProductCard";

const SORT_OPTIONS: SortOption[] = [
  "featured",
  "price-asc",
  "price-desc",
  "rating",
  "newest",
];

function parseList<T extends string>(raw: string | null): T[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean) as T[];
}

export function ShopCatalogClient() {
  const t = useTranslations("shop");
  const tCommon = useTranslations("common");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const filters: CatalogFilters = useMemo(() => {
    const maxPriceParam = Number(searchParams.get("maxPrice"));
    const sortParam = searchParams.get("sort") as SortOption | null;
    return {
      brands: parseList<DeviceBrandId>(searchParams.get("brand")),
      models: parseList<string>(searchParams.get("model")),
      categories: parseList<ProductCategory>(searchParams.get("category")),
      colors: parseList<ColorKey>(searchParams.get("color")),
      maxPrice:
        !Number.isNaN(maxPriceParam) && maxPriceParam > 0
          ? Math.min(maxPriceParam, MAX_CATALOG_PRICE)
          : MAX_CATALOG_PRICE,
      inStockOnly: searchParams.get("inStock") === "true",
      sort:
        sortParam && SORT_OPTIONS.includes(sortParam) ? sortParam : "featured",
    };
  }, [searchParams]);

  const updateUrlParams = useCallback(
    (next: CatalogFilters) => {
      const params = new URLSearchParams();
      if (next.brands.length > 0) params.set("brand", next.brands.join(","));
      if (next.models.length > 0) params.set("model", next.models.join(","));
      if (next.categories.length > 0)
        params.set("category", next.categories.join(","));
      if (next.colors.length > 0) params.set("color", next.colors.join(","));
      if (next.maxPrice < MAX_CATALOG_PRICE)
        params.set("maxPrice", String(next.maxPrice));
      if (next.inStockOnly) params.set("inStock", "true");
      if (next.sort !== "featured") params.set("sort", next.sort);

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router]
  );

  const toggleItem = <T extends string>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

  const handleToggleBrand = (brand: DeviceBrandId) => {
    updateUrlParams({
      ...filters,
      brands: toggleItem(filters.brands, brand),
    });
  };

  const handleToggleModel = (model: string) => {
    updateUrlParams({
      ...filters,
      models: toggleItem(filters.models, model),
    });
  };

  const handleToggleCategory = (category: ProductCategory) => {
    updateUrlParams({
      ...filters,
      categories: toggleItem(filters.categories, category),
    });
  };

  const handleToggleColor = (color: ColorKey) => {
    updateUrlParams({
      ...filters,
      colors: toggleItem(filters.colors, color),
    });
  };

  const handleMaxPriceChange = (maxPrice: number) => {
    updateUrlParams({ ...filters, maxPrice });
  };

  const handleInStockChange = (inStockOnly: boolean) => {
    updateUrlParams({ ...filters, inStockOnly });
  };

  const handleSortChange = (sort: SortOption) => {
    updateUrlParams({ ...filters, sort });
  };

  const handleClearAll = () => {
    updateUrlParams({
      brands: [],
      models: [],
      categories: [],
      colors: [],
      maxPrice: MAX_CATALOG_PRICE,
      inStockOnly: false,
      sort: filters.sort,
    });
  };

  const filteredProducts = useMemo(() => {
    const result = PRODUCTS.filter((product) => {
      if (
        filters.brands.length > 0 &&
        !filters.brands.some((b) => product.brands.includes(b))
      ) {
        return false;
      }
      if (
        filters.models.length > 0 &&
        !filters.models.some((m) => product.models.includes(m))
      ) {
        return false;
      }
      if (
        filters.categories.length > 0 &&
        !filters.categories.includes(product.category)
      ) {
        return false;
      }
      if (
        filters.colors.length > 0 &&
        !filters.colors.some((c) => product.colors.includes(c))
      ) {
        return false;
      }
      if (product.price > filters.maxPrice) {
        return false;
      }
      if (filters.inStockOnly && !product.inStock) {
        return false;
      }
      return true;
    });

    return [...result].sort((a, b) => {
      switch (filters.sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case "newest":
          return b.createdAt.localeCompare(a.createdAt);
        case "featured":
        default:
          return a.featuredRank - b.featuredRank;
      }
    });
  }, [filters]);

  const activeTags = useMemo(() => {
    const tags: { key: string; label: string; onRemove: () => void }[] = [];

    filters.brands.forEach((b) => {
      const label = DEVICE_BRANDS.find((item) => item.id === b)?.label ?? b;
      tags.push({
        key: `brand-${b}`,
        label,
        onRemove: () => handleToggleBrand(b),
      });
    });

    filters.models.forEach((m) => {
      const modelLabel =
        DEVICE_BRANDS.flatMap((b) => b.models).find((item) => item.id === m)
          ?.label ?? m;
      tags.push({
        key: `model-${m}`,
        label: modelLabel,
        onRemove: () => handleToggleModel(m),
      });
    });

    filters.categories.forEach((c) => {
      tags.push({
        key: `cat-${c}`,
        label: t(`categories.${c}`),
        onRemove: () => handleToggleCategory(c),
      });
    });

    filters.colors.forEach((col) => {
      tags.push({
        key: `color-${col}`,
        label: t(`colors.${col}`),
        onRemove: () => handleToggleColor(col),
      });
    });

    if (filters.maxPrice < MAX_CATALOG_PRICE) {
      tags.push({
        key: "maxPrice",
        label: t("upToPrice", { price: filters.maxPrice }),
        onRemove: () => handleMaxPriceChange(MAX_CATALOG_PRICE),
      });
    }

    if (filters.inStockOnly) {
      tags.push({
        key: "inStock",
        label: t("inStockOnly"),
        onRemove: () => handleInStockChange(false),
      });
    }

    return tags;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, t]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy-dark sm:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            {t("subtitle")}
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-muted-foreground">
            {t("resultsCount", { count: filteredProducts.length })}
          </span>

          {/* Desktop Sidebar Toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDesktopSidebarOpen((prev) => !prev)}
            className="hidden lg:inline-flex gap-2 rounded-xl"
          >
            {desktopSidebarOpen ? (
              <>
                <PanelLeftClose className="h-4 w-4 text-electric-indigo" />
                <span>{t("hideFilters")}</span>
              </>
            ) : (
              <>
                <PanelLeftOpen className="h-4 w-4 text-electric-indigo" />
                <span>{t("showFilters")}</span>
              </>
            )}
          </Button>

          {/* Mobile Filter Drawer */}
          <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden gap-2 rounded-xl"
              >
                <SlidersHorizontal className="h-4 w-4 text-electric-indigo" />
                <span>{t("filtersButton")}</span>
                {activeTags.length > 0 && (
                  <Badge variant="pink" className="ml-0.5 px-1.5 py-0 text-[10px]">
                    {activeTags.length}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              closeLabel={tCommon("closeMenu")}
              className="overflow-y-auto"
            >
              <SheetHeader className="mb-4">
                <SheetTitle>{t("filtersButton")}</SheetTitle>
              </SheetHeader>
              <FilterSidebar
                filters={filters}
                onToggleBrand={handleToggleBrand}
                onToggleModel={handleToggleModel}
                onToggleCategory={handleToggleCategory}
                onToggleColor={handleToggleColor}
                onMaxPriceChange={handleMaxPriceChange}
                onInStockChange={handleInStockChange}
                onClearAll={handleClearAll}
                activeFilterCount={activeTags.length}
              />
            </SheetContent>
          </Sheet>

          {/* Localized Sort Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 rounded-xl">
                <ArrowUpDown className="h-3.5 w-3.5 text-stitch-blue" />
                <span>
                  {t("sortLabel")}:{" "}
                  <strong className="text-electric-indigo">
                    {t(`sortOptions.${filters.sort}`)}
                  </strong>
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {SORT_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => handleSortChange(option)}
                  className={cn(
                    filters.sort === option &&
                      "bg-soft-lilac/70 font-semibold text-electric-indigo"
                  )}
                >
                  <span>{t(`sortOptions.${option}`)}</span>
                  {filters.sort === option && (
                    <Check className="h-4 w-4 text-electric-indigo" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Active Filter Tags */}
      {activeTags.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-border/80 bg-white px-4 py-3">
          <span className="text-xs font-bold text-muted-foreground">
            {t("activeFilters")}
          </span>
          {activeTags.map((tag) => (
            <button
              key={tag.key}
              type="button"
              onClick={tag.onRemove}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-soft-lilac px-3 py-1 text-xs font-semibold text-electric-indigo transition-colors hover:bg-electric-indigo hover:text-white"
            >
              <span>{tag.label}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={handleClearAll}
            className="ml-auto inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-hibiscus-pink hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{t("clearAll")}</span>
          </button>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="flex items-start gap-8">
        {/* Collapsible Desktop Filter Sidebar */}
        {desktopSidebarOpen && (
          <aside className="hidden w-72 shrink-0 rounded-2xl border border-border bg-white p-5 shadow-xs lg:block">
            <FilterSidebar
              filters={filters}
              onToggleBrand={handleToggleBrand}
              onToggleModel={handleToggleModel}
              onToggleCategory={handleToggleCategory}
              onToggleColor={handleToggleColor}
              onMaxPriceChange={handleMaxPriceChange}
              onInStockChange={handleInStockChange}
              onClearAll={handleClearAll}
              activeFilterCount={activeTags.length}
            />
          </aside>
        )}

        {/* 3-Column Responsive Product Grid */}
        <div className="flex-1">
          {filteredProducts.length > 0 ? (
            <div
              className={cn(
                "grid grid-cols-1 gap-6 sm:grid-cols-2",
                desktopSidebarOpen ? "xl:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-4"
              )}
            >
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-lilac text-electric-indigo">
                <SlidersHorizontal className="h-6 w-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-foreground">
                {t("emptyTitle")}
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                {t("emptySubtitle")}
              </p>
              <Button onClick={handleClearAll} className="mt-6">
                <RotateCcw className="h-4 w-4" />
                <span>{t("clearAll")}</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
