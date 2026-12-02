"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Search,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Wrench,
} from "lucide-react";
import type { Locale } from "@/i18n/routing";
import {
  DEMO_TICKETS,
  REPAIR_STAGES,
  type RepairTicket,
} from "@/data/ticketsAndAccount";
import { useRepairWizardStore } from "@/store/useRepairWizardStore";
import { formatPrice } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function TrackRepairClient() {
  const locale = useLocale() as Locale;
  const t = useTranslations("trackRepair");
  const searchParams = useSearchParams();

  const wizardBookingRef = useRepairWizardStore((s) => s.bookingReference);
  const initialQuery = searchParams.get("ticket") ?? "VF-849201";

  const [query, setQuery] = useState(initialQuery);
  const [activeTicketId, setActiveTicketId] = useState(initialQuery);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const paramTicket = searchParams.get("ticket");
    if (paramTicket) {
      setQuery(paramTicket);
      setActiveTicketId(paramTicket);
    }
  }, [searchParams]);

  const activeTicket: RepairTicket | null = useMemo(() => {
    const normalized = activeTicketId.trim().toUpperCase();
    const found = DEMO_TICKETS.find((item) => item.ticketId === normalized);
    if (found) return found;

    if (wizardBookingRef && normalized === wizardBookingRef.toUpperCase()) {
      return {
        ticketId: wizardBookingRef,
        deviceName: "Booked Smartphone",
        issueSummary: {
          en: "Scheduled Studio Repair",
          ru: "Запланированный ремонт",
          uz: "Rejalashtirilgan ta'mirlash",
        },
        stage: "received",
        technician: "Intake Desk",
        updatedAt: "Just now",
        estimatedReady: "Same Day",
        totalUsd: 139,
        warrantyCode: `WRN-2026-${wizardBookingRef.replace("VF-", "")}`,
        notes: [
          {
            timestamp: "Now",
            author: "System",
            text: {
              en: "Booking confirmed and queued for bench intake.",
              ru: "Запись подтверждена и ожидает приёмки мастером.",
              uz: "Buyurtma tasdiqlandi va ustaxona navbatiga qo'shildi.",
            },
          },
        ],
      };
    }

    return null;
  }, [activeTicketId, wizardBookingRef]);

  const currentStageIndex = activeTicket
    ? REPAIR_STAGES.indexOf(activeTicket.stage)
    : -1;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setActiveTicketId(query.trim().toUpperCase());
  };

  const handleDownloadWarranty = () => {
    if (!activeTicket) return;
    const content = [
      "VOLTFIX STUDIO — 90-DAY REPAIR WARRANTY CERTIFICATE",
      "====================================================",
      `Ticket ID: ${activeTicket.ticketId}`,
      `Warranty Code: ${activeTicket.warrantyCode}`,
      `Device: ${activeTicket.deviceName}`,
      `Service: ${activeTicket.issueSummary[locale]}`,
      `Technician: ${activeTicket.technician}`,
      "Coverage: 90 days parts & labor warranty against manufacturing defects.",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeTicket.warrantyCode}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy-dark sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {t("subtitle")}
        </p>
      </div>

      {/* Search Card */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-xs sm:p-6">
        <form
          onSubmit={handleLookup}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="h-11 w-full rounded-xl border border-input bg-white pl-10 pr-4 text-sm font-semibold uppercase tracking-wide outline-none focus:border-electric-indigo focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <Button type="submit" size="lg" className="h-11 rounded-xl">
            {t("lookupButton")}
          </Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-muted-foreground">
            {t("sampleTickets")}
          </span>
          {DEMO_TICKETS.map((sample) => (
            <button
              key={sample.ticketId}
              type="button"
              onClick={() => {
                setQuery(sample.ticketId);
                setActiveTicketId(sample.ticketId);
              }}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 font-bold transition-colors",
                activeTicketId === sample.ticketId
                  ? "bg-electric-indigo text-white"
                  : "bg-soft-lilac text-electric-indigo hover:bg-electric-indigo/15"
              )}
            >
              {sample.ticketId}
            </button>
          ))}
        </div>
      </div>

      {/* Ticket Result */}
      {activeTicket ? (
        <div className="mt-8 space-y-6">
          {/* Interactive Status Stepper */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft-lilac text-electric-indigo">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-stitch-blue">
                    {activeTicket.ticketId}
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-navy-dark">
                    {activeTicket.deviceName}
                  </h2>
                </div>
              </div>

              <Badge
                variant={
                  activeTicket.stage === "ready" ? "success" : "default"
                }
                className="px-3.5 py-1 text-xs"
              >
                {t(`stages.${activeTicket.stage}`)}
              </Badge>
            </div>

            {/* 5-Stage Stepper */}
            <div className="overflow-x-auto pb-2">
              <div className="grid min-w-[540px] grid-cols-5 gap-2">
                {REPAIR_STAGES.map((stage, idx) => {
                  const completed = idx < currentStageIndex;
                  const current = idx === currentStageIndex;
                  return (
                    <div
                      key={stage}
                      className={cn(
                        "relative flex flex-col items-center rounded-2xl border p-3 text-center transition-all",
                        current &&
                          "border-electric-indigo bg-soft-lilac/60 ring-2 ring-electric-indigo/15",
                        completed && "border-emerald-200 bg-emerald-50/70",
                        !current && !completed && "border-border bg-slate-50/60 opacity-60"
                      )}
                    >
                      <div
                        className={cn(
                          "mb-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold",
                          current && "bg-electric-indigo text-white",
                          completed && "bg-emerald-500 text-white",
                          !current && !completed && "bg-muted text-muted-foreground"
                        )}
                      >
                        {completed ? (
                          <Check className="h-4 w-4" />
                        ) : current ? (
                          <Wrench className="h-4 w-4" />
                        ) : (
                          idx + 1
                        )}
                      </div>
                      <span
                        className={cn(
                          "text-xs font-bold",
                          current && "text-electric-indigo",
                          completed && "text-emerald-700"
                        )}
                      >
                        {t(`stages.${stage}`)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Metadata Grid */}
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-6 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t("deviceLabel")}
                </dt>
                <dd className="mt-0.5 font-bold text-foreground">
                  {activeTicket.issueSummary[locale]}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t("technicianLabel")}
                </dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-bold text-foreground">
                  <UserCheck className="h-4 w-4 text-stitch-blue" />
                  <span>{activeTicket.technician}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t("etaLabel")}
                </dt>
                <dd className="mt-0.5 font-bold text-electric-indigo">
                  {activeTicket.estimatedReady}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t("totalLabel")}
                </dt>
                <dd className="mt-0.5 font-display text-lg font-extrabold text-navy-dark">
                  {formatPrice(activeTicket.totalUsd, locale)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Technician Notes + Warranty Download */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-border bg-white p-6 shadow-xs lg:col-span-8">
              <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-navy-dark">
                <ClipboardCheck className="h-5 w-5 text-stitch-blue" />
                <span>{t("notesTitle")}</span>
              </h3>
              <div className="space-y-4">
                {activeTicket.notes.map((note, idx) => (
                  <div
                    key={idx}
                    className="flex gap-3 rounded-xl border border-border/70 bg-slate-50/70 p-3.5"
                  >
                    <span className="shrink-0 rounded-lg bg-soft-lilac px-2 py-1 text-[11px] font-bold text-electric-indigo h-fit">
                      {note.timestamp}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        {note.author}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {note.text[locale]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-electric-indigo/20 bg-gradient-to-br from-soft-lilac/60 to-white p-6 shadow-xs lg:col-span-4">
              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-electric-indigo text-white">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <p className="font-mono text-xs font-bold text-electric-indigo">
                  {activeTicket.warrantyCode}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {activeTicket.issueSummary[locale]}
                </p>
              </div>

              <div className="mt-6 space-y-2.5">
                {downloaded && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{t("warrantyDownloaded")}</span>
                  </div>
                )}
                <Button
                  onClick={handleDownloadWarranty}
                  className="w-full rounded-xl"
                >
                  <Download className="h-4 w-4" />
                  <span>{t("downloadWarranty")}</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-white p-12 text-center">
          <h2 className="font-display text-lg font-bold text-foreground">
            {t("notFoundTitle")}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("notFoundSubtitle")}
          </p>
        </div>
      )}
    </div>
  );
}
