"use client";

import { create } from "zustand";
import type {
  CustomerIntakeData,
  FulfillmentMode,
  RepairBrandId,
} from "@/types/repair";

export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6;

interface RepairWizardState {
  step: WizardStep;
  brandId: RepairBrandId;
  modelId: string | null;
  selectedIssues: string[];
  fulfillmentMode: FulfillmentMode;
  selectedDate: string;
  selectedSlot: string;
  customerDetails: CustomerIntakeData;
  bookingReference: string | null;

  setStep: (step: WizardStep) => void;
  selectBrand: (brandId: RepairBrandId) => void;
  selectModel: (modelId: string) => void;
  toggleIssue: (issueId: string) => void;
  setFulfillmentMode: (mode: FulfillmentMode) => void;
  setDate: (date: string) => void;
  setSlot: (slot: string) => void;
  confirmBooking: (details: CustomerIntakeData) => void;
  resetWizard: () => void;
}

const getInitialDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0] ?? "";
};

const INITIAL_CUSTOMER: CustomerIntakeData = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  notes: "",
  acceptTerms: false,
};

export const useRepairWizardStore = create<RepairWizardState>((set) => ({
  step: 1,
  brandId: "apple",
  modelId: "iphone-16-pro",
  selectedIssues: ["screen"],
  fulfillmentMode: "drop-off",
  selectedDate: getInitialDate(),
  selectedSlot: "11:00",
  customerDetails: INITIAL_CUSTOMER,
  bookingReference: null,

  setStep: (step) => set({ step }),
  selectBrand: (brandId) => set({ brandId, modelId: null }),
  selectModel: (modelId) => set({ modelId }),
  toggleIssue: (issueId) =>
    set((state) => ({
      selectedIssues: state.selectedIssues.includes(issueId)
        ? state.selectedIssues.filter((id) => id !== issueId)
        : [...state.selectedIssues, issueId],
    })),
  setFulfillmentMode: (fulfillmentMode) => set({ fulfillmentMode }),
  setDate: (selectedDate) => set({ selectedDate }),
  setSlot: (selectedSlot) => set({ selectedSlot }),
  confirmBooking: (customerDetails) => {
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    set({
      customerDetails,
      bookingReference: `VF-${randomDigits}`,
      step: 6,
    });
  },
  resetWizard: () =>
    set({
      step: 1,
      brandId: "apple",
      modelId: "iphone-16-pro",
      selectedIssues: ["screen"],
      fulfillmentMode: "drop-off",
      selectedDate: getInitialDate(),
      selectedSlot: "11:00",
      customerDetails: INITIAL_CUSTOMER,
      bookingReference: null,
    }),
}));
