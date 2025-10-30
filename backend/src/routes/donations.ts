// donations.ts
// Donation management routes

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { nanoid } from "nanoid";

import { db } from "../db";
import type { AppType } from "../types";
import {
  createDonationRequestSchema,
  updateDonationRequestSchema,
  getDonationsQuerySchema,
} from "../../../shared/contracts";

export const donationsRouter = new Hono<AppType>()
  // GET /api/donations - Get all user donations with optional filters
  .get("/", async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const query = c.req.query();
    const { type, from, to } = getDonationsQuerySchema.parse(query);

    const where: any = { userId: user.id };
    if (type) {
      where.type = type;
    }
    if (from || to) {
      where.paidAt = {};
      if (from) where.paidAt.gte = new Date(from);
      if (to) where.paidAt.lte = new Date(to);
    }

    const donations = await db.donation.findMany({
      where,
      orderBy: { paidAt: "desc" },
    });

    return c.json(
      donations.map((d) => ({
        ...d,
        paidAt: d.paidAt.toISOString(),
        createdAt: d.createdAt.toISOString(),
        updatedAt: d.updatedAt.toISOString(),
      }))
    );
  })

  // POST /api/donations - Create new donation
  .post("/", zValidator("json", createDonationRequestSchema), async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const data = c.req.valid("json");

    const donation = await db.donation.create({
      data: {
        id: nanoid(),
        userId: user.id,
        type: data.type,
        title: data.title,
        amount: data.amount,
        currency: data.currency,
        paidAt: new Date(data.paidAt),
        recipient: data.recipient || null,
        category: data.category || null,
        notes: data.notes || null,
        receiptUrl: data.receiptUrl || null,
        isVerifiedZakat: data.isVerifiedZakat,
      },
    });

    // Auto-update related goal progress
    await updateGoalProgress(user.id, data.type, data.amount);

    return c.json({
      id: donation.id,
      message: "Donation recorded successfully",
    });
  })

  // PATCH /api/donations/:id - Update donation
  .patch("/:id", zValidator("json", updateDonationRequestSchema), async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const donationId = c.req.param("id");
    const data = c.req.valid("json");

    // Verify ownership
    const existing = await db.donation.findUnique({
      where: { id: donationId },
    });

    if (!existing || existing.userId !== user.id) {
      return c.json({ error: "Donation not found" }, 404);
    }

    const updateData: any = { ...data };
    if (data.paidAt) {
      updateData.paidAt = new Date(data.paidAt);
    }

    await db.donation.update({
      where: { id: donationId },
      data: updateData,
    });

    // Recalculate goal progress if amount or type changed
    if (data.amount !== undefined || data.type !== undefined) {
      const type = data.type || existing.type;
      await recalculateGoalProgress(user.id, type);
    }

    return c.json({ message: "Donation updated successfully" });
  })

  // DELETE /api/donations/:id - Delete donation
  .delete("/:id", async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const donationId = c.req.param("id");

    // Verify ownership
    const existing = await db.donation.findUnique({
      where: { id: donationId },
    });

    if (!existing || existing.userId !== user.id) {
      return c.json({ error: "Donation not found" }, 404);
    }

    await db.donation.delete({
      where: { id: donationId },
    });

    // Recalculate goal progress
    await recalculateGoalProgress(user.id, existing.type);

    return c.json({ message: "Donation deleted successfully" });
  });

// Helper: Update goal progress when adding donation
async function updateGoalProgress(
  userId: string,
  donationType: string,
  amount: number
) {
  const now = new Date();

  // Find active goals of matching type that cover current date
  const goals = await db.goal.findMany({
    where: {
      userId,
      type: donationType,
      status: "active",
      startDate: { lte: now },
      endDate: { gte: now },
    },
  });

  for (const goal of goals) {
    await db.goal.update({
      where: { id: goal.id },
      data: {
        progressAmt: goal.progressAmt + amount,
      },
    });
  }
}

// Helper: Recalculate goal progress from scratch
async function recalculateGoalProgress(userId: string, donationType: string) {
  const goals = await db.goal.findMany({
    where: {
      userId,
      type: donationType,
      status: "active",
    },
  });

  for (const goal of goals) {
    // Sum donations within goal date range
    const result = await db.donation.aggregate({
      where: {
        userId,
        type: donationType,
        paidAt: {
          gte: goal.startDate,
          lte: goal.endDate,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const progressAmt = result._sum.amount || 0;

    await db.goal.update({
      where: { id: goal.id },
      data: { progressAmt },
    });
  }
}
