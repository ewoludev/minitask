import client, { Registry, type Histogram } from "prom-client";

/**
 * Per-request metrics live on the native Prometheus client, not the OpenTelemetry
 * meter. The OTel JS Prometheus exporter (@opentelemetry/exporter-prometheus) does
 * NOT serialize exemplars — it emits plain `text/plain` Prometheus format with no
 * `# {trace_id=...}` suffix — so a metric→trace click in Grafana is impossible with
 * it. prom-client serves OpenMetrics with exemplars, which Grafana's Prometheus
 * datasource turns into a clickable "View in Tempo" diamond.
 *
 * Tracing stays on OTel (OTLP HTTP → Tempo); only the metrics serialization moves.
 */

type RequestLabels = "service_name" | "route" | "method" | "status_code";

type Metrics = {
  register: Registry<typeof Registry.OPENMETRICS_CONTENT_TYPE>;
  requestDuration: Histogram<RequestLabels>;
  serviceName: string;
};

// Next.js bundles the instrumentation hook (which runs the /metrics server) and
// the route handlers (which record observations) into SEPARATE module graphs, so
// a plain module-level singleton would be instantiated twice — the server would
// serve a different registry than the one the handlers write to. Cache on
// globalThis (same pattern as the Prisma client in ./db.ts) so both share one
// registry and one histogram.
const globalForMetrics = globalThis as unknown as {
  __minitaskMetrics?: Metrics;
};

function createMetrics(): Metrics {
  // Exemplars require the OpenMetrics exposition format; the default registry is
  // typed/bound to plain Prometheus text, so use a dedicated OpenMetrics registry.
  const register = new Registry<typeof Registry.OPENMETRICS_CONTENT_TYPE>();
  register.setContentType(Registry.OPENMETRICS_CONTENT_TYPE);

  // Process/runtime metrics (parity with what the OTel exporter used to surface).
  client.collectDefaultMetrics({ register });

  /**
   * Service label MUST come from the same variable as the trace resource
   * `service.name` (see src/instrumentation.node.ts) so the service filter stays
   * consistent across Prometheus, Tempo, and Loki.
   */
  const serviceName = process.env.OTEL_SERVICE_NAME || "minitask";

  /**
   * Per-request latency histogram. Base name kept as `app_request_duration` so the
   * generated series (`app_request_duration_bucket/_count/_sum`) match the existing
   * tracesToMetrics queries in the Grafana Tempo datasource without edits.
   */
  const requestDuration = new client.Histogram({
    name: "app_request_duration",
    help: "HTTP request duration in seconds",
    labelNames: ["service_name", "route", "method", "status_code"],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    enableExemplars: true,
    registers: [register],
  });

  return { register, requestDuration, serviceName };
}

const metrics = globalForMetrics.__minitaskMetrics ?? createMetrics();
globalForMetrics.__minitaskMetrics = metrics;

export const register = metrics.register;
export const requestDuration = metrics.requestDuration;
export const serviceName = metrics.serviceName;
