// assets.ts
// Asset management routes

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { nanoid } from "nanoid";

import { db } from "../db";
import type { AppType } from "../types";
import {
  createAssetRequestSchema,
  updateAssetRequestSchema,
} from "../../../shared/contracts";

export const assetsRouter = new Hono<AppType>()
  // GET /api/assets - Get all user assets
  .get("/", async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const assets = await db.asset.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return c.json(
      assets.map((asset) => ({
        ...asset,
        createdAt: asset.createdAt.toISOString(),
        updatedAt: asset.updatedAt.toISOString(),
      }))
    );
  })

  // POST /api/assets - Create new asset
  .post("/", zValidator("json", createAssetRequestSchema), async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const data = c.req.valid("json");
    const value = data.quantity * data.unitPrice;

    const asset = await db.asset.create({
      data: {
        id: nanoid(),
        userId: user.id,
        type: data.type,
        label: data.label || null,
        currency: data.currency,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        value,
        isZakatable: data.isZakatable,
        notes: data.notes || null,
      },
    });

    return c.json({
      id: asset.id,
      message: "Asset created successfully",
    });
  })

  // PATCH /api/assets/:id - Update asset
  .patch("/:id", zValidator("json", updateAssetRequestSchema), async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const assetId = c.req.param("id");
    const data = c.req.valid("json");

    // Verify ownership
    const existing = await db.asset.findUnique({
      where: { id: assetId },
    });

    if (!existing || existing.userId !== user.id) {
      return c.json({ error: "Asset not found" }, 404);
    }

    // Calculate new value if quantity or unitPrice changed
    const quantity = data.quantity ?? existing.quantity;
    const unitPrice = data.unitPrice ?? existing.unitPrice;
    const value = quantity * unitPrice;

    await db.asset.update({
      where: { id: assetId },
      data: {
        ...data,
        value,
      },
    });

    return c.json({ message: "Asset updated successfully" });
  })

  // DELETE /api/assets/:id - Delete asset
  .delete("/:id", async (c) => {
    const user = c.get("user");
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const assetId = c.req.param("id");

    // Verify ownership
    const existing = await db.asset.findUnique({
      where: { id: assetId },
    });

    if (!existing || existing.userId !== user.id) {
      return c.json({ error: "Asset not found" }, 404);
    }

    await db.asset.delete({
      where: { id: assetId },
    });

    return c.json({ message: "Asset deleted successfully" });
  });
