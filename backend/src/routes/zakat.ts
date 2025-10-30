// zakat.ts
// Zakat calculation routes

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";

import { db } from "../db";
import type { AppType } from "../types";
import { calculateZakat } from "../lib/zakat";
import { calculateZakatRequestSchema } from "../../../shared/contracts";

export const zakatRouter = new Hono<AppType>()
  // POST /api/zakat/calculate - Calculate zakat based on user assets
  .post("/calculate", zValidator("json", calculateZakatRequestSchema), async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { liabilitiesNow } = c.req.valid("json");

    // Get user settings for nisab benchmark
    const settings = await db.userSettings.findUnique({
      where: { userId: user.id },
    });

    if (!settings) {
      return c.json(
        {
          error:
            "User settings not found. Please set up your settings first.",
        },
        400
      );
    }

    // Get all user assets
    const assets = await db.asset.findMany({
      where: { userId: user.id },
    });

    // Calculate zakat
    const result = calculateZakat({
      assets: assets.map((a) => ({
        type: a.type,
        value: a.value,
        isZakatable: a.isZakatable,
      })),
      liabilitiesNow,
      nisabType: settings.nisabBenchmark as "Gold" | "Silver",
      nisabGoldPricePerGram: settings.nisabGoldPrice,
      nisabSilverPricePerGram: settings.nisabSilverPrice,
    });

    // Get year-to-date zakat donations
    const yearStart = new Date(new Date().getFullYear(), 0, 1);
    const donations = await db.donation.aggregate({
      where: {
        userId: user.id,
        type: "zakat",
        isVerifiedZakat: true,
        paidAt: { gte: yearStart },
      },
      _sum: {
        amount: true,
      },
    });

    const paidYTD = donations._sum.amount || 0;
    const remaining = Math.max(result.zakatDue - paidYTD, 0);

    return c.json({
      zakatableBase: result.zakatableBase,
      nisabThreshold: result.nisabThreshold,
      isEligible: result.isEligible,
      zakatDue: result.zakatDue,
      paidYTD: parseFloat(paidYTD.toFixed(2)),
      remaining: parseFloat(remaining.toFixed(2)),
      breakdown: assets.map((a) => ({
        type: a.type,
        label: a.label,
        value: a.value,
        isZakatable: a.isZakatable,
      })),
    });
  });
