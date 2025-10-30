import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { serveStatic } from "@hono/node-server/serve-static";

import { auth } from "./auth";
import { env } from "./env";
import { uploadRouter } from "./routes/upload";
import { assetsRouter } from "./routes/assets";
import { donationsRouter } from "./routes/donations";
import { goalsRouter } from "./routes/goals";
import { settingsRouter } from "./routes/settings";
import { zakatRouter } from "./routes/zakat";
import { dashboardRouter } from "./routes/dashboard";
import { goldPriceRouter } from "./routes/goldprice";
import { type AppType } from "./types";

// AppType context adds user and session to the context, will be null if the user or session is null
const app = new Hono<AppType>();

console.log("🔧 Initializing Hono application...");
app.use("*", logger());
app.use("/*", cors());

/** Authentication middleware
 * Extracts session from request headers and attaches user/session to context
 * All routes can access c.get("user") and c.get("session")
 */
app.use("*", async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  c.set("user", session?.user ?? null); // type: typeof auth.$Infer.Session.user | null
  c.set("session", session?.session ?? null); // type: typeof auth.$Infer.Session.session | null
  return next();
});

// Better Auth handler
// Handles all authentication endpoints: /api/auth/sign-in, /api/auth/sign-up, etc.
console.log("🔐 Mounting Better Auth handler at /api/auth/*");
app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

// Serve uploaded images statically
// Files in uploads/ directory are accessible at /uploads/* URLs
console.log("📁 Serving static files from uploads/ directory");
app.use("/uploads/*", serveStatic({ root: "./" }));

// Mount route modules
console.log("📤 Mounting upload routes at /api/upload");
app.route("/api/upload", uploadRouter);

console.log("💎 Mounting assets routes at /api/assets");
app.route("/api/assets", assetsRouter);

console.log("🎁 Mounting donations routes at /api/donations");
app.route("/api/donations", donationsRouter);

console.log("🎯 Mounting goals routes at /api/goals");
app.route("/api/goals", goalsRouter);

console.log("⚙️  Mounting settings routes at /api/settings");
app.route("/api/settings", settingsRouter);

console.log("🕌 Mounting zakat routes at /api/zakat");
app.route("/api/zakat", zakatRouter);

console.log("📊 Mounting dashboard routes at /api/dashboard");
app.route("/api/dashboard", dashboardRouter);

console.log("🥇 Mounting gold price routes at /api/gold-price");
app.route("/api/gold-price", goldPriceRouter);

// Health check endpoint
// Used by load balancers and monitoring tools to verify service is running
app.get("/health", (c) => {
  console.log("💚 Health check requested");
  return c.json({ status: "ok" });
});

// Start the server
console.log("⚙️  Starting server...");
serve({ fetch: app.fetch, port: Number(env.PORT) }, () => {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`📍 Environment: ${env.NODE_ENV}`);
  console.log(`🚀 Server is running on port ${env.PORT}`);
  console.log(`🔗 Base URL: http://localhost:${env.PORT}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("\n📚 Available endpoints:");
  console.log("  🔐 Auth:        /api/auth/*");
  console.log("  📤 Upload:      POST /api/upload/image");
  console.log("  💎 Assets:      GET/POST/PATCH/DELETE /api/assets");
  console.log("  🎁 Donations:   GET/POST/PATCH/DELETE /api/donations");
  console.log("  🎯 Goals:       GET/POST/PATCH/DELETE /api/goals");
  console.log("  ⚙️  Settings:    GET/PUT /api/settings");
  console.log("  🕌 Zakat:       POST /api/zakat/calculate");
  console.log("  📊 Dashboard:   GET /api/dashboard");
  console.log("  💚 Health:      GET /health");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
});
