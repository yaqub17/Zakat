// src/types.ts
// Comprehensive type definitions for Zakatify app

export type DonationType = "zakat" | "sadaqah";
export type Period = "annual" | "monthly" | "one_time" | "custom";

export interface Asset {
  id: string;
  type: "cash" | "gold" | "silver" | "business" | "investments" | "receivables" | "crypto";
  label?: string;
  value: number;
  isZakatable: boolean;
  updatedAt: string;
  currency?: string;
}

export interface Donation {
  id: string;
  type: DonationType;
  title: string;
  amount: number;
  currency: string;
  paidAt: string;
  recipient?: string;
  category?: string;
  receiptUrl?: string;
  isVerifiedZakat?: boolean;
  notes?: string;
}

export interface Goal {
  id: string;
  name: string;
  type: DonationType;
  period: Period;
  startDate: string;
  endDate: string;
  targetAmt: number;
  currency: string;
  progressAmt: number;
  status: "active" | "achieved" | "missed" | "archived";
}

export interface Settings {
  nisabBenchmark: "Gold" | "Silver";
  nisabGoldPricePerGram: number;
  nisabSilverPricePerGram: number;
  zakatAnnivDate: string;
  currency: string;
  madhhab?: "Hanafi" | "Shafi" | "Maliki" | "Hanbali";
  usesHijri: boolean;
  privacy?: "private" | "friends" | "community";
}

export interface DashboardSummary {
  totalGiven: number;
  donationsCount: number;
  monthlySadaqah: { target: number; progress: number };
  annualZakat: { due: number; paid: number; remaining: number; dueDate: string };
  impact: { meals: number; families: number; students: number };
}

export interface ZakatCalculation {
  base: number;
  nisab: number;
  eligible: boolean;
  due: number;
  breakdownByAsset: Record<string, number>;
}

export interface TrustedOrganization {
  id: string;
  name: string;
  tagline: string;
  websiteUrl: string;
  verified: boolean;
  avatarInitials: string;
  bgColor: string;
}
