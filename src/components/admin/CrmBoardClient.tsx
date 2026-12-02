"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  DollarSign,
  GripVertical,
  MessageSquarePlus,
  Phone,
  User,
  Wrench,
} from "lucide-react";
import type { Locale } from "@/i18n/routing";
import {
  CRM_STAGES,
  INITIAL_CRM_TICKETS,
  type CrmStage,
  type CrmTicket,
} from "@/data/adminCrm";
import { PRODUCTS } from "@/data/products";
import { formatPrice } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function CrmBoardClient() {
  const locale = useLocale() as Locale;
  const t = useTranslations("admin");

  const [tickets, setTickets] = useState<CrmTicket[]>(INITIAL_CRM_TICKETS);
  const [draggedTicketId, setDraggedTicketId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<CrmStage | null>(null);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState("");

  const selectedTicket = useMemo(
    () => tickets.find((item) => item.ticketId === selectedTicketId) ?? null,
    [tickets, selectedTicketId]
  );

  const kpis = useMemo(() => {
    const revenueUsd = tickets.reduce((sum, item) => sum + item.estimateUsd, 0);
    const activeRepairs = tickets.filter(
      (item) => item.stage !== "completed"
    ).length;
    const pendingApprovals = tickets.filter(
      (item) => item.stage === "new-inquiries" || item.stage === "waiting-parts"
    ).length;
    const lowStock = PRODUCTS.filter((p) => p.stockCount <= 12).length;
    return { revenueUsd, activeRepairs, pendingApprovals, lowStock };
  }, [tickets]);

  const moveTicketToStage = (ticketId: string, nextStage: CrmStage) => {
    setTickets((prev) =>
      prev.map((item) =>
        item.ticketId === ticketId ? { ...item, stage: nextStage } : item
      )
    );
  };

  const handleAddNote = () => {
    if (!selectedTicket || !noteInput.trim()) return;
    const noteText = noteInput.trim();
    setTickets((prev) =>
      prev.map((item) =>
        item.ticketId === selectedTicket.ticketId
          ? { ...item, internalNotes: [...item.internalNotes, noteText] }
          : item
      )
    );
    setNoteInput("");
  };

  const handleNotifyCustomer = () => {
    if (!selectedTicket) return;
    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setTickets((prev) =>
      prev.map((item) =>
        item.ticketId === selectedTicket.ticketId
          ? { ...item, lastNotifiedAt: now }
          : item
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy-dark sm:text-3xl">
          {t("crmTitle")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("crmSubtitle")}
        </p>
      </div>

      {/* Top KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">
              {t("kpis.revenue")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-navy-dark">
            {formatPrice(kpis.revenueUsd + 1240, locale)}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">
              {t("kpis.activeRepairs")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-soft-lilac text-electric-indigo">
              <Wrench className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-navy-dark">
            {kpis.activeRepairs}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">
              {t("kpis.pendingApprovals")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stitch-blue/10 text-stitch-blue">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-navy-dark">
            {kpis.pendingApprovals}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">
              {t("kpis.lowStock")}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-hibiscus-pink/15 text-hibiscus-pink">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-hibiscus-pink">
            {kpis.lowStock}
          </p>
        </div>
      </div>

      {/* Interactive Drag-and-Drop / Click-to-Move Kanban Board */}
      <div className="overflow-x-auto pb-4">
        <div className="grid min-w-[1040px] grid-cols-5 gap-4">
          {CRM_STAGES.map((stage) => {
            const stageTickets = tickets.filter((item) => item.stage === stage);
            const isDropTarget = dragOverStage === stage;

            return (
              <div
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStage(null);
                  if (draggedTicketId) {
                    moveTicketToStage(draggedTicketId, stage);
                    setDraggedTicketId(null);
                  }
                }}
                className={cn(
                  "flex min-h-[420px] flex-col rounded-2xl border bg-slate-100/75 p-3 transition-colors",
                  isDropTarget
                    ? "border-stitch-blue bg-soft-lilac/40"
                    : "border-border"
                )}
              >
                {/* Column Header */}
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-navy-dark">
                    {t(`stages.${stage}`)}
                  </h2>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-electric-indigo shadow-2xs">
                    {stageTickets.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3">
                  {stageTickets.map((ticket) => (
                    <div
                      key={ticket.ticketId}
                      draggable
                      onDragStart={() => setDraggedTicketId(ticket.ticketId)}
                      onDragEnd={() => {
                        setDraggedTicketId(null);
                        setDragOverStage(null);
                      }}
                      onClick={() => setSelectedTicketId(ticket.ticketId)}
                      className="group cursor-pointer rounded-2xl border border-border bg-white p-3.5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-stitch-blue/50 hover:shadow-md"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-extrabold text-stitch-blue">
                          <GripVertical className="h-3.5 w-3.5 text-muted-foreground/60" />
                          {ticket.ticketId}
                        </span>
                        {ticket.priority === "urgent" && (
                          <Badge variant="pink" className="px-2 py-0 text-[10px]">
                            {t("urgent")}
                          </Badge>
                        )}
                      </div>

                      <h3 className="font-display text-sm font-bold text-navy-dark">
                        {ticket.deviceModel}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {ticket.issue[locale]}
                      </p>

                      <div className="mt-3 space-y-1 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1 font-medium text-foreground">
                            <User className="h-3 w-3 text-electric-indigo" />
                            {ticket.customerName}
                          </span>
                          <span className="font-bold text-navy-dark">
                            {formatPrice(ticket.estimateUsd, locale)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>
                            {t("techLabel")}: {ticket.assignedTech}
                          </span>
                          <span className="font-semibold text-stitch-blue">
                            {t("dueLabel")}: {ticket.dueCountdown}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ticket Detail & Notification Modal */}
      <Dialog
        open={Boolean(selectedTicket)}
        onOpenChange={(open) => !open && setSelectedTicketId(null)}
      >
        {selectedTicket && (
          <DialogContent>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-soft-lilac px-2.5 py-0.5 font-mono text-xs font-extrabold text-electric-indigo">
                  {selectedTicket.ticketId}
                </span>
                {selectedTicket.priority === "urgent" && (
                  <Badge variant="pink">{t("urgent")}</Badge>
                )}
              </div>
              <DialogTitle className="pt-1">
                {selectedTicket.deviceModel}
              </DialogTitle>
              <DialogDescription>
                {selectedTicket.issue[locale]} •{" "}
                {formatPrice(selectedTicket.estimateUsd, locale)}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5">
              {/* Customer Info */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3.5 text-xs">
                <div>
                  <span className="text-muted-foreground">
                    {t("modal.customer")}
                  </span>
                  <p className="font-bold text-foreground">
                    {selectedTicket.customerName}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 font-semibold text-electric-indigo">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{selectedTicket.customerPhone}</span>
                </div>
              </div>

              {/* Click-to-Move Stage Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">
                  {t("modal.stageLabel")}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CRM_STAGES.map((stage) => {
                    const active = selectedTicket.stage === stage;
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() =>
                          moveTicketToStage(selectedTicket.ticketId, stage)
                        }
                        className={cn(
                          "cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors",
                          active
                            ? "bg-electric-indigo text-white"
                            : "border border-border bg-white text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {t(`stages.${stage}`)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Internal Notes */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold text-foreground">
                  {t("modal.internalNotes")}
                </label>
                <ul className="max-h-32 space-y-1.5 overflow-y-auto rounded-xl border border-border bg-slate-50/70 p-3 text-xs">
                  {selectedTicket.internalNotes.map((note, idx) => (
                    <li key={idx} className="text-foreground/90">
                      • {note}
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder={t("modal.notePlaceholder")}
                    className="flex-1 rounded-xl border border-input px-3 py-2 text-xs outline-none focus:border-electric-indigo"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={handleAddNote}
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    <span>{t("modal.addNote")}</span>
                  </Button>
                </div>
              </div>

              {/* Trigger Customer Notification */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                {selectedTicket.lastNotifiedAt ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {t("modal.notifiedSuccess", {
                      time: selectedTicket.lastNotifiedAt,
                    })}
                  </span>
                ) : (
                  <span />
                )}
                <Button
                  type="button"
                  variant="accent"
                  onClick={handleNotifyCustomer}
                >
                  <Bell className="h-4 w-4" />
                  <span>{t("modal.notifyCustomer")}</span>
                </Button>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
