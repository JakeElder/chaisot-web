"use client";

import { useTranslation } from "react-i18next";

import css from "./VerificationResend.module.css";

export type VerificationResendProps = {
  resendInSeconds?: number;
  resending?: boolean;
  onRequestCode: () => Promise<void>;
};

export const VerificationResend = ({
  resendInSeconds,
  resending,
  onRequestCode,
}: VerificationResendProps) => {
  const { t } = useTranslation();
  return (
    <>
      <span aria-hidden="true"> | </span>
      <button
        className={css["button"]}
        type="button"
        data-testid="verification-new-code"
        disabled={
          resending || (resendInSeconds !== undefined && resendInSeconds > 0)
        }
        onClick={() => void onRequestCode()}
      >
        {t("verification-form.action.request-another-otp")}{" "}
        {resendInSeconds
          ? t("verification-form.action.request-another-otp-in", {
              seconds: resendInSeconds,
            })
          : t("verification-form.action.request-another-otp-now")}
      </button>
    </>
  );
};
