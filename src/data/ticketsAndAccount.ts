import type { Locale } from "@/i18n/routing";

export type RepairStage =
  | "received"
  | "diagnosing"
  | "repairing"
  | "qa-testing"
  | "ready";

export const REPAIR_STAGES: RepairStage[] = [
  "received",
  "diagnosing",
  "repairing",
  "qa-testing",
  "ready",
];

export interface RepairTicketNote {
  timestamp: string;
  author: string;
  text: Record<Locale, string>;
}

export interface RepairTicket {
  ticketId: string;
  deviceName: string;
  issueSummary: Record<Locale, string>;
  stage: RepairStage;
  technician: string;
  updatedAt: string;
  estimatedReady: string;
  totalUsd: number;
  warrantyCode: string;
  notes: RepairTicketNote[];
}

export interface CustomerOrder {
  orderId: string;
  date: string;
  status: "delivered" | "shipped" | "processing";
  itemsCount: number;
  totalUsd: number;
  summary: Record<Locale, string>;
}

export interface SavedDevice {
  id: string;
  nickname: string;
  modelName: string;
  imeiLast4: string;
  batteryHealth: number;
  warrantyActive: boolean;
}

export const DEMO_TICKETS: RepairTicket[] = [
  {
    ticketId: "VF-849201",
    deviceName: "iPhone 16 Pro",
    issueSummary: {
      en: "OEM OLED Display Replacement",
      ru: "Замена оригинального OLED-дисплея",
      uz: "OEM OLED ekranini almashtirish",
    },
    stage: "qa-testing",
    technician: "Timur K.",
    updatedAt: "14:20",
    estimatedReady: "15:00",
    totalUsd: 167,
    warrantyCode: "WRN-2026-849201",
    notes: [
      {
        timestamp: "13:15",
        author: "Timur K.",
        text: {
          en: "Device checked in. Frame alignment verified, no liquid indicators triggered.",
          ru: "Устройство принято. Геометрия корпуса в норме, следов влаги нет.",
          uz: "Qurilma qabul qilindi. Korpus tekis, namlik izlari topilmadi.",
        },
      },
      {
        timestamp: "13:45",
        author: "Timur K.",
        text: {
          en: "New OEM OLED panel installed, True Tone serial migrated, waterproof seal applied.",
          ru: "Установлен новый OLED-модуль, перенесён серийник True Tone, восстановлена проклейка.",
          uz: "Yangi OLED panel o'rnatildi, True Tone ko'chirildi, suvdan himoya yopishtirildi.",
        },
      },
      {
        timestamp: "14:20",
        author: "QA Bench",
        text: {
          en: "Running 120Hz ProMotion touch & Face ID calibration checks.",
          ru: "Проводится финальный тест 120 Гц ProMotion и калибровка Face ID.",
          uz: "120Hz ProMotion sensor va Face ID yakuniy sinovi o'tkazilmoqda.",
        },
      },
    ],
  },
  {
    ticketId: "VF-731044",
    deviceName: "Galaxy S25 Ultra",
    issueSummary: {
      en: "Battery & USB-C Port Service",
      ru: "Замена батареи и разъёма USB-C",
      uz: "Batareya va USB-C portini ta'mirlash",
    },
    stage: "repairing",
    technician: "Sardor M.",
    updatedAt: "12:50",
    estimatedReady: "16:30",
    totalUsd: 160,
    warrantyCode: "WRN-2026-731044",
    notes: [
      {
        timestamp: "12:10",
        author: "Sardor M.",
        text: {
          en: "Diagnostics confirmed 74% battery health and oxidized USB-C pins.",
          ru: "Диагностика показала износ батареи (74%) и окисление контактов USB-C.",
          uz: "Diagnostika batareya quvvati 74% va USB-C kontaktlari oksidlanganini ko'rsatdi.",
        },
      },
      {
        timestamp: "12:50",
        author: "Sardor M.",
        text: {
          en: "Installing 0-cycle OEM battery and new USB-C sub-board.",
          ru: "Устанавливаем новый аккумулятор 0 циклов и нижнюю плату зарядки.",
          uz: "0-siklli yangi batareya va USB-C platasi o'rnatilmoqda.",
        },
      },
    ],
  },
  {
    ticketId: "VF-602915",
    deviceName: "Pixel 9 Pro",
    issueSummary: {
      en: "Sapphire Camera Lens Replacement",
      ru: "Замена сапфирового стекла камеры",
      uz: "Sapfir kamera oynasini almashtirish",
    },
    stage: "ready",
    technician: "Elena V.",
    updatedAt: "11:05",
    estimatedReady: "Ready",
    totalUsd: 91,
    warrantyCode: "WRN-2026-602915",
    notes: [
      {
        timestamp: "10:15",
        author: "Elena V.",
        text: {
          en: "Removed shattered lens glass under dust-free hood; sensor optics spotless.",
          ru: "Удалены осколки в беспылевой камере; оптика сенсора без повреждений.",
          uz: "Changdan xoli kamerada singan oyna olindi; sensor optikasi toza.",
        },
      },
      {
        timestamp: "11:05",
        author: "Elena V.",
        text: {
          en: "QA passed: 5x telephoto focus & night sight verified. Ready for studio pickup!",
          ru: "Тест пройден: автофокус 5x и ночной режим проверены. Готово к выдаче!",
          uz: "Sifat nazorati o'tdi: 5x fokus va tungi rejim tekshirildi. Olib ketishga tayyor!",
        },
      },
    ],
  },
];

export const DEMO_ORDERS: CustomerOrder[] = [
  {
    orderId: "ORD-90412",
    date: "2026-11-28",
    status: "delivered",
    itemsCount: 2,
    totalUsd: 88,
    summary: {
      en: "AeroShield MagSafe Case + CrystalGuard 9H Glass",
      ru: "Чехол AeroShield MagSafe + стекло CrystalGuard 9H",
      uz: "AeroShield MagSafe g'ilofi + CrystalGuard 9H oyna",
    },
  },
  {
    orderId: "ORD-90855",
    date: "2026-12-01",
    status: "shipped",
    itemsCount: 1,
    totalUsd: 79,
    summary: {
      en: "MagPulse Qi2 10,000mAh Power Bank",
      ru: "Пауэрбанк MagPulse Qi2 10 000 мАч",
      uz: "MagPulse Qi2 10,000mAh Power Bank",
    },
  },
  {
    orderId: "ORD-90901",
    date: "2026-12-02",
    status: "processing",
    itemsCount: 2,
    totalUsd: 69,
    summary: {
      en: "VoltGaN 65W Adapter + Kevlar 240W Cable",
      ru: "Зарядка VoltGaN 65W + кабель Kevlar 240W",
      uz: "VoltGaN 65W quvvatlagich + Kevlar 240W kabel",
    },
  },
];

export const DEMO_GARAGE_DEVICES: SavedDevice[] = [
  {
    id: "dev-1",
    nickname: "Daily Driver",
    modelName: "iPhone 16 Pro (256GB)",
    imeiLast4: "4829",
    batteryHealth: 98,
    warrantyActive: true,
  },
  {
    id: "dev-2",
    nickname: "Work Phone",
    modelName: "Galaxy S25 Ultra (512GB)",
    imeiLast4: "9104",
    batteryHealth: 89,
    warrantyActive: true,
  },
  {
    id: "dev-3",
    nickname: "Camera Backup",
    modelName: "Pixel 9 Pro",
    imeiLast4: "3371",
    batteryHealth: 95,
    warrantyActive: false,
  },
];
