import { describe, expect, test } from "bun:test";

import {
  canResend,
  getCollectorDisplayState,
} from "../src/components/ui/EmailCollector/status";

describe("collector display state", () => {
  test("loading takes precedence over transport and verification states", () => {
    expect(
      getCollectorDisplayState({
        loading: true,
        state: "delivered",
        verificationState: "valid",
      }),
    ).toBe("loading");
  });

  test("resending takes precedence over delivery and verification states", () => {
    expect(
      getCollectorDisplayState({
        resending: true,
        state: "delivered",
        verificationState: "incorrect",
      }),
    ).toBe("resending");
  });

  test("verification outcomes take precedence over delivery states", () => {
    expect(
      getCollectorDisplayState({
        state: "sent",
        verificationState: "checking",
      }),
    ).toBe("checking");
    expect(
      getCollectorDisplayState({
        state: "delivered",
        verificationState: "valid",
      }),
    ).toBe("verified");
  });

  test("submitted and sending share the sending indicator", () => {
    for (const state of ["submitted", "sending"] as const) {
      expect(
        getCollectorDisplayState({ state, verificationState: "idle" }),
      ).toBe("sending");
    }
  });

  test("passes through idle, sent, delivered, and failed states", () => {
    for (const state of ["idle", "sent", "delivered", "failed"] as const) {
      expect(
        getCollectorDisplayState({ state, verificationState: "idle" }),
      ).toBe(state);
    }
  });
});

describe("collector resend availability", () => {
  test("allows resend for sent and delivered codes", () => {
    for (const state of ["sent", "delivered"] as const) {
      for (const verificationState of [
        "idle",
        "incorrect",
        "locked",
      ] as const) {
        expect(canResend({ state, verificationState })).toBe(true);
      }
    }
  });

  test("hides resend while loading, checking, verified, or unsent", () => {
    expect(
      canResend({ loading: true, state: "sent", verificationState: "idle" }),
    ).toBe(false);
    expect(canResend({ state: "sent", verificationState: "checking" })).toBe(
      false,
    );
    expect(canResend({ state: "delivered", verificationState: "valid" })).toBe(
      false,
    );
    expect(
      canResend({
        resending: true,
        state: "delivered",
        verificationState: "idle",
      }),
    ).toBe(false);
    expect(canResend({ state: "idle", verificationState: "idle" })).toBe(false);
  });
});
