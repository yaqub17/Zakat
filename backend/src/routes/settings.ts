// settings.ts
// User settings management routes

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { nanoid } from "nanoid";

import { db } from "../db";
import type { AppType } from "../types";
import { updateSettingsRequestSchema } from "../../../shared/contracts";

export const settingsRouter = new Hono<AppType>()
  // GET /api/settings - Get user settings
  .get("/", async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    let settings = await db.userSettings.findUnique({
      where: { userId: user.id },
    });

    // Create default settings if none exist
    if (!settings) {
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

      settings = await db.userSettings.create({
        data: {
          id: nanoid(),
          userId: user.id,
          currency: "USD",
          timezone: "America/New_York",
          usesHijri: true,
          zakatAnnivDate: oneYearFromNow,
          nisabBenchmark: "Gold",
          nisabGoldPrice: 75, // Default approximate price per gram
          nisabSilverPrice: 0.9, // Default approximate price per gram
          zakatReminderEnabled: true,
          zakatReminderCalendar: "Hijri",
          privacyMode: "public",
        },
      });
    }

    return c.json({
      ...settings,
      zakatAnnivDate: settings.zakatAnnivDate.toISOString(),
    });
  })

  // PUT /api/settings - Update user settings
  .put("/", zValidator("json", updateSettingsRequestSchema), async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const data = c.req.valid("json");

    // Ensure settings exist
    let settings = await db.userSettings.findUnique({
      where: { userId: user.id },
    });

    if (!settings) {
      // Create with defaults
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

      settings = await db.userSettings.create({
        data: {
          id: nanoid(),
          userId: user.id,
          currency: "USD",
          timezone: "America/New_York",
          usesHijri: true,
          zakatAnnivDate: oneYearFromNow,
          nisabBenchmark: "Gold",
          nisabGoldPrice: 75,
          nisabSilverPrice: 0.9,
          zakatReminderEnabled: true,
          zakatReminderCalendar: "Hijri",
          privacyMode: "public",
        },
      });
    }

    const updateData: any = { ...data };
    if (data.zakatAnnivDate) {
      updateData.zakatAnnivDate = new Date(data.zakatAnnivDate);
    }

    const updated = await db.userSettings.update({
      where: { userId: user.id },
      data: updateData,
    });

    return c.json({
      ...updated,
      zakatAnnivDate: updated.zakatAnnivDate.toISOString(),
    });
  });
