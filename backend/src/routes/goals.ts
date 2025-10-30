// goals.ts
// Goal management routes

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { nanoid } from "nanoid";

import { db } from "../db";
import type { AppType } from "../types";
import {
  createGoalRequestSchema,
  updateGoalRequestSchema,
} from "../../../shared/contracts";

export const goalsRouter = new Hono<AppType>()
  // GET /api/goals - Get all user goals
  .get("/", async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const goals = await db.goal.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return c.json(
      goals.map((g) => ({
        ...g,
        startDate: g.startDate.toISOString(),
        endDate: g.endDate.toISOString(),
        createdAt: g.createdAt.toISOString(),
        updatedAt: g.updatedAt.toISOString(),
      }))
    );
  })

  // POST /api/goals - Create new goal
  .post("/", zValidator("json", createGoalRequestSchema), async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const data = c.req.valid("json");

    const goal = await db.goal.create({
      data: {
        id: nanoid(),
        userId: user.id,
        name: data.name,
        type: data.type,
        period: data.period,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        targetAmt: data.targetAmt,
        currency: data.currency,
        progressAmt: 0,
        status: "active",
      },
    });

    return c.json({
      id: goal.id,
      message: "Goal created successfully",
    });
  })

  // PATCH /api/goals/:id - Update goal
  .patch("/:id", zValidator("json", updateGoalRequestSchema), async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const goalId = c.req.param("id");
    const data = c.req.valid("json");

    // Verify ownership
    const existing = await db.goal.findUnique({
      where: { id: goalId },
    });

    if (!existing || existing.userId !== user.id) {
      return c.json({ error: "Goal not found" }, 404);
    }

    const updateData: any = { ...data };
    if (data.startDate) updateData.startDate = new Date(data.startDate);
    if (data.endDate) updateData.endDate = new Date(data.endDate);

    await db.goal.update({
      where: { id: goalId },
      data: updateData,
    });

    return c.json({ message: "Goal updated successfully" });
  })

  // DELETE /api/goals/:id - Delete goal
  .delete("/:id", async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const goalId = c.req.param("id");

    // Verify ownership
    const existing = await db.goal.findUnique({
      where: { id: goalId },
    });

    if (!existing || existing.userId !== user.id) {
      return c.json({ error: "Goal not found" }, 404);
    }

    await db.goal.delete({
      where: { id: goalId },
    });

    return c.json({ message: "Goal deleted successfully" });
  });
