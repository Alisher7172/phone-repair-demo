"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  BatteryCharging,
  Check,
  Headphones,
  Shield,
  ShoppingBag,
  Smartphone,
  Star,
  Zap,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Product, ProductCategory } from "@/types/catalog";
import { COLOR_OPTIONS } from "@/data/products";
import { useCartStore } from "@/store/useCartStore";
import { formatPrice } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function CategoryIllustration({ category }: { category: ProductCategory }) {
  switch (category) {
    case "cases":
      return <Smartphone className="h-14 w-14 text-electric-indigo" />;
    case "chargers":
      return <Zap className="h-14 w-14 text-stitch-blue" />;
    case "screen-protectors":
      return <Shield className="h-14 w-14 text-electric-indigo" />;
    case "power-banks":
      return <BatteryCharging className="h-14 w-14 text-hibiscus-pink" />;
    case "audio":
      return <Headphones className="h-14 w-14 text-stitch-blue" />;
  }
}

export function ProductCard({ product }: { product: Product }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("shop");
  const addItem = useCartStore((state) => state.addItem);
  const [justAdded, setJustAdded] = useState(false);

  const badgeVariant =
    product.badge === "sale"
      ? "pink"
      : product.badge === "new"
      ? "blue"
      : product.badge === "magsafe"
      ? "default"
      : "success";

  const handleQuickAdd = () => {
    if (!product.inStock) return;
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name[locale],
      price: product.price,
      image: `/images/products/${product.slug}.png`,
      variant: product.colors[0],
      model: product.models[0],
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-border bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-stitch-blue/40 hover:shadow-lg">
      <div>
        {/* Visual Preview Area */}
        <Link
          href={`/product/${product.slug}`}
          className="relative mb-4 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-soft-lilac/70 via-slate-50 to-stitch-blue/10 p-6"
        >
          {product.badge && (
            <Badge
              variant={badgeVariant}
              className="absolute left-3 top-3 shadow-2xs"
            >
              {t(`badges.${product.badge}`)}
            </Badge>
          )}
          {!product.inStock && (
            <Badge
              variant="outline"
              className="absolute right-3 top-3 bg-white/90 text-muted-foreground"
            >
              {t("outOfStock")}
            </Badge>
          )}
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/85 shadow-sm transition-transform duration-300 group-hover:scale-105">
            <CategoryIllustration category={product.category} />
          </div>
        </Link>

        {/* Category + Rating */}
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stitch-blue">
            {t(`categories.${product.category}`)}
          </span>
          <div className="flex items-center gap-1 text-xs font-semibold text-foreground">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">
              {t("reviews", { count: product.reviewCount })}
            </span>
          </div>
        </div>

        {/* Title & Subtitle */}
        <Link href={`/product/${product.slug}`} className="block">
          <h3 className="font-display text-base font-bold leading-snug text-foreground transition-colors group-hover:text-electric-indigo">
            {product.name[locale]}
          </h3>
        </Link>
        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
          {product.subtitle[locale]}
        </p>

        {/* Color Dots */}
        <div className="mt-3 flex items-center gap-1.5">
          {product.colors.map((colorKey) => {
            const hex =
              COLOR_OPTIONS.find((c) => c.key === colorKey)?.hex ?? "#1E293B";
            return (
              <span
                key={colorKey}
                title={t(`colors.${colorKey}`)}
                className="h-3.5 w-3.5 rounded-full border border-border/80"
                style={{ backgroundColor: hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Price & Quick Add */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3.5">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-lg font-extrabold text-navy-dark">
            {formatPrice(product.price, locale)}
          </span>
          {product.compareAtPrice && (
            <span className="text-xs font-medium text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice, locale)}
            </span>
          )}
        </div>

        <Button
          size="sm"
          variant={justAdded ? "accent" : "default"}
          disabled={!product.inStock}
          onClick={handleQuickAdd}
          className={cn(
            "min-w-[112px] rounded-xl",
            justAdded && "bg-emerald-600 hover:bg-emerald-600"
          )}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>{t("addedToCart")}</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>
                {product.inStock ? t("addToCart") : t("outOfStock")}
              </span>
            </>
          )}
        </Button>
      </div>
    </article>
  );
}
