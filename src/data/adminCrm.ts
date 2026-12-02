import type { Locale } from "@/i18n/routing";

export type CrmStage =
  | "new-inquiries"
  | "diagnosing"
  | "waiting-parts"
  | "ready-pickup"
  | "completed";

export const CRM_STAGES: CrmStage[] = [
  "new-inquiries",
  "diagnosing",
  "waiting-parts",
  "ready-pickup",
  "completed",
];

export interface CrmTicket {
  ticketId: string;
  deviceModel: string;
  issue: Record<Locale, string>;
  customerName: string;
  customerPhone: string;
  assignedTech: string;
  dueCountdown: string;
  stage: CrmStage;
  estimateUsd: number;
  priority: "normal" | "urgent";
  internalNotes: string[];
  lastNotifiedAt?: string;
}

export const INITIAL_CRM_TICKETS: CrmTicket[] = [
  {
    ticketId: "VF-910244",
    deviceModel: "iPhone 16 Pro Max",
    issue: {
      en: "OLED Screen Replacement",
      ru: "Замена OLED-экрана",
      uz: "OLED ekran almashtirish",
    },
    customerName: "Dilshod R.",
    customerPhone: "+998 90 441-22-10",
    assignedTech: "Timur K.",
    dueCountdown: "1h 20m",
    stage: "new-inquiries",
    estimateUsd: 174,
    priority: "urgent",
    internalNotes: ["Customer requested express 1-hour turnaround."],
  },
  {
    ticketId: "VF-910198",
    deviceModel: "Galaxy S25 Ultra",
    issue: {
      en: "USB-C Charging Flex",
      ru: "Замена разъёма USB-C",
      uz: "USB-C quvvat porti",
    },
    customerName: "Marina S.",
    customerPhone: "+998 93 812-09-44",
    assignedTech: "Sardor M.",
    dueCountdown: "2h 45m",
    stage: "diagnosing",
    estimateUsd: 74,
    priority: "normal",
    internalNotes: ["Testing motherboard power draw on bench PSU."],
  },
  {
    ticketId: "VF-909872",
    deviceModel: "iPhone 15 Pro",
    issue: {
      en: "Back Glass + MagSafe Coil",
      ru: "Задняя крышка + MagSafe",
      uz: "Orqa oyna + MagSafe",
    },
    customerName: "Jasur T.",
    customerPhone: "+998 97 305-11-88",
    assignedTech: "Elena V.",
    dueCountdown: "4h 10m",
    stage: "waiting-parts",
    estimateUsd: 98,
    priority: "normal",
    internalNotes: ["Natural Titanium back housing arriving 15:00 courier."],
  },
  {
    ticketId: "VF-849201",
    deviceModel: "iPhone 16 Pro",
    issue: {
      en: "OEM OLED Display",
      ru: "Оригинальный OLED-модуль",
      uz: "OEM OLED displey",
    },
    customerName: "Alex M.",
    customerPhone: "+998 90 123-45-67",
    assignedTech: "Timur K.",
    dueCountdown: "Ready",
    stage: "ready-pickup",
    estimateUsd: 167,
    priority: "normal",
    internalNotes: ["QA passed: True Tone & Face ID verified."],
    lastNotifiedAt: "14:15",
  },
  {
    ticketId: "VF-602915",
    deviceModel: "Pixel 9 Pro",
    issue: {
      en: "Sapphire Camera Lens",
      ru: "Сапфировое стекло камеры",
      uz: "Sapfir kamera oynasi",
    },
    customerName: "Nodira A.",
    customerPhone: "+998 91 770-32-19",
    assignedTech: "Elena V.",
    dueCountdown: "Done",
    stage: "completed",
    estimateUsd: 91,
    priority: "normal",
    internalNotes: ["Picked up and warranty certificate issued."],
    lastNotifiedAt: "11:10",
  },
];
