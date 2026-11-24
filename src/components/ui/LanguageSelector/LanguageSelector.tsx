"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import earthIconUrl from "../../../assets/icons/earth.svg?url&no-inline";
import xIconUrl from "../../../assets/icons/x.svg?url&no-inline";
import type { LocaleOption } from "../../../lib/i18n/locale-options";
import type { Locale } from "../../../lib/i18n/messages";
import css from "./LanguageSelector.module.css";

const flagUrls = import.meta.glob<string>(
  "/node_modules/pixel-flags/svg/*.svg",
  {
    eager: true,
    query: "?url&no-inline",
    import: "default",
  },
);

const flagUrl = (slug: string) =>
  flagUrls[`/node_modules/pixel-flags/svg/${slug}.svg`];

type LanguageSelectorProps = {
  locale: Locale;
  options: LocaleOption[];
  country?: string;
};

export const LanguageSelector = ({
  locale,
  options,
  country,
}: LanguageSelectorProps) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // The persisted pair wins; header-detected locales fall back to the emblem.
  const selected =
    options.find(
      (option) => option.locale === locale && option.country === country,
    ) ??
    options.find((option) => option.emblematic && option.locale === locale) ??
    options.find((option) => option.locale === locale) ??
    options[0];

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleOptions = useMemo(
    () =>
      options.filter((option) =>
        `${option.countryName} ${option.locale} ${option.nativeName} ${option.englishName}`
          .toLocaleLowerCase()
          .includes(normalizedQuery),
      ),
    [options, normalizedQuery],
  );

  if (!selected) {
    return null;
  }

  const toggleOpen = () =>
    setOpen((current) => {
      if (current) {
        setQuery("");
      }
      return !current;
    });

  return (
    <div className={css["root"]}>
      <button
        className={css["label"]}
        type="button"
        aria-expanded={open}
        aria-controls="language-options"
        aria-label={t("language-selector.trigger.aria", {
          language: selected.englishName,
        })}
        data-testid="language-selector"
        onClick={toggleOpen}
      >
        <img
          className={css["label-icon"]}
          src={earthIconUrl}
          width={12}
          height={12}
          alt=""
        />
        <img
          className={css["label-flag"]}
          src={flagUrl(selected.flagSlug)}
          width={12}
          height={9}
          alt=""
        />
        <span>{selected.nativeName}</span>
      </button>
      {open && (
        <div
          id="language-options"
          className={css["expanded"]}
          data-testid="language-options"
        >
          <div className={css["search-field"]}>
            <input
              className={css["search"]}
              type="search"
              placeholder={t("language-selector.search.label-current")}
              aria-label={t("language-selector.search.label-current")}
              autoComplete="off"
              spellCheck={false}
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button
                className={css["search-clear"]}
                type="button"
                aria-label={t("language-selector.search.clear-aria")}
                onClick={() => {
                  setQuery("");
                }}
              >
                <img src={xIconUrl} width={12} height={12} alt="" />
              </button>
            ) : null}
          </div>
          <div className={css["options"]}>
            {visibleOptions.map((option) => (
              <a
                className={css["option"]}
                key={option.slug}
                href={`?lang=${encodeURIComponent(option.locale)}&country=${encodeURIComponent(option.country)}`}
                aria-current={
                  option.slug === selected.slug ? "true" : undefined
                }
                data-testid={`language-option-${option.slug}`}
              >
                <img
                  className={css["option-flag"]}
                  src={flagUrl(option.flagSlug)}
                  width={16}
                  height={12}
                  alt=""
                />
                <span className={css["option-label"]}>
                  <span>{option.countryName}</span>
                  <span className={css["language"]}>{option.nativeName}</span>
                </span>
              </a>
            ))}
          </div>
          {visibleOptions.length === 0 ? (
            <span className={css["empty"]}>{t("language-selector.empty")}</span>
          ) : null}
        </div>
      )}
    </div>
  );
};

export type { LocaleOption };
