import type { Span, SpanAttributes } from "@opentelemetry/api";
import { describe, expect, test } from "bun:test";

import {
  stampInteractiveSpan,
  traceSampleBucket,
} from "../src/lib/trace-sampling";

const SESSION_ID = "018f2f6c-8f8d-7b4e-9f4a-3e7a1f4d2c10";
const TRACE_ID = "4bf92f3577b34da6a225529e5d0ee3b0";

describe("traceSampleBucket", () => {
  test("matches the chaisot-web domain contract fixtures", () => {
    const fixtures = [
      ["", 6949],
      [SESSION_ID, 547],
      ["6f1c77a4-32a2-4f0b-bf51-4b8a2e5f9d00", 3653],
      ["correlation-tag", 4647],
      [TRACE_ID, 3961],
    ] as const;

    for (const [stableID, bucket] of fixtures) {
      expect(traceSampleBucket(stableID, "chaisot-web-trace")).toBe(bucket);
    }
  });

  test("supports an app-specific domain prefix", () => {
    expect(traceSampleBucket("", "example-trace")).toBe(6992);
    expect(traceSampleBucket(SESSION_ID, "example-trace")).toBe(5912);
  });

  test("is deterministic and always returns an in-range integer", () => {
    for (let i = 0; i < 128; i += 1) {
      const stableID = `session-${i}`;
      const bucket = traceSampleBucket(stableID);
      expect(bucket).toBe(traceSampleBucket(stableID));
      expect(Number.isInteger(bucket)).toBe(true);
      expect(bucket).toBeGreaterThanOrEqual(0);
      expect(bucket).toBeLessThanOrEqual(9999);
    }
  });
});

describe("stampInteractiveSpan", () => {
  const makeSpan = () => {
    const attributes: SpanAttributes = {};
    const span = {
      spanContext: () => ({ traceId: TRACE_ID }),
      setAttributes: (values: SpanAttributes) => {
        Object.assign(attributes, values);
        return span;
      },
    } as unknown as Span;
    return { span, attributes };
  };

  test("uses trace-ID fallback without retaining the identifier", () => {
    const { span, attributes } = makeSpan();
    stampInteractiveSpan(span);
    expect(attributes).toEqual({
      "telemetry.class": "interactive",
      "telemetry.sample.bucket": 3961,
    });
  });

  test("replaces the fallback bucket with the durable session cohort", () => {
    const { span, attributes } = makeSpan();
    stampInteractiveSpan(span);
    stampInteractiveSpan(span, SESSION_ID);
    expect(attributes).toEqual({
      "telemetry.class": "interactive",
      "telemetry.sample.bucket": 547,
    });
  });
});
