// dashboard.ts
// Dashboard summary data route

import { Hono } from "hono";

import { db } from "../db";
import type { AppType } from "../types";

export const dashboardRouter = new Hono<AppType>()
  // GET /api/dashboard - Get dashboard summary
  .get("/", async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const now = new Date();

    // Get annual zakat goal
    const annualZakatGoal = await db.goal.findFirst({
      where: {
        userId: user.id,
        type: "zakat",
        period: "annual",
        status: "active",
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { createdAt: "desc" },
    });

    let annualZakat = null;
    if (annualZakatGoal) {
      const settings = await db.userSettings.findUnique({
        where: { userId: user.id },
      });

      annualZakat = {
        due: annualZakatGoal.targetAmt,
        paid: annualZakatGoal.progressAmt,
        remaining: Math.max(
          annualZakatGoal.targetAmt - annualZakatGoal.progressAmt,
          0
        ),
        dueDate: settings?.zakatAnnivDate.toISOString() || null,
      };
    }

    // Get current month's sadaqah goal
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const monthlySadaqahGoal = await db.goal.findFirst({
      where: {
        userId: user.id,
        type: "sadaqah",
        period: "monthly",
        status: "active",
        startDate: { lte: monthEnd },
        endDate: { gte: monthStart },
      },
      orderBy: { createdAt: "desc" },
    });

    let monthlySadaqah = null;
    if (monthlySadaqahGoal) {
      const target = monthlySadaqahGoal.targetAmt;
      const current = monthlySadaqahGoal.progressAmt;
      const percentage = target > 0 ? (current / target) * 100 : 0;

      monthlySadaqah = {
        target,
        current,
        percentage: parseFloat(percentage.toFixed(2)),
      };
    }

    // Get recent donations (last 5)
    const recentDonationsData = await db.donation.findMany({
      where: { userId: user.id },
      orderBy: { paidAt: "desc" },
      take: 5,
    });

    const recentDonations = recentDonationsData.map((d) => ({
      id: d.id,
      type: d.type,
      title: d.title,
      amount: d.amount,
      paidAt: d.paidAt.toISOString(),
    }));

    // Get total impact stats
    const allDonations = await db.donation.aggregate({
      where: { userId: user.id },
      _sum: {
        amount: true,
      },
      _count: true,
    });

    const zakatDonations = await db.donation.aggregate({
      where: { userId: user.id, type: "zakat" },
      _sum: {
        amount: true,
      },
    });

    const sadaqahDonations = await db.donation.aggregate({
      where: { userId: user.id, type: "sadaqah" },
      _sum: {
        amount: true,
      },
    });

    const totalImpact = {
      totalDonated: allDonations._sum.amount || 0,
      donationCount: allDonations._count,
      zakatPaid: zakatDonations._sum.amount || 0,
      sadaqahPaid: sadaqahDonations._sum.amount || 0,
    };

    return c.json({
      annualZakat,
      monthlySadaqah,
      recentDonations,
      totalImpact,
    });
  });
