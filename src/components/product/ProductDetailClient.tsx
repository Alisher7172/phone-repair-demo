"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  BatteryCharging,
  Box,
  Check,
  Headphones,
  Layers,
  Minus,
  Plus,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { COLOR_OPTIONS, DEVICE_BRANDS } from "@/data/products";
import type { ColorKey, Product, ProductCategory } from "@/types/catalog";
import { useCartStore } from "@/store/useCartStore";
import { formatPrice } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

type GalleryViewKey = "studio" | "detail" | "profile" | "box";

const GALLERY_VIEWS: { key: GalleryViewKey; labelKey: GalleryViewKey }[] = [
  { key: "studio", labelKey: "studio" },
  { key: "detail", labelKey: "detail" },
  { key: "profile", labelKey: "profile" },
  { key: "box", labelKey: "box" },
];

function ProductVisualIcon({
  category,
  view,
  className,
}: {
  category: ProductCategory;
  view: GalleryViewKey;
  className?: string;
}) {
  if (view === "box") return <Box className={className} />;
  if (view === "detail") return <Sparkles className={className} />;
  if (view === "profile") return <Layers className={className} />;

  switch (category) {
    case "cases":
      return <Smartphone className={className} />;
    case "chargers":
      return <Zap className={className} />;
    case "screen-protectors":
      return <Shield className={className} />;
    case "power-banks":
      return <BatteryCharging className={className} />;
    case "audio":
      return <Headphones className={className} />;
  }
}

export function ProductDetailClient({
  product,
  bundleProducts,
}: {
  product: Product;
  bundleProducts: Product[];
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations("product");
  const tShop = useTranslations("shop");

  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useCartStore((s) => s.setOpen);

  const [activeView, setActiveView] = useState<GalleryViewKey>("studio");
  const [selectedModel, setSelectedModel] = useState<string>(
    product.models[0] ?? ""
  );
  const [selectedColor, setSelectedColor] = useState<ColorKey>(
    product.colors[0] ?? "obsidian"
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);

  const [selectedBundleIds, setSelectedBundleIds] = useState<string[]>(() =>
    bundleProducts.map((p) => p.id)
  );
  const [bundleAdded, setBundleAdded] = useState(false);

  const modelLabels = useMemo(() => {
    const allModels = DEVICE_BRANDS.flatMap((b) => b.models);
    return product.models.map((id) => ({
      id,
      label: allModels.find((m) => m.id === id)?.label ?? id,
    }));
  }, [product.models]);

  const activeColorHex =
    COLOR_OPTIONS.find((c) => c.key === selectedColor)?.hex ?? "#2A3B90";

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name[locale],
      price: product.price,
      image: `/images/products/${product.slug}.png`,
      variant: selectedColor,
      model: selectedModel,
      quantity,
    });
    setJustAdded(true);
    setCartOpen(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const toggleBundleItem = (id: string) => {
    setSelectedBundleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const bundleItems = useMemo(
    () => [
      product,
      ...bundleProducts.filter((p) => selectedBundleIds.includes(p.id)),
    ],
    [product, bundleProducts, selectedBundleIds]
  );

  const bundleRawTotal = bundleItems.reduce((sum, p) => sum + p.price, 0);
  const bundleDiscount =
    bundleItems.length > 1 ? Math.round(bundleRawTotal * 0.1 * 100) / 100 : 0;
  const bundleFinalTotal = bundleRawTotal - bundleDiscount;

  const handleAddBundle = () => {
    bundleItems.forEach((item) => {
      if (!item.inStock) return;
      addItem({
        id: item.id,
        slug: item.slug,
        name: item.name[locale],
        price:
          bundleItems.length > 1
            ? Math.round(item.price * 0.9 * 100) / 100
            : item.price,
        image: `/images/products/${item.slug}.png`,
        variant: item.id === product.id ? selectedColor : item.colors[0],
        model: item.id === product.id ? selectedModel : item.models[0],
        quantity: 1,
      });
    });
    setBundleAdded(true);
    setCartOpen(true);
    setTimeout(() => setBundleAdded(false), 1600);
  };

  const stockBadge = !product.inStock ? (
    <Badge variant="outline" className="text-muted-foreground">
      {t("outOfStock")}
    </Badge>
  ) : product.stockCount <= 12 ? (
    <Badge variant="pink">{t("lowStock", { count: product.stockCount })}</Badge>
  ) : (
    <Badge variant="success">{t("inStock", { count: product.stockCount })}</Badge>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-electric-indigo"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("backToShop")}</span>
        </Link>
      </div>

      {/* 2-Column PDP Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Column: Multi-Image Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-soft-lilac/80 via-white to-stitch-blue/10 p-10 shadow-xs">
            {product.badge && (
              <Badge
                variant={product.badge === "sale" ? "pink" : "default"}
                className="absolute left-5 top-5 px-3 py-1 text-xs"
              >
                {tShop(`badges.${product.badge}`)}
              </Badge>
            )}
            <span className="absolute right-5 top-5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-electric-indigo shadow-2xs">
              {t(`galleryViews.${activeView}`)}
            </span>

            <div
              className="flex h-48 w-48 items-center justify-center rounded-3xl bg-white shadow-xl transition-all duration-300 sm:h-56 sm:w-56"
              style={{
                boxShadow: `0 20px 45px -12px ${activeColorHex}33`,
                border: `2px solid ${activeColorHex}22`,
              }}
            >
              <ProductVisualIcon
                category={product.category}
                view={activeView}
                className="h-24 w-24 text-electric-indigo sm:h-28 sm:w-28"
              />
            </div>
          </div>

          {/* Interactive Thumbnail Selector */}
          <div className="grid grid-cols-4 gap-3">
            {GALLERY_VIEWS.map((view) => {
              const isSelected = activeView === view.key;
              return (
                <button
                  key={view.key}
                  type="button"
                  onClick={() => setActiveView(view.key)}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border bg-white p-3 transition-all",
                    isSelected
                      ? "border-electric-indigo bg-soft-lilac/40 ring-2 ring-electric-indigo/20"
                      : "border-border hover:border-stitch-blue/40"
                  )}
                >
                  <ProductVisualIcon
                    category={product.category}
                    view={view.key}
                    className={cn(
                      "h-6 w-6",
                      isSelected ? "text-electric-indigo" : "text-muted-foreground"
                    )}
                  />
                  <span className="text-[11px] font-semibold text-foreground/80">
                    {t(`galleryViews.${view.labelKey}`)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Configuration & Purchase Panel */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-stitch-blue">
                {tShop(`categories.${product.category}`)}
              </span>
              {stockBadge}
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy-dark sm:text-4xl">
              {product.name[locale]}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              {product.subtitle[locale]}
            </p>

            {/* Rating & Price */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-3xl font-extrabold text-navy-dark">
                  {formatPrice(product.price, locale)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-base font-medium text-muted-foreground line-through">
                    {formatPrice(product.compareAtPrice, locale)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="font-medium text-amber-700/80">
                  {tShop("reviews", { count: product.reviewCount })}
                </span>
              </div>
            </div>
          </div>

          {/* Model Selector */}
          <div className="space-y-2.5">
            <label className="block text-sm font-bold text-foreground">
              {t("selectModel")}
            </label>
            <div className="flex flex-wrap gap-2">
              {modelLabels.map((model) => {
                const active = selectedModel === model.id;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => setSelectedModel(model.id)}
                    className={cn(
                      "cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
                      active
                        ? "border-electric-indigo bg-electric-indigo text-white shadow-xs"
                        : "border-border bg-white text-foreground hover:border-stitch-blue/50"
                    )}
                  >
                    {model.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Swatch Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-foreground">
                {t("selectColor")}
              </span>
              <span className="text-xs font-semibold text-electric-indigo">
                {tShop(`colors.${selectedColor}`)}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((colorKey) => {
                const hex =
                  COLOR_OPTIONS.find((c) => c.key === colorKey)?.hex ?? "#1E293B";
                const active = selectedColor === colorKey;
                const isLight = colorKey === "frost";
                return (
                  <button
                    key={colorKey}
                    type="button"
                    aria-label={tShop(`colors.${colorKey}`)}
                    onClick={() => setSelectedColor(colorKey)}
                    className={cn(
                      "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-all",
                      active
                        ? "ring-2 ring-electric-indigo ring-offset-2 scale-105"
                        : "border-border hover:scale-105"
                    )}
                    style={{ backgroundColor: hex }}
                  >
                    {active && (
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

          {/* Quantity & Add to Cart */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="inline-flex items-center rounded-2xl border border-border bg-white p-1">
              <button
                type="button"
                aria-label="-"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-foreground hover:bg-muted"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[2.5rem] text-center font-display text-base font-bold">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="+"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-foreground hover:bg-muted"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="lg"
              disabled={!product.inStock}
              onClick={handleAddToCart}
              className={cn(
                "flex-1 min-w-[200px]",
                justAdded && "bg-emerald-600 hover:bg-emerald-600"
              )}
            >
              {justAdded ? (
                <>
                  <Check className="h-5 w-5" />
                  <span>{t("addedToCart")}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-5 w-5" />
                  <span>
                    {product.inStock ? t("addToCart") : t("outOfStock")}
                  </span>
                </>
              )}
            </Button>
          </div>

          {/* Accordion Panels: Specs, Compatibility, Warranty */}
          <div className="rounded-2xl border border-border bg-white px-5 py-2 shadow-2xs">
            <Accordion type="multiple" defaultValue={["specs", "warranty"]}>
              <AccordionItem value="specs">
                <AccordionTrigger>{t("accordions.specsTitle")}</AccordionTrigger>
                <AccordionContent>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between border-b border-border/50 pb-1.5">
                      <dt className="text-muted-foreground">
                        {t("accordions.specMaterial")}
                      </dt>
                      <dd className="font-semibold text-foreground">
                        {t("accordions.specMaterialVal")}
                      </dd>
                    </div>
                    <div className="flex justify-between border-b border-border/50 pb-1.5">
                      <dt className="text-muted-foreground">
                        {t("accordions.specWeight")}
                      </dt>
                      <dd className="font-semibold text-foreground">
                        {t("accordions.specWeightVal")}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">
                        {t("accordions.specCert")}
                      </dt>
                      <dd className="font-semibold text-foreground">
                        {t("accordions.specCertVal")}
                      </dd>
                    </div>
                  </dl>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="compat">
                <AccordionTrigger>{t("accordions.compatTitle")}</AccordionTrigger>
                <AccordionContent>
                  <p className="mb-2 text-xs text-muted-foreground">
                    {t("accordions.compatNote")}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {modelLabels.map((m) => (
                      <Badge key={m.id} variant="outline">
                        {m.label}
                      </Badge>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="warranty">
                <AccordionTrigger>{t("accordions.warrantyTitle")}</AccordionTrigger>
                <AccordionContent>
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-electric-indigo" />
                    <span>{t("accordions.warrantyBody")}</span>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together Cross-Sell Bundle */}
      {bundleProducts.length > 0 && (
        <section className="mt-12 rounded-2xl border border-electric-indigo/15 bg-gradient-to-br from-soft-lilac/45 via-white to-stitch-blue/5 p-6 shadow-xs sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-navy-dark sm:text-2xl">
                {t("bundle.title")}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("bundle.subtitle")}
              </p>
            </div>
            {bundleDiscount > 0 && (
              <Badge variant="pink" className="px-3 py-1 text-xs">
                {t("bundle.saveLabel", {
                  amount: formatPrice(bundleDiscount, locale),
                })}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-8">
              {/* Primary Product */}
              <div className="flex items-center gap-3 rounded-2xl border border-electric-indigo/30 bg-white p-4">
                <Checkbox checked disabled />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold text-foreground">
                    {product.name[locale]}
                  </p>
                  <p className="text-xs font-bold text-electric-indigo">
                    {formatPrice(product.price, locale)}
                  </p>
                </div>
              </div>

              {/* Companion Items */}
              {bundleProducts.map((item) => {
                const checked = selectedBundleIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-2xl border bg-white p-4 transition-colors",
                      checked
                        ? "border-stitch-blue/50"
                        : "border-border opacity-70"
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleBundleItem(item.id)}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-foreground">
                        {item.name[locale]}
                      </p>
                      <p className="text-xs font-bold text-stitch-blue">
                        {formatPrice(item.price, locale)}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Bundle Summary Action */}
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-border bg-white p-5 lg:col-span-4">
              <div className="flex w-full items-baseline justify-between">
                <span className="text-sm font-semibold text-muted-foreground">
                  {t("bundle.bundleTotal")}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold text-navy-dark">
                    {formatPrice(bundleFinalTotal, locale)}
                  </span>
                  {bundleDiscount > 0 && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatPrice(bundleRawTotal, locale)}
                    </span>
                  )}
                </div>
              </div>

              <Button
                size="lg"
                variant={bundleAdded ? "accent" : "default"}
                onClick={handleAddBundle}
                className="w-full"
              >
                {bundleAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{t("bundle.bundleAdded")}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>{t("bundle.addBundle")}</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
