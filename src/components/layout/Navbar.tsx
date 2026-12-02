"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Menu,
  ShoppingBag,
  Smartphone,
  Wrench,
  User,
  ShieldCheck,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";

export function Navbar() {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = useCartStore((state) => state.items);
  const toggleCart = useCartStore((state) => state.toggleOpen);
  const cartCount = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/shop", label: t("shop") },
    { href: "/repair", label: t("repair") },
    { href: "/track-repair", label: t("trackRepair") },
    { href: "/account", label: t("account") },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-electric-indigo to-stitch-blue text-white shadow-sm">
            <Smartphone className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-extrabold tracking-tight text-electric-indigo leading-none">
              {tCommon("brandName")}
            </span>
            <span className="hidden text-[11px] font-medium text-muted-foreground sm:block">
              {tCommon("brandTagline")}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-soft-lilac text-electric-indigo"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LocaleSwitcher />

          {/* Animated Cart Indicator */}
          <Button
            variant="outline"
            size="icon"
            onClick={toggleCart}
            aria-label={tCommon("itemsInCart", { count: cartCount })}
            className="relative rounded-xl border-border/80 bg-white hover:bg-soft-lilac/60 hover:text-electric-indigo"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-hibiscus-pink px-1 text-[11px] font-bold text-white shadow-sm transition-transform duration-200 animate-in zoom-in-75">
                {cartCount}
              </span>
            )}
          </Button>

          <Button
            asChild
            variant="default"
            size="sm"
            className="hidden sm:inline-flex"
          >
            <Link href="/repair">
              <Wrench className="h-4 w-4" />
              <span>{t("bookNow")}</span>
            </Link>
          </Button>

          {/* Mobile Sheet Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label={tCommon("openMenu")}
                className="lg:hidden rounded-xl"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" closeLabel={tCommon("closeMenu")}>
              <SheetHeader className="border-b border-border pb-4">
                <SheetTitle className="flex items-center gap-2.5 text-electric-indigo">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-electric-indigo to-stitch-blue text-white">
                    <Smartphone className="h-4 w-4" />
                  </div>
                  <span>{tCommon("brandName")}</span>
                </SheetTitle>
              </SheetHeader>

              <div className="mt-6 flex flex-col gap-2">
                {navLinks.map((link) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold transition-colors",
                          isActive
                            ? "bg-soft-lilac text-electric-indigo"
                            : "text-foreground hover:bg-muted"
                        )}
                      >
                        <span>{link.label}</span>
                      </Link>
                    </SheetClose>
                  );
                })}

                <SheetClose asChild>
                  <Link
                    href="/admin/crm"
                    className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <ShieldCheck className="h-4 w-4 text-stitch-blue" />
                    <span>{t("admin")}</span>
                  </Link>
                </SheetClose>
              </div>

              <div className="mt-8 flex flex-col gap-3 border-t border-border pt-6">
                <SheetClose asChild>
                  <Button asChild size="lg" className="w-full">
                    <Link href="/repair">
                      <Wrench className="h-4 w-4" />
                      <span>{t("bookNow")}</span>
                    </Link>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button asChild variant="secondary" size="lg" className="w-full">
                    <Link href="/account">
                      <User className="h-4 w-4" />
                      <span>{t("account")}</span>
                    </Link>
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
