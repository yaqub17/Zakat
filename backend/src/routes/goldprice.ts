// goldprice.ts
// Gold price fetching routes

import { Hono } from "hono";
import type { AppType } from "../types";

export const goldPriceRouter = new Hono<AppType>()
  // GET /api/gold-price - Fetch current gold price per gram in USD
  .get("/", async (c) => {
    try {
      // Try fetching from metals.live first (free, no API key required)
      const response = await fetch("https://api.metals.live/v1/spot/gold");

      if (response.ok) {
        const data: any = await response.json();
        // metals.live returns price per troy ounce, convert to price per gram
        // 1 troy ounce = 31.1035 grams
        const pricePerGram = data.price / 31.1035;

        return c.json({
          pricePerGram: parseFloat(pricePerGram.toFixed(2)),
          source: "metals.live",
          timestamp: new Date().toISOString(),
        });
      }

      // If metals.live fails, return a fallback price
      // This is an approximate current gold price per gram in USD
      return c.json({
        pricePerGram: 65.0,
        source: "fallback",
        timestamp: new Date().toISOString(),
        note: "Using fallback price due to API unavailability",
      });
    } catch (error: any) {
      console.error("Error fetching gold price:", error);

      // Return fallback price on error
      return c.json({
        pricePerGram: 65.0,
        source: "fallback",
        timestamp: new Date().toISOString(),
        note: "Using fallback price due to error",
      });
    }
  });
