"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  Kanban,
  Lock,
  Menu,
  PackageCheck,
  ShieldCheck,
  UserCog,
  Wrench,
  X,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type AdminRole = "manager" | "technician" | null;

export function AdminShell({ children }: { children: ReactNode }) {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const pathname = usePathname();

  const [role, setRole] = useState<AdminRole>("manager");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!role) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-dark text-white">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-navy-dark">
            {t("unlockTitle")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("unlockSubtitle")}
          </p>
          <div className="mt-6 space-y-3">
            <Button
              size="lg"
              onClick={() => setRole("manager")}
              className="w-full"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t("unlockManager")}</span>
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => setRole("technician")}
              className="w-full"
            >
              <Wrench className="h-4 w-4" />
              <span>{t("unlockTech")}</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/admin/crm", label: t("nav.crm"), icon: Kanban },
    { href: "/admin/inventory", label: t("nav.inventory"), icon: PackageCheck },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-navy-dark p-5 text-white">
      <div>
        {/* Brand */}
        <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-5">
          <div>
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              {tCommon("brandName")} CRM
            </span>
            <p className="text-xs text-slate-400">{t("brandRole")}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-stitch-blue text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Role & Storefront Footer */}
      <div className="space-y-3 border-t border-white/10 pt-5">
        <div className="rounded-xl bg-white/5 p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stitch-blue">
              {role === "manager" ? t("roleManager") : t("roleTech")}
            </span>
            <button
              type="button"
              onClick={() =>
                setRole((r) => (r === "manager" ? "technician" : "manager"))
              }
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-slate-300 hover:text-white"
            >
              <UserCog className="h-3.5 w-3.5" />
              <span>{t("switchRole")}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => setRole(null)}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-400 hover:text-hibiscus-pink"
          >
            <Lock className="h-3 w-3" />
            <span>{t("lockSession")}</span>
          </button>
        </div>

        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t("backToStore")}</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50">
      {/* Desktop Dark Navy Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-dark/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-x-hidden">
        <div className="flex items-center justify-between border-b border-border bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-1.5 text-xs font-bold text-navy-dark"
          >
            <Menu className="h-4 w-4" />
            <span>{t("brandRole")}</span>
          </button>
          <span className="rounded-full bg-soft-lilac px-2.5 py-0.5 text-xs font-bold text-electric-indigo">
            {role === "manager" ? t("roleManager") : t("roleTech")}
          </span>
        </div>

        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
