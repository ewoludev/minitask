import { metrics } from "@opentelemetry/api";
import type { NextRequest, NextResponse } from "next/server";

const meter = metrics.getMeter("minitask");
const requestDuration = meter.createHistogram("app.request.duration", {
  description: "HTTP request duration in seconds",
  unit: "s",
});

type Handler = (
  req: NextRequest,
  ctx?: unknown,
) => Promise<NextResponse> | NextResponse;

export function withMetrics<H extends Handler>(route: string, handler: H): H {
  return (async (req: NextRequest, ctx?: unknown) => {
    const start = process.hrtime.bigint();
    let statusCode = 500;
    try {
      const res = await handler(req, ctx);
      statusCode = res.status;
      return res;
    } finally {
      const dur = Number(process.hrtime.bigint() - start) / 1e9;
      requestDuration.record(dur, {
        service_name: "minitask",
        route,
        method: req.method,
        status_code: statusCode,
      });
    }
  }) as H;
}
