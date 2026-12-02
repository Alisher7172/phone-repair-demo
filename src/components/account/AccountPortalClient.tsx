"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  BatteryCharging,
  LogIn,
  LogOut,
  Package,
  ShieldCheck,
  Smartphone,
  User,
  Wrench,
} from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import {
  DEMO_GARAGE_DEVICES,
  DEMO_ORDERS,
  DEMO_TICKETS,
} from "@/data/ticketsAndAccount";
import { formatPrice } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type AccountTab = "orders" | "tickets" | "garage";

export function AccountPortalClient() {
  const locale = useLocale() as Locale;
  const t = useTranslations("account");
  const tTrack = useTranslations("trackRepair");

  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [activeTab, setActiveTab] = useState<AccountTab>("orders");

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-lilac text-electric-indigo">
            <User className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-navy-dark">
            {t("signInTitle")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("signInSubtitle")}
          </p>
          <Button
            size="lg"
            onClick={() => setIsAuthenticated(true)}
            className="mt-6 w-full"
          >
            <LogIn className="h-4 w-4" />
            <span>{t("signInButton")}</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Profile Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-electric-indigo to-stitch-blue font-display text-xl font-extrabold text-white">
            AM
          </div>
          <div>
            <span className="text-xs font-semibold text-muted-foreground">
              {t("signedInAs")}
            </span>
            <h1 className="font-display text-2xl font-extrabold text-navy-dark">
              Alex Mercer
            </h1>
            <p className="text-xs font-medium text-stitch-blue">
              alex.mercer@voltfix.demo
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsAuthenticated(false)}
          className="rounded-xl"
        >
          <LogOut className="h-4 w-4" />
          <span>{t("signOut")}</span>
        </Button>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            { id: "orders", icon: Package },
            { id: "tickets", icon: Wrench },
            { id: "garage", icon: Smartphone },
          ] as { id: AccountTab; icon: typeof Package }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all",
                active
                  ? "bg-electric-indigo text-white shadow-sm"
                  : "border border-border bg-white text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{t(`tabs.${tab.id}`)}</span>
            </button>
          );
        })}
      </div>

      {/* Order History */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {DEMO_ORDERS.map((order) => {
            const statusVariant =
              order.status === "delivered"
                ? "success"
                : order.status === "shipped"
                ? "blue"
                : "default";

            return (
              <div
                key={order.orderId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-extrabold text-electric-indigo">
                      {order.orderId}
                    </span>
                    <Badge variant={statusVariant}>
                      {t(`orderStatus.${order.status}`)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {order.date}
                    </span>
                  </div>
                  <p className="font-display text-base font-bold text-foreground">
                    {order.summary[locale]}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("itemsCount", { count: order.itemsCount })}
                  </p>
                </div>

                <div className="font-display text-xl font-extrabold text-navy-dark">
                  {formatPrice(order.totalUsd, locale)}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Active Repair Tickets */}
      {activeTab === "tickets" && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {DEMO_TICKETS.map((ticket) => (
            <div
              key={ticket.ticketId}
              className="flex flex-col justify-between rounded-2xl border border-border bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-stitch-blue">
                    {ticket.ticketId}
                  </span>
                  <Badge
                    variant={ticket.stage === "ready" ? "success" : "default"}
                  >
                    {tTrack(`stages.${ticket.stage}`)}
                  </Badge>
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-navy-dark">
                  {ticket.deviceName}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {ticket.issueSummary[locale]}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <span className="font-display text-base font-extrabold text-navy-dark">
                  {formatPrice(ticket.totalUsd, locale)}
                </span>
                <Button asChild size="sm" variant="secondary">
                  <Link href={`/track-repair?ticket=${ticket.ticketId}`}>
                    {t("trackLive")}
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* My Garage */}
      {activeTab === "garage" && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {DEMO_GARAGE_DEVICES.map((device) => (
            <div
              key={device.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft-lilac text-electric-indigo">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <Badge variant={device.warrantyActive ? "success" : "outline"}>
                    <ShieldCheck className="mr-1 h-3 w-3" />
                    {device.warrantyActive
                      ? t("warrantyActive")
                      : t("warrantyExpired")}
                  </Badge>
                </div>

                <span className="text-xs font-bold uppercase tracking-wider text-stitch-blue">
                  {device.nickname}
                </span>
                <h2 className="mt-0.5 font-display text-lg font-bold text-navy-dark">
                  {device.modelName}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("imeiLabel", { last4: device.imeiLast4 })}
                </p>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <BatteryCharging className="h-3.5 w-3.5 text-emerald-600" />
                      {t("batteryHealth", { percent: device.batteryHealth })}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-electric-indigo to-emerald-500"
                      style={{ width: `${device.batteryHealth}%` }}
                    />
                  </div>
                </div>
              </div>

              <Button asChild variant="outline" size="sm" className="mt-5 w-full">
                <Link href="/repair">
                  <Wrench className="h-3.5 w-3.5" />
                  <span>{t("bookRepair")}</span>
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
