"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import xIconUrl from "../../../assets/icons/x.svg?url&no-inline";
import css from "./MessageBox.module.css";

export const MessageBox = ({
  id,
  children,
  testId,
  onClose,
  className,
  tone = "error",
}: {
  id?: string;
  children?: ReactNode;
  testId: string;
  onClose?: () => void;
  className?: string;
  tone?: "error" | "success";
}) => {
  const { t } = useTranslation();
  if (children === undefined || children === null) {
    return null;
  }
  return (
    <div className={`${css["message-row"]} ${css[tone]} ${className ?? ""}`}>
      <div
        className={css["message-box"]}
        id={id}
        role={tone === "error" ? "alert" : "status"}
        data-testid={testId}
      >
        <span>{children}</span>
      </div>
      {onClose && (
        <button
          className={css["message-close"]}
          type="button"
          aria-label={t("language-selector.action.close")}
          onClick={onClose}
        >
          <span
            className={css["message-close-icon"]}
            style={{
              WebkitMaskImage: `url(${xIconUrl})`,
              maskImage: `url(${xIconUrl})`,
            }}
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
};
