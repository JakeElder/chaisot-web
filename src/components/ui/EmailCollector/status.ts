export type CollectorState =
  "idle" | "submitted" | "sending" | "sent" | "delivered" | "failed";

export type ClientVerificationState =
  "idle" | "checking" | "incorrect" | "locked" | "valid";

export type CollectorDisplayState =
  | "idle"
  | "loading"
  | "sending"
  | "resending"
  | "sent"
  | "delivered"
  | "checking"
  | "incorrect"
  | "locked"
  | "verified"
  | "failed";

type CollectorStatusInput = {
  loading?: boolean;
  resending?: boolean;
  state: CollectorState;
  verificationState: ClientVerificationState;
};

export const getCollectorDisplayState = ({
  loading = false,
  resending = false,
  state,
  verificationState,
}: CollectorStatusInput): CollectorDisplayState => {
  if (loading) {
    return "loading";
  }
  if (resending) {
    return "resending";
  }
  switch (verificationState) {
    case "checking":
    case "incorrect":
    case "locked":
      return verificationState;
    case "valid":
      return "verified";
  }
  switch (state) {
    case "submitted":
    case "sending":
      return "sending";
    case "sent":
    case "delivered":
    case "failed":
    case "idle":
      return state;
  }
};

export const canResend = ({
  loading = false,
  resending = false,
  state,
  verificationState,
}: CollectorStatusInput): boolean =>
  !loading &&
  !resending &&
  (state === "sent" || state === "delivered") &&
  verificationState !== "checking" &&
  verificationState !== "valid";
