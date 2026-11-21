import type { SPEC } from "../../src/lib/env";

type ConfigKey = keyof typeof SPEC;

/** Complete base because process-global mock.module makes partial configs unsafe.
 * Override only varied keys; descriptors preserve getter-backed mutable state. */
const BASE = {
  ABUSE_PROTECTION_LOG_LEVEL: "none",
  APP_POOL_CONNECTION_TIMEOUT_MS: 5_000,
  APP_POOL_IDLE_TIMEOUT_MS: 10_000,
  APP_POOL_MAX: 5,
  CAP_API_ENDPOINT: "https://cap.test/8f97254ef5/",
  CAP_SECRET: "cap-secret",
  CAP_SITEVERIFY_URL: "http://cap.test/8f97254ef5/siteverify",
  COOKIE_SECURE: true,
  COUNTER_POLL_INTERVAL: 1000,
  EMAIL_EVENTS_BEARER_AUTH_TOKEN: "test-token",
  EMAIL_EVENTS_PORT: 8081,
  EMAIL_EVENTS_RECONCILE_INTERVAL_MS: 20_000,
  EMAIL_RESEND_COOLDOWN_MS: 60_000,
  LOG_LEVEL: "info",
  MAIL_PRODUCER_BEARER_AUTH_TOKEN: "test-token",
  MAIL_PRODUCER_URL: "http://test-mailer",
  OTEL_BAGGAGE_EGRESS_HOSTS: "",
  OTEL_ENABLED: false,
  OTEL_EXPORTER_OTLP_ENDPOINT: "http://collector.test",
  OTEL_PG_ENHANCED_REPORTING: false,
  OTEL_PG_IGNORE_CONNECT_SPANS: false,
  OTEL_PG_SQL_COMMENTER: false,
  OTEL_RESOURCE_ATTRIBUTES: "",
  OTEL_SERVICE_NAME: "chaisot-web",
  PG_DSN: "postgres://test:test@localhost:5432/test",
  PORT: 3000,
  RUNTIME_CONFIG_BACKEND: "file",
  RUNTIME_CONFIG_FILE: "./runtime.config.json",
  RUNTIME_CONFIG_NAMESPACE: "chaisot-web",
  RUNTIME_CONFIG_VALKEY_DSN: "",
  SU_AUTH_TOKEN: "su-test",
  TELEMETRY_TRACE_DOMAIN_PREFIX: "chaisot-web-trace",
  APP_VALKEY_DSN:
    "valkey://chaisot-web:test-password@x-chaisot-web-valkey-svc.test:6379/0",
  WAKU_ALLOWED_HOSTS: "",
} satisfies Record<ConfigKey, unknown>;

export const configWith = (
  overrides: Partial<Record<ConfigKey, unknown>> = {},
) => {
  const config: Record<string, unknown> = { ...BASE };
  for (const key of Reflect.ownKeys(overrides) as string[]) {
    Object.defineProperty(
      config,
      key,
      Object.getOwnPropertyDescriptor(overrides, key) as PropertyDescriptor,
    );
  }
  return config;
};
