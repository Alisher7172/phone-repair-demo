"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Download,
  Minus,
  Package,
  Percent,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Trash2,
  Wrench,
} from "lucide-react";
import type { Locale } from "@/i18n/routing";
import {
  INITIAL_INVENTORY,
  type InventoryItem,
  type InventoryType,
} from "@/data/inventory";
import { formatPrice } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type AdminInventoryTab = "table" | "pos";

interface PosLineItem {
  id: string;
  sku: string;
  name: string;
  priceUsd: number;
  quantity: number;
}

export function InventoryPosClient() {
  const locale = useLocale() as Locale;
  const t = useTranslations("inventory");

  const [activeTab, setActiveTab] = useState<AdminInventoryTab>("table");
  const [inventory, setInventory] =
    useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | InventoryType>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Bulk price update modal state
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [percentChange, setPercentChange] = useState<string>("10");

  // POS state
  const [posItems, setPosItems] = useState<PosLineItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "cash">("card");
  const [completedReceiptId, setCompletedReceiptId] = useState<string | null>(
    null
  );

  const filteredInventory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.sku.toLowerCase().includes(q) ||
        item.name[locale].toLowerCase().includes(q)
      );
    });
  }, [inventory, typeFilter, searchQuery, locale]);

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = filteredInventory.map((i) => i.id);
    const allSelected = visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleApplyBulkPrice = () => {
    const pct = Number(percentChange);
    if (Number.isNaN(pct)) return;
    const factor = 1 + pct / 100;
    setInventory((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id)
          ? {
              ...item,
              priceUsd: Math.max(1, Math.round(item.priceUsd * factor)),
            }
          : item
      )
    );
    setBulkModalOpen(false);
    setSelectedIds([]);
  };

  const handleExportCsv = () => {
    const headers = ["SKU", "Name", "Type", "Category", "Stock", "PriceUSD"];
    const rows = filteredInventory.map((item) => [
      item.sku,
      `"${item.name[locale].replace(/"/g, '""')}"`,
      item.type,
      item.categoryLabel,
      String(item.stock),
      String(item.priceUsd),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `voltfix-inventory-${locale}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const addToPos = (item: InventoryItem) => {
    if (item.stock <= 0) return;
    setCompletedReceiptId(null);
    setPosItems((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        if (existing.quantity >= item.stock) return prev;
        return prev.map((p) =>
          p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          sku: item.sku,
          name: item.name[locale],
          priceUsd: item.priceUsd,
          quantity: 1,
        },
      ];
    });
  };

  const updatePosQty = (id: string, qty: number) => {
    if (qty <= 0) {
      setPosItems((prev) => prev.filter((p) => p.id !== id));
      return;
    }
    setPosItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, quantity: qty } : p))
    );
  };

  const posTotalUsd = posItems.reduce(
    (sum, item) => sum + item.priceUsd * item.quantity,
    0
  );

  const handleCompletePosSale = () => {
    if (posItems.length === 0) return;
    setInventory((prev) =>
      prev.map((inv) => {
        const sold = posItems.find((p) => p.id === inv.id);
        if (!sold) return inv;
        return { ...inv, stock: Math.max(0, inv.stock - sold.quantity) };
      })
    );
    const receipt = `POS-${Math.floor(10000 + Math.random() * 90000)}`;
    setCompletedReceiptId(receipt);
    setPosItems([]);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy-dark sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="flex rounded-2xl border border-border bg-white p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab("table")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "table"
                ? "bg-electric-indigo text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Package className="h-4 w-4" />
            <span>{t("tabs.table")}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pos")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "pos"
                ? "bg-electric-indigo text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ShoppingCart className="h-4 w-4" />
            <span>{t("tabs.pos")}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: INVENTORY DATA TABLE */}
      {activeTab === "table" && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4 shadow-2xs">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="h-9 w-full rounded-xl border border-input bg-white pl-9 pr-3 text-xs font-medium outline-none focus:border-electric-indigo"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(["all", "retail", "spare-part"] as const).map((typeKey) => (
                  <button
                    key={typeKey}
                    type="button"
                    onClick={() => setTypeFilter(typeKey)}
                    className={cn(
                      "cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                      typeFilter === typeKey
                        ? "bg-soft-lilac text-electric-indigo"
                        : "bg-muted/60 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t(`filters.${typeKey}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={selectedIds.length === 0}
                onClick={() => setBulkModalOpen(true)}
              >
                <Percent className="h-3.5 w-3.5" />
                <span>{t("bulkUpdate", { count: selectedIds.length })}</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportCsv}>
                <Download className="h-3.5 w-3.5" />
                <span>{t("exportCsv")}</span>
              </Button>
            </div>
          </div>

          {/* Data Table */}
          <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-2xs">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="w-10 px-4 py-3.5">
                    <Checkbox
                      checked={
                        filteredInventory.length > 0 &&
                        filteredInventory.every((i) =>
                          selectedIds.includes(i.id)
                        )
                      }
                      onCheckedChange={toggleSelectAllVisible}
                    />
                  </th>
                  <th className="px-4 py-3.5">{t("columns.sku")}</th>
                  <th className="px-4 py-3.5">{t("columns.name")}</th>
                  <th className="px-4 py-3.5">{t("columns.type")}</th>
                  <th className="px-4 py-3.5">{t("columns.stock")}</th>
                  <th className="px-4 py-3.5 text-right">
                    {t("columns.price")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {filteredInventory.map((item) => {
                  const pct = Math.min(
                    100,
                    Math.round((item.stock / item.maxStock) * 100)
                  );
                  const isLow = item.stock <= 10;
                  const checked = selectedIds.includes(item.id);

                  return (
                    <tr
                      key={item.id}
                      className={cn(
                        "transition-colors hover:bg-slate-50/70",
                        checked && "bg-soft-lilac/25"
                      )}
                    >
                      <td className="px-4 py-3.5">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleSelectRow(item.id)}
                        />
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-stitch-blue">
                        {item.sku}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-foreground">
                        {item.name[locale]}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            item.type === "retail" ? "blue" : "default"
                          }
                        >
                          {item.type === "retail" ? (
                            <Package className="mr-1 h-3 w-3" />
                          ) : (
                            <Wrench className="mr-1 h-3 w-3" />
                          )}
                          {t(`filters.${item.type}`)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="w-36 space-y-1">
                          <div className="flex justify-between text-[11px] font-bold">
                            <span
                              className={
                                isLow ? "text-hibiscus-pink" : "text-emerald-700"
                              }
                            >
                              {t("unitsLeft", { count: item.stock })}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                isLow ? "bg-hibiscus-pink" : "bg-emerald-500"
                              )}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-display font-extrabold text-navy-dark">
                        {formatPrice(item.priceUsd, locale)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: WALK-IN COUNTER POS */}
      {activeTab === "pos" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Quick Catalog Grid */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-navy-dark">
              {t("pos.catalogTitle")}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {inventory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.stock <= 0}
                  onClick={() => addToPos(item)}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-white p-4 text-left shadow-2xs transition-all hover:border-stitch-blue/50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <div className="min-w-0 pr-3">
                    <span className="font-mono text-[10px] font-bold text-stitch-blue">
                      {item.sku}
                    </span>
                    <p className="truncate font-display text-sm font-bold text-foreground">
                      {item.name[locale]}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t("unitsLeft", { count: item.stock })}
                    </p>
                  </div>
                  <span className="shrink-0 font-display text-base font-extrabold text-electric-indigo">
                    {formatPrice(item.priceUsd, locale)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Counter Receipt */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-border bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 border-b border-border pb-4">
                <Receipt className="h-5 w-5 text-electric-indigo" />
                <h2 className="font-display text-lg font-extrabold text-navy-dark">
                  {t("pos.receiptTitle")}
                </h2>
              </div>

              {completedReceiptId && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    {t("pos.saleCompleted", { receiptId: completedReceiptId })}
                  </span>
                </div>
              )}

              {posItems.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  {t("pos.emptyReceipt")}
                </p>
              ) : (
                <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
                  {posItems.map((line) => (
                    <li
                      key={line.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-slate-50/70 p-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-foreground">
                          {line.name}
                        </p>
                        <p className="text-muted-foreground">
                          {formatPrice(line.priceUsd, locale)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updatePosQty(line.id, line.quantity - 1)}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-border bg-white"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[1.25rem] text-center font-bold">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updatePosQty(line.id, line.quantity + 1)}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-border bg-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePosQty(line.id, 0)}
                          className="ml-1 cursor-pointer text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Payment Method */}
              <div className="mt-5 space-y-2 border-t border-border pt-4">
                <span className="text-xs font-bold text-foreground">
                  {t("pos.paymentMethod")}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold",
                      paymentMethod === "card"
                        ? "border-electric-indigo bg-soft-lilac text-electric-indigo"
                        : "border-border bg-white text-muted-foreground"
                    )}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>{t("pos.card")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold",
                      paymentMethod === "cash"
                        ? "border-electric-indigo bg-soft-lilac text-electric-indigo"
                        : "border-border bg-white text-muted-foreground"
                    )}
                  >
                    <Banknote className="h-4 w-4" />
                    <span>{t("pos.cash")}</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 flex items-baseline justify-between border-t border-border pt-4">
                <span className="text-sm font-bold text-navy-dark">
                  {t("pos.total")}
                </span>
                <span className="font-display text-2xl font-extrabold text-electric-indigo">
                  {formatPrice(posTotalUsd, locale)}
                </span>
              </div>

              <Button
                size="lg"
                disabled={posItems.length === 0}
                onClick={handleCompletePosSale}
                className="mt-4 w-full"
              >
                {t("pos.completeSale")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Price Update Modal */}
      <Dialog open={bulkModalOpen} onOpenChange={setBulkModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("bulkModal.title")}</DialogTitle>
            <DialogDescription>
              {t("bulkModal.subtitle", { count: selectedIds.length })}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-foreground">
                {t("bulkModal.percentLabel")}
              </label>
              <input
                type="number"
                value={percentChange}
                onChange={(e) => setPercentChange(e.target.value)}
                className="w-full rounded-xl border border-input px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-electric-indigo"
              />
            </div>

            <Button onClick={handleApplyBulkPrice} className="w-full">
              {t("bulkModal.apply")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
