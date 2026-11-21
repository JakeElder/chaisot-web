import { describe, expect, test } from "bun:test";

import { buildEnvReport, renderEnvReport } from "../src/lib/env";

const VALID = {
  PG_DSN: "postgres://test:test@10.10.0.30:5432/chaisot_web?sslmode=disable",
  RUNTIME_CONFIG_VALKEY_DSN: "valkey://test:test@10.10.0.160:6379/0",
  APP_VALKEY_DSN:
    "valkey://test:test@x-chaisot-web-valkey-svc.chaisot-web.svc.cluster.local:6379/0",
  COOKIE_SECURE: "true",
  MAIL_PRODUCER_URL: "http://producer",
  MAIL_PRODUCER_BEARER_AUTH_TOKEN: "a".repeat(32),
  EMAIL_EVENTS_BEARER_AUTH_TOKEN: "b".repeat(32),
  CAP_API_ENDPOINT: "https://cap.chaisot.test/8f97254ef5/",
  CAP_SITEVERIFY_URL:
    "http://cap-standalone.cap.svc.cluster.local:3000/8f97254ef5/siteverify",
  CAP_SECRET: "test-cap-secret",
  SU_AUTH_TOKEN: "c".repeat(32),
  OTEL_EXPORTER_OTLP_ENDPOINT: "http://10.10.0.141:4318",
};

describe("buildEnvReport", () => {
  test("orders rows alphabetically by environment key", () => {
    const keys = buildEnvReport(VALID).rows.map((row) => row.key);
    expect(keys).toEqual([...keys].sort());
  });

  test("masks secrets, prints config in full, marks defaults", () => {
    const report = buildEnvReport(VALID);
    expect(report.ok).toBe(true);
    const rows = Object.fromEntries(report.rows.map((r) => [r.key, r]));

    expect(rows.PG_DSN.display).toBe(
      "postgres://test:****@10.10.0.30:5432/chaisot_web?sslmode=disable",
    );
    expect(rows.MAIL_PRODUCER_BEARER_AUTH_TOKEN.display).toBe(
      "[set, 32 chars]",
    );
    expect(rows.RUNTIME_CONFIG_VALKEY_DSN.display).toBe(
      "valkey://test:****@10.10.0.160:6379/0",
    );
    expect(rows.APP_VALKEY_DSN.display).toBe(
      "valkey://test:****@x-chaisot-web-valkey-svc.chaisot-web.svc.cluster.local:6379/0",
    );
    expect(rows.RUNTIME_CONFIG_BACKEND.display).toBe("file");
    expect(rows.OTEL_ENABLED).toEqual({
      key: "OTEL_ENABLED",
      display: "false",
      source: "default",
    });
    expect(rows.PG_DSN.source).toBe("env");
  });

  test("never throws: missing vars are reported, not fatal", () => {
    const report = buildEnvReport({});
    expect(report.ok).toBe(false);
    expect(report.errors.length).toBeGreaterThan(0);
    const pg = report.rows.find((r) => r.key === "PG_DSN")!;
    expect(pg.source).toBe("missing");
    const valkey = report.rows.find((r) => r.key === "APP_VALKEY_DSN")!;
    expect(valkey.source).toBe("missing");
  });

  test("defaults still materialize when another var fails validation", () => {
    const report = buildEnvReport({});
    const rows = Object.fromEntries(report.rows.map((r) => [r.key, r]));
    expect(rows.OTEL_ENABLED).toEqual({
      key: "OTEL_ENABLED",
      display: "false",
      source: "default",
    });
    expect(rows.LOG_LEVEL.display).toBe("info");
    expect(rows.ABUSE_PROTECTION_LOG_LEVEL).toEqual({
      key: "ABUSE_PROTECTION_LOG_LEVEL",
      display: "none",
      source: "default",
    });
    expect(rows.OTEL_RESOURCE_ATTRIBUTES).toEqual({
      key: "OTEL_RESOURCE_ATTRIBUTES",
      display: "",
      source: "default",
    });
    expect(rows.TELEMETRY_TRACE_DOMAIN_PREFIX).toEqual({
      key: "TELEMETRY_TRACE_DOMAIN_PREFIX",
      display: "chaisot-web-trace",
      source: "default",
    });
    expect(report.errors.join()).not.toContain("undefined");
  });

  test("rejects a blank trace domain prefix", () => {
    const report = buildEnvReport({
      ...VALID,
      TELEMETRY_TRACE_DOMAIN_PREFIX: " \t",
    });
    expect(report.ok).toBe(false);
    expect(report.errors.join("; ")).toContain("TELEMETRY_TRACE_DOMAIN_PREFIX");
  });

  test("requires endpoint settings when a Cap secret enables protection", () => {
    const env: Record<string, string> = { ...VALID };
    delete env.CAP_API_ENDPOINT;
    delete env.CAP_SITEVERIFY_URL;
    const report = buildEnvReport(env);
    const rows = Object.fromEntries(report.rows.map((row) => [row.key, row]));
    expect(report.ok).toBe(false);
    expect(rows.CAP_API_ENDPOINT.source).toBe("missing");
    expect(rows.CAP_SITEVERIFY_URL.source).toBe("missing");
  });

  test("allows absent or empty Cap secrets without endpoint settings", () => {
    for (const secret of [undefined, ""]) {
      const env: Record<string, string> = { ...VALID };
      delete env.CAP_API_ENDPOINT;
      delete env.CAP_SITEVERIFY_URL;
      delete env.CAP_SECRET;
      if (secret !== undefined) {
        env.CAP_SECRET = secret;
      }
      const report = buildEnvReport(env);
      const rows = Object.fromEntries(report.rows.map((row) => [row.key, row]));
      expect(report.ok).toBe(true);
      expect(rows.CAP_API_ENDPOINT.display).toBe("");
      expect(rows.CAP_SITEVERIFY_URL.display).toBe("");
      expect(rows.CAP_SECRET.display).toBe(
        secret === undefined ? "" : "[empty]",
      );
    }
  });

  test("render keeps secret material out of the output", () => {
    const out = renderEnvReport(buildEnvReport(VALID));
    const dsnCredentials = VALID.PG_DSN.match(/\/\/([^@]+)@/)![1];
    expect(out).not.toContain(dsnCredentials);
    const valkeyCredentials =
      VALID.RUNTIME_CONFIG_VALKEY_DSN.match(/\/\/([^@]+)@/)![1];
    expect(out).not.toContain(valkeyCredentials);
    const appValkeyCredentials = VALID.APP_VALKEY_DSN.match(/\/\/([^@]+)@/)![1];
    expect(out).not.toContain(appValkeyCredentials);
    expect(out).not.toContain("test-cap-secret");
    expect(out).toContain("postgres://test:****@10.10.0.30");
  });
});
