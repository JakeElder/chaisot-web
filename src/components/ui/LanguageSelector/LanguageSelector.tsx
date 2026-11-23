"use client";

import flagCatalog from "pixel-flags/flags.json" with { type: "json" };
import { useState } from "react";
import { useTranslation } from "react-i18next";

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
  country: string;
  nativeName: string;
  englishName: string;
  flag: string;
};

const languageNames: LanguageOption[] = [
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
  {
    code: "fr",
    country: "France",
    nativeName: "Français",
    englishName: "French",
    flag: "/flags/fr-france.svg",
  },
  {
    code: "ja",
    country: "Japan",
    nativeName: "日本語",
    englishName: "Japanese",
    flag: "/flags/jp-japan.svg",
  },
  {
    code: "ar",
    country: "Saudi Arabia",
    nativeName: "العربية",
    englishName: "Arabic",
    flag: "/flags/sa-saudi-arabia.svg",
  },
  {
    code: "de",
    country: "Germany",
    nativeName: "Deutsch",
    englishName: "German",
    flag: "/flags/de-germany.svg",
  },
  {
    code: "es",
    country: "Spain",
    nativeName: "Español",
    englishName: "Spanish",
    flag: "/flags/es-spain.svg",
  },
  {
    code: "it",
    country: "Italy",
    nativeName: "Italiano",
    englishName: "Italian",
    flag: "/flags/it-italy.svg",
  },
  {
    code: "pt",
    country: "Portugal",
    nativeName: "Português",
    englishName: "Portuguese",
    flag: "/flags/pt-portugal.svg",
  },
  {
    code: "nl",
    country: "Netherlands",
    nativeName: "Nederlands",
    englishName: "Dutch",
    flag: "/flags/nl-netherlands.svg",
  },
  {
    code: "ko",
    country: "South Korea",
    nativeName: "한국어",
    englishName: "Korean",
    flag: "/flags/kr-south-korea.svg",
  },
  {
    code: "zh",
    country: "China",
    nativeName: "中文",
    englishName: "Chinese",
    flag: "/flags/cn-china.svg",
  },
  {
    code: "vi",
    country: "Vietnam",
    nativeName: "Tiếng Việt",
    englishName: "Vietnamese",
    flag: "/flags/vn-vietnam.svg",
  },
  {
    code: "id",
    country: "Indonesia",
    nativeName: "Bahasa Indonesia",
    englishName: "Indonesian",
    flag: "/flags/id-indonesia.svg",
  },
  {
    code: "ms",
    country: "Malaysia",
    nativeName: "Bahasa Melayu",
    englishName: "Malay",
    flag: "/flags/my-malaysia.svg",
  },
  {
    code: "hi",
    country: "India",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    flag: "/flags/in-india.svg",
  },
  {
    code: "bn",
    country: "Bangladesh",
    nativeName: "বাংলা",
    englishName: "Bengali",
    flag: "/flags/bd-bangladesh.svg",
  },
  {
    code: "ru",
    country: "Russia",
    nativeName: "Русский",
    englishName: "Russian",
    flag: "/flags/ru-russia.svg",
  },
  {
    code: "tr",
    country: "Turkey",
    nativeName: "Türkçe",
    englishName: "Turkish",
    flag: "/flags/tr-turkey.svg",
  },
  {
    code: "pl",
    country: "Poland",
    nativeName: "Polski",
    englishName: "Polish",
    flag: "/flags/pl-poland.svg",
  },
  {
    code: "sv",
    country: "Sweden",
    nativeName: "Svenska",
    englishName: "Swedish",
    flag: "/flags/se-sweden.svg",
  },
  {
    code: "da",
    country: "Denmark",
    nativeName: "Dansk",
    englishName: "Danish",
    flag: "/flags/dk-denmark.svg",
  },
  {
    code: "no",
    country: "Norway",
    nativeName: "Norsk",
    englishName: "Norwegian",
    flag: "/flags/no-norway.svg",
  },
  {
    code: "fi",
    country: "Finland",
    nativeName: "Suomi",
    englishName: "Finnish",
    flag: "/flags/fi-finland.svg",
  },
].sort((a, b) => a.englishName.localeCompare(b.englishName));

const languageNamesBySlug = new Map(
  languageNames.map((language) => [
    language.flag.split("/").at(-1)?.replace(".svg", ""),
    language,
  ]),
);

export const defaultLanguages: LanguageOption[] = flagCatalog.flags.map(
  ({ code, name, slug }) => {
    const existing = languageNamesBySlug.get(slug);
    return {
      code: slug === "gb-united-kingdom" ? "en" : (code ?? slug),
      slug,
      country: name,
      nativeName: existing?.nativeName ?? name,
      englishName: existing?.englishName ?? name,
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
