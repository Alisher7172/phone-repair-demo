"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Package,
  ShieldCheck,
  Smartphone,
  Store,
  Wrench,
} from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import {
  calculateRepairEstimate,
  REPAIR_BRANDS,
  REPAIR_ISSUES,
  REPAIR_MODELS,
  TIME_SLOTS,
} from "@/data/repairs";
import type { CustomerIntakeData, FulfillmentMode } from "@/types/repair";
import {
  useRepairWizardStore,
  type WizardStep,
} from "@/store/useRepairWizardStore";
import { formatPrice } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

function getUpcomingDays(count: number, locale: Locale) {
  const days: { iso: string; dayName: string; dayNum: string; month: string }[] =
    [];
  const intlLocale = locale === "uz" ? "uz-UZ" : locale === "ru" ? "ru-RU" : "en-US";
  for (let i = 1; i <= count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().split("T")[0] ?? "";
    days.push({
      iso,
      dayName: new Intl.DateTimeFormat(intlLocale, { weekday: "short" }).format(d),
      dayNum: new Intl.DateTimeFormat(intlLocale, { day: "numeric" }).format(d),
      month: new Intl.DateTimeFormat(intlLocale, { month: "short" }).format(d),
    });
  }
  return days;
}

export function RepairWizardClient() {
  const locale = useLocale() as Locale;
  const t = useTranslations("repair");

  const {
    step,
    brandId,
    modelId,
    selectedIssues,
    fulfillmentMode,
    selectedDate,
    selectedSlot,
    bookingReference,
    setStep,
    selectBrand,
    selectModel,
    toggleIssue,
    setFulfillmentMode,
    setDate,
    setSlot,
    confirmBooking,
    resetWizard,
  } = useRepairWizardStore();

  const [formValues, setFormValues] = useState<CustomerIntakeData>({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
    acceptTerms: false,
  });
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof CustomerIntakeData, string>>
  >({});

  const upcomingDays = useMemo(() => getUpcomingDays(7, locale), [locale]);

  const brandModels = useMemo(
    () => REPAIR_MODELS.filter((m) => m.brandId === brandId),
    [brandId]
  );

  const selectedModel = useMemo(
    () => REPAIR_MODELS.find((m) => m.id === modelId) ?? null,
    [modelId]
  );

  const estimate = useMemo(
    () => calculateRepairEstimate(modelId, selectedIssues, fulfillmentMode),
    [modelId, selectedIssues, fulfillmentMode]
  );

  const canProceed =
    (step === 1 && Boolean(modelId)) ||
    (step === 2 && selectedIssues.length > 0) ||
    step === 3 ||
    (step === 4 && Boolean(selectedDate && selectedSlot));

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();

    const schema = z
      .object({
        fullName: z.string().trim().min(2, t("validation.nameMin")),
        phone: z.string().trim().min(7, t("validation.phoneMin")),
        email: z.string().trim().email(t("validation.emailInvalid")),
        address: z.string().trim(),
        notes: z.string().trim(),
        acceptTerms: z
          .boolean()
          .refine((val) => val === true, t("validation.termsRequired")),
      })
      .superRefine((data, ctx) => {
        if (fulfillmentMode !== "drop-off" && data.address.length < 5) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["address"],
            message: t("validation.addressRequired"),
          });
        }
      });

    const parsed = schema.safeParse(formValues);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof CustomerIntakeData, string>> = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof CustomerIntakeData | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      });
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    confirmBooking(parsed.data);
  };

  if (step === 6 && bookingReference) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-lg sm:p-12">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <Badge variant="success" className="mb-3 px-3 py-1">
            {t("confirmation.badge")}
          </Badge>
          <h1 className="font-display text-3xl font-extrabold text-navy-dark">
            {t("confirmation.title")}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            {t("confirmation.subtitle")}
          </p>

          <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-electric-indigo/20 bg-soft-lilac/50 p-5">
            <span className="text-xs font-bold uppercase tracking-wider text-electric-indigo">
              {t("confirmation.referenceLabel")}
            </span>
            <p className="mt-1 font-display text-3xl font-extrabold tracking-wide text-navy-dark">
              {bookingReference}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-border bg-slate-50/70 p-5 text-left text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-muted-foreground">
                {t("summary.device")}
              </span>
              <p className="font-bold text-foreground">
                {selectedModel?.name ?? "—"}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">
                {t("summary.mode")}
              </span>
              <p className="font-bold text-foreground">
                {t(`modes.${fulfillmentMode}.title`)}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">
                {t("summary.schedule")}
              </span>
              <p className="font-bold text-foreground">
                {selectedDate} • {selectedSlot}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">
                {t("summary.estimatedTotal")}
              </span>
              <p className="font-display text-lg font-extrabold text-electric-indigo">
                {formatPrice(estimate.totalUsd, locale)}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg">
              <Link href={`/track-repair?ticket=${bookingReference}`}>
                {t("confirmation.trackCta")}
              </Link>
            </Button>
            <Button variant="outline" size="lg" onClick={resetWizard}>
              {t("confirmation.bookAnother")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy-dark sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {t("subtitle")}
        </p>
      </div>

      {/* 5-Step Progress Stepper */}
      <div className="mb-8 overflow-x-auto pb-2">
        <div className="flex min-w-[540px] items-center justify-between gap-2 rounded-2xl border border-border bg-white p-3 shadow-2xs">
          {([1, 2, 3, 4, 5] as WizardStep[]).map((num) => {
            const isActive = step === num;
            const isCompleted = step > num;
            return (
              <button
                key={num}
                type="button"
                disabled={num > step}
                onClick={() => num < step && setStep(num)}
                className={cn(
                  "flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all",
                  isActive && "bg-soft-lilac text-electric-indigo",
                  isCompleted && "cursor-pointer text-emerald-700 hover:bg-emerald-50",
                  !isActive && !isCompleted && "text-muted-foreground opacity-70"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold",
                    isActive && "bg-electric-indigo text-white",
                    isCompleted && "bg-emerald-500 text-white",
                    !isActive && !isCompleted && "bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : num}
                </span>
                <span className="text-xs font-bold sm:text-sm">
                  {t(`steps.${num}`)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Wizard Step Content + Live Estimate Summary */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-xs sm:p-8">
            {/* STEP 1: Brand & Model Grid */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-navy-dark">
                    {t("step1Title")}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("step1Subtitle")}
                  </p>
                </div>

                {/* Brand Pills */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {REPAIR_BRANDS.map((brand) => {
                    const active = brandId === brand.id;
                    return (
                      <button
                        key={brand.id}
                        type="button"
                        onClick={() => selectBrand(brand.id)}
                        className={cn(
                          "cursor-pointer rounded-2xl border p-4 text-left transition-all",
                          active
                            ? "border-electric-indigo bg-soft-lilac/60 ring-2 ring-electric-indigo/20"
                            : "border-border bg-white hover:border-stitch-blue/50"
                        )}
                      >
                        <p className="font-display text-base font-bold text-navy-dark">
                          {brand.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {brand.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Model Visual Grid */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {brandModels.map((model) => {
                    const active = modelId === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() => selectModel(model.id)}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition-all",
                          active
                            ? "border-electric-indigo bg-electric-indigo text-white shadow-md"
                            : "border-border bg-white hover:border-stitch-blue/50"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                            active
                              ? "bg-white/20 text-white"
                              : "bg-soft-lilac text-electric-indigo"
                          )}
                        >
                          <Smartphone className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-display text-sm font-bold">
                            {model.name}
                          </p>
                          <p
                            className={cn(
                              "text-xs",
                              active ? "text-white/80" : "text-muted-foreground"
                            )}
                          >
                            {model.year}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2: Diagnostic Issue Picker */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-navy-dark">
                    {t("step2Title")}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("step2Subtitle")}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {REPAIR_ISSUES.map((issue) => {
                    const active = selectedIssues.includes(issue.id);
                    const multiplier = selectedModel?.priceMultiplier ?? 1;
                    const priceUsd = Math.round(issue.basePriceUsd * multiplier);

                    return (
                      <button
                        key={issue.id}
                        type="button"
                        onClick={() => toggleIssue(issue.id)}
                        className={cn(
                          "flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all",
                          active
                            ? "border-electric-indigo bg-soft-lilac/45 ring-2 ring-electric-indigo/20"
                            : "border-border bg-white hover:border-stitch-blue/50"
                        )}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-display text-base font-bold text-navy-dark">
                              {issue.title[locale]}
                            </span>
                            <span
                              className={cn(
                                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                                active
                                  ? "border-electric-indigo bg-electric-indigo text-white"
                                  : "border-border bg-white"
                              )}
                            >
                              {active && <Check className="h-3.5 w-3.5" />}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                            {issue.description[locale]}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-stitch-blue">
                            <Clock className="h-3.5 w-3.5" />
                            {t("minutes", { min: issue.turnaroundMinutes })}
                          </span>
                          <span className="font-display text-base font-extrabold text-navy-dark">
                            {formatPrice(priceUsd, locale)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3: Fulfillment Mode Selector */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-navy-dark">
                    {t("step3Title")}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("step3Subtitle")}
                  </p>
                </div>

                <div className="space-y-4">
                  {(
                    [
                      { id: "drop-off", icon: Store, fee: 0 },
                      { id: "mail-in", icon: Package, fee: 0 },
                      { id: "on-site", icon: Car, fee: 19 },
                    ] as { id: FulfillmentMode; icon: typeof Store; fee: number }[]
                  ).map((mode) => {
                    const Icon = mode.icon;
                    const active = fulfillmentMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setFulfillmentMode(mode.id)}
                        className={cn(
                          "flex w-full cursor-pointer items-start gap-4 rounded-2xl border p-5 text-left transition-all",
                          active
                            ? "border-electric-indigo bg-soft-lilac/50 ring-2 ring-electric-indigo/20"
                            : "border-border bg-white hover:border-stitch-blue/50"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
                            active
                              ? "bg-electric-indigo text-white"
                              : "bg-soft-lilac text-electric-indigo"
                          )}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-base font-bold text-navy-dark">
                              {t(`modes.${mode.id}.title`)}
                            </h3>
                            <Badge variant={mode.fee === 0 ? "success" : "blue"}>
                              {mode.fee === 0
                                ? t("free")
                                : `+${formatPrice(mode.fee, locale)}`}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {t(`modes.${mode.id}.desc`)}
                          </p>
                          <p className="mt-2 text-xs font-bold text-stitch-blue">
                            {t(`modes.${mode.id}.eta`)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 4: Live Calendar & Time Slots */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-navy-dark">
                    {t("step4Title")}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("step4Subtitle")}
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <Calendar className="h-4 w-4 text-stitch-blue" />
                    <span>{t("selectDate")}</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-7">
                    {upcomingDays.map((day) => {
                      const active = selectedDate === day.iso;
                      return (
                        <button
                          key={day.iso}
                          type="button"
                          onClick={() => setDate(day.iso)}
                          className={cn(
                            "flex cursor-pointer flex-col items-center rounded-2xl border p-3 transition-all",
                            active
                              ? "border-electric-indigo bg-electric-indigo text-white shadow-sm"
                              : "border-border bg-white hover:border-stitch-blue/50"
                          )}
                        >
                          <span
                            className={cn(
                              "text-[11px] font-semibold uppercase",
                              active ? "text-white/80" : "text-muted-foreground"
                            )}
                          >
                            {day.dayName}
                          </span>
                          <span className="mt-0.5 font-display text-lg font-extrabold">
                            {day.dayNum}
                          </span>
                          <span
                            className={cn(
                              "text-[11px]",
                              active ? "text-white/80" : "text-muted-foreground"
                            )}
                          >
                            {day.month}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <Clock className="h-4 w-4 text-stitch-blue" />
                    <span>{t("selectSlot")}</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {TIME_SLOTS.map((slot) => {
                      const active = selectedSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSlot(slot.id)}
                          className={cn(
                            "flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-45",
                            active
                              ? "border-electric-indigo bg-soft-lilac text-electric-indigo ring-2 ring-electric-indigo/20"
                              : "border-border bg-white hover:border-stitch-blue/50"
                          )}
                        >
                          <span>{slot.label}</span>
                          {!slot.available && (
                            <span className="text-[10px] font-bold uppercase text-hibiscus-pink">
                              {t("slotBooked")}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: Customer Intake Form with Zod Validation */}
            {step === 5 && (
              <form
                id="repair-intake-form"
                onSubmit={handleSubmitForm}
                className="space-y-5"
                noValidate
              >
                <div>
                  <h2 className="font-display text-xl font-extrabold text-navy-dark">
                    {t("step5Title")}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("step5Subtitle")}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-foreground">
                      {t("form.fullName")}
                    </label>
                    <input
                      type="text"
                      value={formValues.fullName}
                      onChange={(e) =>
                        setFormValues((v) => ({ ...v, fullName: e.target.value }))
                      }
                      placeholder={t("form.fullNamePlaceholder")}
                      className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm outline-none focus:border-electric-indigo focus:ring-2 focus:ring-ring/20"
                    />
                    {formErrors.fullName && (
                      <p className="mt-1 text-xs font-medium text-destructive">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-foreground">
                      {t("form.phone")}
                    </label>
                    <input
                      type="tel"
                      value={formValues.phone}
                      onChange={(e) =>
                        setFormValues((v) => ({ ...v, phone: e.target.value }))
                      }
                      placeholder={t("form.phonePlaceholder")}
                      className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm outline-none focus:border-electric-indigo focus:ring-2 focus:ring-ring/20"
                    />
                    {formErrors.phone && (
                      <p className="mt-1 text-xs font-medium text-destructive">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-foreground">
                    {t("form.email")}
                  </label>
                  <input
                    type="email"
                    value={formValues.email}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, email: e.target.value }))
                    }
                    placeholder={t("form.emailPlaceholder")}
                    className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm outline-none focus:border-electric-indigo focus:ring-2 focus:ring-ring/20"
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-xs font-medium text-destructive">
                      {formErrors.email}
                    </p>
                  )}
                </div>

                {fulfillmentMode !== "drop-off" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-foreground">
                      {t("form.address")}
                    </label>
                    <input
                      type="text"
                      value={formValues.address}
                      onChange={(e) =>
                        setFormValues((v) => ({ ...v, address: e.target.value }))
                      }
                      placeholder={t("form.addressPlaceholder")}
                      className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm outline-none focus:border-electric-indigo focus:ring-2 focus:ring-ring/20"
                    />
                    {formErrors.address && (
                      <p className="mt-1 text-xs font-medium text-destructive">
                        {formErrors.address}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-foreground">
                    {t("form.notes")}
                  </label>
                  <textarea
                    rows={3}
                    value={formValues.notes}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, notes: e.target.value }))
                    }
                    placeholder={t("form.notesPlaceholder")}
                    className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm outline-none focus:border-electric-indigo focus:ring-2 focus:ring-ring/20"
                  />
                </div>

                <div>
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs text-muted-foreground">
                    <Checkbox
                      checked={formValues.acceptTerms}
                      onCheckedChange={(checked) =>
                        setFormValues((v) => ({
                          ...v,
                          acceptTerms: checked === true,
                        }))
                      }
                      className="mt-0.5"
                    />
                    <span>{t("form.acceptTerms")}</span>
                  </label>
                  {formErrors.acceptTerms && (
                    <p className="mt-1 text-xs font-medium text-destructive">
                      {formErrors.acceptTerms}
                    </p>
                  )}
                </div>
              </form>
            )}

            {/* Wizard Navigation Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
              <Button
                type="button"
                variant="outline"
                disabled={step === 1}
                onClick={() => setStep((step - 1) as WizardStep)}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t("nav.back")}</span>
              </Button>

              {step < 5 ? (
                <Button
                  type="button"
                  disabled={!canProceed}
                  onClick={() => setStep((step + 1) as WizardStep)}
                >
                  <span>{t("nav.continue")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  form="repair-intake-form"
                  variant="pink"
                  size="lg"
                >
                  <Wrench className="h-4 w-4" />
                  <span>{t("form.submit")}</span>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Estimate Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h3 className="font-display text-lg font-extrabold text-navy-dark">
              {t("summary.title")}
            </h3>

            <dl className="mt-5 space-y-3.5 border-b border-border pb-5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{t("summary.device")}</dt>
                <dd className="text-right font-bold text-foreground">
                  {selectedModel?.name ?? t("summary.notSelected")}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{t("summary.issues")}</dt>
                <dd className="text-right font-semibold text-foreground">
                  {selectedIssues.length}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{t("summary.mode")}</dt>
                <dd className="text-right font-semibold text-foreground">
                  {t(`modes.${fulfillmentMode}.title`)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{t("summary.schedule")}</dt>
                <dd className="text-right font-semibold text-foreground">
                  {selectedDate} • {selectedSlot}
                </dd>
              </div>
            </dl>

            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>{t("summary.partsLabor")}</span>
                <span className="font-semibold text-foreground">
                  {formatPrice(estimate.partsAndLaborUsd, locale)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>{t("summary.serviceFee")}</span>
                <span className="font-semibold text-emerald-600">
                  {estimate.fulfillmentFeeUsd === 0
                    ? t("free")
                    : formatPrice(estimate.fulfillmentFeeUsd, locale)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>{t("summary.turnaround")}</span>
                <span className="font-semibold text-stitch-blue">
                  {t("minutes", { min: estimate.totalMinutes || 30 })}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-t border-border pt-3">
                <span className="font-bold text-navy-dark">
                  {t("summary.estimatedTotal")}
                </span>
                <span className="font-display text-2xl font-extrabold text-electric-indigo">
                  {formatPrice(estimate.totalUsd, locale)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-xl bg-soft-lilac/60 px-3.5 py-2.5 text-xs font-semibold text-electric-indigo">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>{t("summary.warrantyBadge")}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
