"use client";

import { useTranslation } from "react-i18next";

import symbolUrl from "../../../assets/chaisot-symbol.webp?url&no-inline";
import type { CollectorDisplayState } from "../EmailCollector/status";
import css from "./CollectorStatus.module.css";

const statusKeys = {
  loading: "email-collector.status.loading",
  sending: "email-form.status.sending",
  resending: "email-form.status.resending",
  sent: "email-form.status.sent",
  delivered: "email-form.status.delivered",
  checking: "verification-form.status.checking",
  incorrect: "verification-form.status.incorrect",
  locked: "verification-form.status.locked",
  verified: "verification-form.status.verified",
  failed: "email-form.status.failed",
} as const;

const verificationStates = new Set<CollectorDisplayState>([
  "checking",
  "incorrect",
  "locked",
  "verified",
]);

export type CollectorStatusProps = {
  status: CollectorDisplayState;
};

export const CollectorStatus = ({ status }: CollectorStatusProps) => {
  const { t } = useTranslation();
  if (status === "idle" || status === "failed") {
    return null;
  }

  return (
    <span
      className={[css["status"], status === "verified" && css["verified"]]
        .filter(Boolean)
        .join(" ")}
      role="status"
      data-testid={
        verificationStates.has(status) ? "verification-status" : "email-status"
      }
    >
      {status === "verified" && (
        <img className={css["verified-icon"]} src={symbolUrl} alt="" />
      )}
      {t(statusKeys[status])}
    </span>
  );
};
