import { NextResponse } from "next/server";
import { logger } from "@/shared/lib/logger";
import { withMetrics } from "@/shared/lib/withMetrics";

export const GET = withMetrics("/api/health", () => {
  logger.info({ route: "/api/health" }, "health.check");
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});
