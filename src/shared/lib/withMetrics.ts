import { trace } from "@opentelemetry/api";
import type { NextRequest, NextResponse } from "next/server";
import { requestDuration, serviceName } from "@/shared/lib/metrics";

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

      // Attach an exemplar only when there is an active, sampled span — otherwise
      // the sample carries no trace_id and the diamond cannot link to a trace.
      const span = trace.getActiveSpan();
      const sctx = span?.spanContext();
      const sampled = sctx ? (sctx.traceFlags & 1) === 1 : false;
      const exemplarLabels =
        sctx && sampled
          ? { trace_id: sctx.traceId, span_id: sctx.spanId }
          : undefined;

      // prom-client's types wrongly constrain `exemplarLabels` to the metric's
      // own label names; trace_id/span_id are independent exemplar labels that
      // the runtime serializes verbatim, so cast to the observe-arg type.
      requestDuration.observe({
        labels: {
          service_name: serviceName,
          route,
          method: req.method,
          status_code: statusCode,
        },
        value: dur,
        ...(exemplarLabels ? { exemplarLabels } : {}),
      } as Parameters<typeof requestDuration.observe>[0]);
    }
  }) as H;
}
