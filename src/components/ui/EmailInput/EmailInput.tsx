"use client";

import { useTranslation } from "react-i18next";

import circleAlertIconUrl from "../../../assets/icons/circle-alert.svg?url&no-inline";
import type { FieldProps } from "../../../lib/form-field";
import type { ControlVisualState } from "../control-state";
import css from "./EmailInput.module.css";

export type EmailInputProps = {
  field: FieldProps;
  errorKey?: string;
  disabled: boolean;
  loading?: boolean;
  verified?: boolean;
};

export const EmailInput = ({
  field,
  errorKey,
  disabled,
  loading = false,
  verified = false,
}: EmailInputProps) => {
  const { t } = useTranslation();
  const visualState: ControlVisualState = verified
    ? "success"
    : disabled || loading
      ? "busy"
      : "interactive";
  return (
    <span className={css["wrapper"]} data-error={errorKey ? true : undefined}>
      <input
        {...field}
        className={css["input"]}
        type="email"
        autoComplete="email"
        maxLength={254}
        placeholder={t("email-form.placeholder")}
        aria-invalid={errorKey ? true : undefined}
        data-visual-state={visualState}
        aria-describedby={errorKey ? "email-error" : undefined}
        data-testid="email-address"
        disabled={disabled}
      />
      {errorKey && (
        <img className={css["error-icon"]} src={circleAlertIconUrl} alt="" />
      )}
    </span>
  );
};
