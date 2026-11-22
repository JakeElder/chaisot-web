"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import css from "./MessageBox.module.css";

export const MessageBox = ({
  id,
  children,
  testId,
  onClose,
  tone = "error",
}: {
  id?: string;
  children?: ReactNode;
  testId: string;
  onClose?: () => void;
  tone?: "error" | "success";
}) => {
  const { t } = useTranslation();
  if (children === undefined || children === null) {
    return null;
  }
  return (
    <div className={css["message-row"]}>
      <div
        className={`${css["message-box"]} ${css[tone]}`}
        id={id}
        role={tone === "error" ? "alert" : "status"}
        data-testid={testId}
      >
        <span>{children}</span>
        {onClose && (
          <button
            className={css["message-close"]}
            type="button"
            onClick={onClose}
          >
            {t("language-selector.action.close")}
          </button>
        )}
      </div>
    </div>
  );
};
