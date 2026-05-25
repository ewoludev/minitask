import { createServer } from 'node:http';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from '@opentelemetry/semantic-conventions';
import { register } from './shared/lib/metrics';

const resource = resourceFromAttributes({
  [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME || 'minitask',
  [ATTR_SERVICE_VERSION]: '0.1.0',
  'deployment.environment.name': process.env.NODE_ENV || 'development',
});

// Metrics are served by prom-client (OpenMetrics + exemplars), not the OTel
// Prometheus exporter, which cannot serialize exemplars. This standalone HTTP
// server replaces the one the OTel exporter used to run — same port (9464) and
// path (/metrics), so the Prometheus scrape config is unchanged.
const metricsServer = createServer(async (req, res) => {
  if (req.url === '/metrics') {
    try {
      const body = await register.metrics();
      res.writeHead(200, { 'content-type': register.contentType });
      res.end(body);
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
    }
    return;
  }
  res.writeHead(404);
  res.end();
});
metricsServer.listen(9464, '0.0.0.0');

const sdk = new NodeSDK({
  resource,
  traceExporter: new OTLPTraceExporter(),
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-fs': { enabled: false },
      '@opentelemetry/instrumentation-dns': { enabled: false },
    }),
  ],
});

sdk.start();

const shutdown = async () => {
  metricsServer.close();
  await sdk.shutdown().catch(() => undefined);
};
process.on('SIGTERM', () => void shutdown().finally(() => process.exit(0)));
process.on('SIGINT', () => void shutdown().finally(() => process.exit(0)));
