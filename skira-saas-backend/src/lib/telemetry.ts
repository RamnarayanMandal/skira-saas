import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { systemLogger } from './logger';

export const initTelemetry = () => {
  const sdk = new NodeSDK({
    traceExporter: new OTLPTraceExporter({
      // Configure your OTLP endpoint, e.g., your Signoz instance
      // url: 'http://<signoz-host>:4318/v1/traces',
    }),
    instrumentations: [getNodeAutoInstrumentations()],
    // You can add serviceName, serviceVersion, etc. here
  });

  sdk.start();

  systemLogger.info('Telemetry initialized successfully', {
    event: 'telemetry_initialized',
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    sdk
      .shutdown()
      .then(() => {
        systemLogger.info('Telemetry terminated successfully', {
          event: 'telemetry_terminated',
        });
      })
      .catch(error => {
        systemLogger.error('Error terminating telemetry', error, {
          event: 'telemetry_termination_error',
        });
      })
      .finally(() => process.exit(0));
  });
};
