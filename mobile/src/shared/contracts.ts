// contracts.ts
// Shared API contracts (schemas and types) used by both the server and the app.
// Import in the app as: `import { type GetSampleResponse } from "@shared/contracts"`
// Import in the server as: `import { postSampleRequestSchema } from "@shared/contracts"`

import { z } from "zod";

// POST /api/upload/image
export const uploadImageRequestSchema = z.object({
  image: z.instanceof(File),
});
export type UploadImageRequest = z.infer<typeof uploadImageRequestSchema>;
export const uploadImageResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  url: z.string(),
  filename: z.string(),
});
export type UploadImageResponse = z.infer<typeof uploadImageResponseSchema>;

// ============================================
// ZAKAT & SADAQAH TRACKER CONTRACTS
// ============================================

// Asset Types
export const assetTypeSchema = z.enum([
  "cash",
  "gold",
  "silver",
  "business",
  "investments",
  "receivables",
  "crypto",
]);
export type AssetType = z.infer<typeof assetTypeSchema>;

// Donation Types
export const donationTypeSchema = z.enum(["zakat", "sadaqah"]);
export type DonationType = z.infer<typeof donationTypeSchema>;

export const donationCategorySchema = z.enum([
  "food",
  "education",
  "emergency",
  "masjid",
  "zakat_fitr",
  "healthcare",
  "water",
  "orphans",
  "general",
]);
export type DonationCategory = z.infer<typeof donationCategorySchema>;

// Goal Types
export const goalTypeSchema = z.enum(["zakat", "sadaqah"]);
export type GoalType = z.infer<typeof goalTypeSchema>;

export const goalPeriodSchema = z.enum(["annual", "monthly", "one_time", "custom"]);
export type GoalPeriod = z.infer<typeof goalPeriodSchema>;

export const goalStatusSchema = z.enum(["active", "achieved", "missed", "archived"]);
export type GoalStatus = z.infer<typeof goalStatusSchema>;

// Nisab Benchmark
export const nisabBenchmarkSchema = z.enum(["Gold", "Silver"]);
export type NisabBenchmark = z.infer<typeof nisabBenchmarkSchema>;

// ============================================
// USER SETTINGS
// ============================================

// GET /api/settings
export const getSettingsResponseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  currency: z.string(),
  timezone: z.string(),
  usesHijri: z.boolean(),
  zakatAnnivDate: z.string(),
  nisabBenchmark: nisabBenchmarkSchema,
  nisabGoldPrice: z.number(),
  nisabSilverPrice: z.number(),
  zakatReminderEnabled: z.boolean(),
  zakatReminderCalendar: z.enum(["Hijri", "Gregorian"]),
  privacyMode: z.enum(["public", "private"]),
});
export type GetSettingsResponse = z.infer<typeof getSettingsResponseSchema>;

// PUT /api/settings
export const updateSettingsRequestSchema = z.object({
  currency: z.string().optional(),
  timezone: z.string().optional(),
  usesHijri: z.boolean().optional(),
  zakatAnnivDate: z.string().optional(),
  nisabBenchmark: nisabBenchmarkSchema.optional(),
  nisabGoldPrice: z.number().optional(),
  nisabSilverPrice: z.number().optional(),
  zakatReminderEnabled: z.boolean().optional(),
  zakatReminderCalendar: z.enum(["Hijri", "Gregorian"]).optional(),
  privacyMode: z.enum(["public", "private"]).optional(),
});
export type UpdateSettingsRequest = z.infer<typeof updateSettingsRequestSchema>;

// ============================================
// ASSETS
// ============================================

// GET /api/assets
export const getAssetsResponseSchema = z.array(
  z.object({
    id: z.string(),
    userId: z.string(),
    type: assetTypeSchema,
    label: z.string().nullable(),
    currency: z.string(),
    quantity: z.number(),
    unitPrice: z.number(),
    value: z.number(),
    isZakatable: z.boolean(),
    notes: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
);
export type GetAssetsResponse = z.infer<typeof getAssetsResponseSchema>;

// POST /api/assets
export const createAssetRequestSchema = z.object({
  type: assetTypeSchema,
  label: z.string().optional(),
  currency: z.string().default("USD"),
  quantity: z.number().default(0),
  unitPrice: z.number().default(1),
  isZakatable: z.boolean().default(true),
  notes: z.string().optional(),
});
export type CreateAssetRequest = z.infer<typeof createAssetRequestSchema>;

export const createAssetResponseSchema = z.object({
  id: z.string(),
  message: z.string(),
});
export type CreateAssetResponse = z.infer<typeof createAssetResponseSchema>;

// PATCH /api/assets/:id
export const updateAssetRequestSchema = z.object({
  type: assetTypeSchema.optional(),
  label: z.string().optional(),
  currency: z.string().optional(),
  quantity: z.number().optional(),
  unitPrice: z.number().optional(),
  isZakatable: z.boolean().optional(),
  notes: z.string().optional(),
});
export type UpdateAssetRequest = z.infer<typeof updateAssetRequestSchema>;

// ============================================
// DONATIONS
// ============================================

// GET /api/donations
export const getDonationsQuerySchema = z.object({
  type: donationTypeSchema.optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});
export type GetDonationsQuery = z.infer<typeof getDonationsQuerySchema>;

export const getDonationsResponseSchema = z.array(
  z.object({
    id: z.string(),
    userId: z.string(),
    type: donationTypeSchema,
    title: z.string(),
    amount: z.number(),
    currency: z.string(),
    paidAt: z.string(),
    recipient: z.string().nullable(),
    category: z.string().nullable(),
    notes: z.string().nullable(),
    receiptUrl: z.string().nullable(),
    isVerifiedZakat: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
);
export type GetDonationsResponse = z.infer<typeof getDonationsResponseSchema>;

// POST /api/donations
export const createDonationRequestSchema = z.object({
  type: donationTypeSchema,
  title: z.string(),
  amount: z.number().positive(),
  currency: z.string().default("USD"),
  paidAt: z.string(),
  recipient: z.string().optional(),
  category: z.string().optional(),
  notes: z.string().optional(),
  receiptUrl: z.string().optional(),
  isVerifiedZakat: z.boolean().default(false),
});
export type CreateDonationRequest = z.infer<typeof createDonationRequestSchema>;

export const createDonationResponseSchema = z.object({
  id: z.string(),
  message: z.string(),
});
export type CreateDonationResponse = z.infer<typeof createDonationResponseSchema>;

// PATCH /api/donations/:id
export const updateDonationRequestSchema = z.object({
  type: donationTypeSchema.optional(),
  title: z.string().optional(),
  amount: z.number().positive().optional(),
  currency: z.string().optional(),
  paidAt: z.string().optional(),
  recipient: z.string().optional(),
  category: z.string().optional(),
  notes: z.string().optional(),
  receiptUrl: z.string().optional(),
  isVerifiedZakat: z.boolean().optional(),
});
export type UpdateDonationRequest = z.infer<typeof updateDonationRequestSchema>;

// ============================================
// GOALS
// ============================================

// GET /api/goals
export const getGoalsResponseSchema = z.array(
  z.object({
    id: z.string(),
    userId: z.string(),
    name: z.string(),
    type: goalTypeSchema,
    period: goalPeriodSchema,
    startDate: z.string(),
    endDate: z.string(),
    targetAmt: z.number(),
    currency: z.string(),
    progressAmt: z.number(),
    status: goalStatusSchema,
    createdAt: z.string(),
    updatedAt: z.string(),
  })
);
export type GetGoalsResponse = z.infer<typeof getGoalsResponseSchema>;

// POST /api/goals
export const createGoalRequestSchema = z.object({
  name: z.string(),
  type: goalTypeSchema,
  period: goalPeriodSchema,
  startDate: z.string(),
  endDate: z.string(),
  targetAmt: z.number().positive(),
  currency: z.string().default("USD"),
});
export type CreateGoalRequest = z.infer<typeof createGoalRequestSchema>;

export const createGoalResponseSchema = z.object({
  id: z.string(),
  message: z.string(),
});
export type CreateGoalResponse = z.infer<typeof createGoalResponseSchema>;

// PATCH /api/goals/:id
export const updateGoalRequestSchema = z.object({
  name: z.string().optional(),
  type: goalTypeSchema.optional(),
  period: goalPeriodSchema.optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  targetAmt: z.number().positive().optional(),
  currency: z.string().optional(),
  progressAmt: z.number().optional(),
  status: goalStatusSchema.optional(),
});
export type UpdateGoalRequest = z.infer<typeof updateGoalRequestSchema>;

// ============================================
// ZAKAT CALCULATOR
// ============================================

// POST /api/zakat/calculate
export const calculateZakatRequestSchema = z.object({
  liabilitiesNow: z.number().default(0),
});
export type CalculateZakatRequest = z.infer<typeof calculateZakatRequestSchema>;

export const calculateZakatResponseSchema = z.object({
  zakatableBase: z.number(),
  nisabThreshold: z.number(),
  isEligible: z.boolean(),
  zakatDue: z.number(),
  paidYTD: z.number(),
  remaining: z.number(),
  breakdown: z.array(
    z.object({
      type: assetTypeSchema,
      label: z.string().nullable(),
      value: z.number(),
      isZakatable: z.boolean(),
    })
  ),
});
export type CalculateZakatResponse = z.infer<typeof calculateZakatResponseSchema>;

// ============================================
// DASHBOARD
// ============================================

// GET /api/dashboard
export const getDashboardResponseSchema = z.object({
  annualZakat: z
    .object({
      due: z.number(),
      paid: z.number(),
      remaining: z.number(),
      dueDate: z.string().nullable(),
    })
    .nullable(),
  monthlySadaqah: z
    .object({
      target: z.number(),
      current: z.number(),
      percentage: z.number(),
    })
    .nullable(),
  recentDonations: z.array(
    z.object({
      id: z.string(),
      type: donationTypeSchema,
      title: z.string(),
      amount: z.number(),
      paidAt: z.string(),
    })
  ),
  totalImpact: z.object({
    totalDonated: z.number(),
    donationCount: z.number(),
    zakatPaid: z.number(),
    sadaqahPaid: z.number(),
  }),
});
export type GetDashboardResponse = z.infer<typeof getDashboardResponseSchema>;
