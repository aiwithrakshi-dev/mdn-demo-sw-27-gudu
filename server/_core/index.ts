/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import "dotenv/config";
import cookieParser from "cookie-parser";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { CREDIT } from "../../shared/credits";
import { appRouter } from "../routers";
import { builtByHeaderMiddleware } from "../routes/authMiddleware";
import { boxRouter } from "../routes/boxApi";
import { consoleRouter } from "../routes/consoleApi";
import { ensureSeeded } from "../seed";
import { createContext } from "./context";
import { publicPlatformScript } from "./publicConfig";
import { serveStatic, setupVite } from "./vite";

async function startServer() {
  const app = express();
  const server = createServer(app);

  app.set("trust proxy", 1);
  app.use(cookieParser());
  app.use(builtByHeaderMiddleware);
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  app.get("/api/health", (_req, res) =>
    res.json({ status: "ok", app: "gudu", mode: process.env.APP_MODE || "hosted" })
  );
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });

  // Gudu Fleet Console REST API (/api/v1)
  app.use("/api/v1", consoleRouter);

  // Gudu Virtual Demo Box REST & SSE API (/box/:slug/api/v1)
  app.use("/box/:slug/api/v1", boxRouter);

  // Keep tRPC route mounted for template compatibility
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // Ensure demo fleet & virtual boxes are seeded on boot (idempotent)
  ensureSeeded(false)
    .then(r => console.info(`[Gudu] ${r.message}`))
    .catch(err => console.error("[Gudu] Seed error:", err));

  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => {
    console.error("Server failed:", error.message);
    process.exit(1);
  });
  server.listen(port, "0.0.0.0", () => {
    console.info(`Gudu server listening on port ${port} · ${CREDIT.line}`);
  });
}

startServer().catch(error => {
  console.error(error);
  process.exit(1);
});
