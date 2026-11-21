"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Close, Languages } from "pixelarticons/react";
import type { KeyboardEvent, PointerEvent } from "react";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import css from "./LanguageSelector.module.css";

export type LanguageOption = {
  code: string;
  country: string;
  nativeName: string;
  englishName: string;
  flag: string;
};

export const defaultLanguages: LanguageOption[] = [
  {
    code: "en",
    country: "United Kingdom",
    nativeName: "English",
    englishName: "English",
    flag: "/flags/gb-united-kingdom.svg",
  },
  {
    code: "th",
    country: "Thailand",
    nativeName: "ไทย",
    englishName: "Thai",
    flag: "/flags/th-thailand.svg",
  },
].sort((a, b) => a.englishName.localeCompare(b.englishName));

type LanguageSelectorProps = {
  languages?: LanguageOption[];
  defaultLanguage?: string;
  initialOpen?: boolean;
  onSelect?: (language: LanguageOption) => void;
};

export const LanguageSelector = ({
  languages = defaultLanguages,
  defaultLanguage = "en",
  initialOpen = false,
  onSelect,
}: LanguageSelectorProps) => {
  const { t } = useTranslation();
  const [selectedCode, setSelectedCode] = useState(defaultLanguage);
  const [open, setOpen] = useState(initialOpen);
  const [query, setQuery] = useState("");
  const contentRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected =
    languages.find((language) => language.code === selectedCode) ??
    languages[0];
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleLanguages = useMemo(
    () =>
      languages.filter((language) =>
        `${language.country} ${language.code} ${language.nativeName} ${language.englishName}`
          .toLocaleLowerCase()
          .includes(normalizedQuery),
      ),
    [languages, normalizedQuery],
  );

  if (!selected) {
    return null;
  }

  const onOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
    }
  };

  const selectLanguage = (language: LanguageOption | null) => {
    if (!language) {
      return;
    }
    setSelectedCode(language.code);
    onSelect?.(language);
    setOpen(false);
    setQuery("");
  };

  const onPopupKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key === "Escape" &&
      document.activeElement === searchRef.current
    ) {
      event.preventDefault();
      event.stopPropagation();
      searchRef.current?.blur();
    }
  };

  const onPopupPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (contentRef.current?.contains(event.target as Node)) {
      return;
    }
    if (document.activeElement === searchRef.current) {
      event.preventDefault();
      searchRef.current?.blur();
      return;
    }
    onOpenChange(false);
  };

  return (
    <div className={css["root"]}>
      <Combobox.Root
        items={visibleLanguages}
        filter={null}
        value={selected}
        open={open}
        onOpenChange={onOpenChange}
        onValueChange={selectLanguage}
        inputValue={query}
        onInputValueChange={setQuery}
        itemToStringLabel={(language) => language.englishName}
        itemToStringValue={(language) => language.code}
        modal
      >
        <Combobox.Trigger
          className={css["trigger"]}
          aria-label={t("language-selector.trigger.aria", {
            language: selected.englishName,
          })}
          data-testid="language-selector"
        >
          <Languages className={css["trigger-icon"]} aria-hidden="true" />
          <img
            className={css["trigger-flag"]}
            src={selected.flag}
            width={16}
            height={12}
            alt=""
          />
        </Combobox.Trigger>

        <Combobox.Portal>
          <Combobox.Backdrop className={css["backdrop"]} />
          <Combobox.Positioner
            className={css["positioner"]}
            positionMethod="fixed"
            style={{
              inset: 0,
              width: "100vw",
              height: "100dvh",
              transform: "none",
            }}
          >
            <Combobox.Popup
              className={css["popover"]}
              role="dialog"
              aria-modal="true"
              aria-label={t("language-selector.dialog.aria")}
              onKeyDownCapture={onPopupKeyDown}
              onPointerDown={onPopupPointerDown}
            >
              <div ref={contentRef} className={css["content"]}>
                <div className={css["header"]}>
                  <Combobox.Label>
                    {t("language-selector.label")}
                  </Combobox.Label>
                  <button
                    className={css["close"]}
                    type="button"
                    onClick={() => onOpenChange(false)}
                  >
                    {t("language-selector.action.close")}
                  </button>
                </div>

                <div className={css["search-field"]}>
                  <Combobox.Input
                    ref={searchRef}
                    className={css["search"]}
                    type="search"
                    placeholder={t("language-selector.search.label-current")}
                    aria-label={t("language-selector.search.label-current")}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {query ? (
                    <button
                      className={css["search-clear"]}
                      type="button"
                      aria-label={t("language-selector.search.clear-aria")}
                      onClick={() => {
                        setQuery("");
                        searchRef.current?.focus();
                      }}
                    >
                      <Close aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                <Combobox.Empty className={css["empty"]}>
                  {t("language-selector.empty")}
                </Combobox.Empty>
                <Combobox.List className={css["options"]}>
                  {(language: LanguageOption) => (
                    <Combobox.Item
                      className={css["option"]}
                      key={language.code}
                      value={language}
                    >
                      <img
                        className={css["option-flag"]}
                        src={language.flag}
                        width={24}
                        height={18}
                        alt=""
                      />
                      <span className={css["option-label"]}>
                        <span>{language.nativeName}</span>
                        {language.nativeName !== language.englishName ? (
                          <span className={css["english-name"]}>
                            {language.englishName}
                          </span>
                        ) : null}
                      </span>
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </div>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
};
