"use client";

import flagCatalog from "pixel-flags/flags.json" with { type: "json" };
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { getLanguageNames } from "./languageNames";
import css from "./LanguageSelector.module.css";

const flagUrls = import.meta.glob<string>(
  "/node_modules/pixel-flags/svg/*.svg",
  {
    eager: true,
    query: "?url&no-inline",
    import: "default",
  },
);

export type LanguageOption = {
  code: string;
  slug?: string;
  nativeName: string;
  englishName: string;
  flag: string;
};

export const defaultLanguages: LanguageOption[] = flagCatalog.flags.map(
  ({ code, name, slug }) => {
    const names = getLanguageNames(code, slug);
    return {
      code: slug === "gb-united-kingdom" ? "en" : (code ?? slug),
      slug,
      nativeName: names.nativeName ?? name,
      englishName: names.englishName ?? name,
      flag: flagUrls[`/node_modules/pixel-flags/svg/${slug}.svg`],
    };
  },
);

type LanguageSelectorProps = {
  languages?: LanguageOption[];
  defaultLanguage?: string;
  onSelect?: (language: LanguageOption) => void;
};

export const LanguageSelector = ({
  languages = defaultLanguages,
  defaultLanguage = "en",
  onSelect,
}: LanguageSelectorProps) => {
  const { t } = useTranslation();
  const [selectedCode, setSelectedCode] = useState(defaultLanguage);
  const [open, setOpen] = useState(false);
  const selected =
    languages.find((language) => language.code === selectedCode) ??
    languages[0];

  if (!selected) {
    return null;
  }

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
        onClick={() => setOpen((current) => !current)}
      >
        <span>
          {t("language-selector.trigger.label")}: {selected.nativeName}
        </span>
        <img
          className={css["label-flag"]}
          src={selected.flag}
          width={12}
          height={9}
          alt=""
        />
      </button>
      {open && (
        <div
          id="language-options"
          className={css["options"]}
          data-testid="language-options"
        >
          {languages.map((language) => (
            <button
              className={css["option"]}
              key={language.slug ?? language.code}
              type="button"
              aria-pressed={language.code === selected.code}
              data-testid={`language-option-${language.slug ?? language.code}`}
              onClick={() => {
                setSelectedCode(language.code);
                setOpen(false);
                onSelect?.(language);
              }}
            >
              <img
                className={css["option-flag"]}
                src={language.flag}
                width={12}
                height={9}
                alt=""
              />
              <span>{language.nativeName}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
