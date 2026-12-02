"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { useCartStore } from "@/store/useCartStore";
import {
  formatPrice,
  FREE_SHIPPING_THRESHOLD_USD,
} from "@/lib/currency";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function CartDrawer() {
  const locale = useLocale() as Locale;
  const t = useTranslations("cart");
  const tCommon = useTranslations("common");
  const tShop = useTranslations("shop");

  const [mounted, setMounted] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  const items = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isOpen);
  const setOpen = useCartStore((s) => s.setOpen);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalItems = mounted
    ? items.reduce((sum, i) => sum + i.quantity, 0)
    : 0;
  const subtotalUsd = mounted
    ? items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    : 0;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_USD - subtotalUsd
  );
  const shippingProgress = Math.min(
    100,
    Math.round((subtotalUsd / FREE_SHIPPING_THRESHOLD_USD) * 100)
  );
  const unlockedFreeShipping = subtotalUsd >= FREE_SHIPPING_THRESHOLD_USD;

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => setCheckedOut(false), 3500);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        closeLabel={tCommon("closeMenu")}
        className="flex w-full flex-col p-0 sm:max-w-md"
      >
        {/* Header */}
        <SheetHeader className="border-b border-border px-6 py-5">
          <div className="flex items-center justify-between pr-8">
            <SheetTitle className="flex items-center gap-2.5 font-display text-xl font-extrabold text-navy-dark">
              <ShoppingBag className="h-5 w-5 text-electric-indigo" />
              <span>{t("title")}</span>
            </SheetTitle>
            <span className="rounded-full bg-soft-lilac px-3 py-1 text-xs font-bold text-electric-indigo">
              {t("itemCount", { count: totalItems })}
            </span>
          </div>
        </SheetHeader>

        {/* Free Shipping Threshold Bar */}
        {mounted && items.length > 0 && (
          <div className="border-b border-border bg-soft-lilac/35 px-6 py-3.5">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-navy-dark">
              <Truck
                className={
                  unlockedFreeShipping
                    ? "h-4 w-4 text-emerald-600"
                    : "h-4 w-4 text-stitch-blue"
                }
              />
              <span>
                {unlockedFreeShipping
                  ? t("freeShippingUnlocked")
                  : t("freeShippingRemaining", {
                      amount: formatPrice(remainingForFreeShipping, locale),
                    })}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-electric-indigo via-stitch-blue to-hibiscus-pink transition-all duration-300"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Line Items or Empty State */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!mounted || items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-soft-lilac text-electric-indigo">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground">
                {t("emptyTitle")}
              </h3>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                {t("emptySubtitle")}
              </p>
              <SheetClose asChild>
                <Button asChild className="mt-6">
                  <Link href="/shop">{t("browseShop")}</Link>
                </Button>
              </SheetClose>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const key = `${item.id}-${item.variant ?? ""}-${item.model ?? ""}`;
                return (
                  <li
                    key={key}
                    className="flex gap-3.5 rounded-2xl border border-border bg-white p-3.5 shadow-2xs"
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-soft-lilac/60 text-electric-indigo">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={() => setOpen(false)}
                            className="font-display text-sm font-bold leading-snug text-foreground hover:text-electric-indigo"
                          >
                            {item.name}
                          </Link>
                          <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-medium text-muted-foreground">
                            {item.model && (
                              <span className="rounded-md bg-muted px-1.5 py-0.5">
                                {item.model}
                              </span>
                            )}
                            {item.variant && (
                              <span className="rounded-md bg-soft-lilac/70 px-1.5 py-0.5 text-electric-indigo">
                                {tShop(`colors.${item.variant}`)}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeItem(item.id, item.variant, item.model)
                          }
                          aria-label={t("removeItem")}
                          className="cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        {/* Quantity Stepper */}
                        <div className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-0.5">
                          <button
                            type="button"
                            aria-label={t("decreaseQty")}
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity - 1,
                                item.variant,
                                item.model
                              )
                            }
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-foreground hover:bg-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[1.75rem] text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={t("increaseQty")}
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity + 1,
                                item.variant,
                                item.model
                              )
                            }
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-foreground hover:bg-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-display text-sm font-extrabold text-navy-dark">
                          {formatPrice(item.price * item.quantity, locale)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Summary */}
        {mounted && items.length > 0 && (
          <div className="border-t border-border bg-white px-6 py-5 space-y-4">
            {checkedOut && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{t("checkoutNotice")}</span>
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>{t("shipping")}</span>
                <span className="font-semibold text-emerald-600">
                  {unlockedFreeShipping
                    ? t("shippingFree")
                    : t("shippingCalculated")}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 text-base font-extrabold text-navy-dark">
                <span>{t("subtotal")}</span>
                <span className="font-display text-xl">
                  {formatPrice(subtotalUsd, locale)}
                </span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={clearCart}
                className="rounded-xl text-xs"
              >
                {t("clearCart")}
              </Button>
              <Button
                size="lg"
                onClick={handleCheckout}
                className="flex-1 rounded-xl"
              >
                {t("checkout")}
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
