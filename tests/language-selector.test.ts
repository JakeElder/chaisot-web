import { existsSync } from "node:fs";

import { describe, expect, test } from "bun:test";
import flagCatalog from "pixel-flags/flags.json" with { type: "json" };

import {
  emblematicOption,
  getLocaleNames,
  localeCountry,
  localeOptions,
} from "../src/lib/i18n/locale-options";
import { countryLocales, locales, messages } from "../src/lib/i18n/messages";

describe("language selector options", () => {
  test("maps every flag to a supported locale", () => {
    expect(localeOptions).toHaveLength(flagCatalog.flags.length);
    for (const option of localeOptions) {
      expect(locales).toContain(option.locale);
      expect(option.nativeName).toBeTruthy();
      expect(option.englishName).toBeTruthy();
    }
  });

  test("reaches every locale from at least one option", () => {
    for (const locale of locales) {
      const rows = localeOptions.filter((option) => option.locale === locale);
      expect(rows.length).toBeGreaterThan(0);
      expect(emblematicOption(locale)).toBeDefined();
      expect(localeCountry(locale)).toBeTruthy();
    }
  });

  test("resolves the emblematic country for a locale", () => {
    expect(localeCountry("en")).toBe("gb");
    expect(localeCountry("ar")).toBe("sa");
    expect(localeCountry("pt")).toBe("br");
    expect(localeCountry("pt-PT")).toBe("pt");
    expect(localeCountry("es-AR")).toBe("ar");
    expect(localeCountry("mars")).toBe("mars");
    expect(emblematicOption("en")?.slug).toBe("gb-united-kingdom");
    expect(emblematicOption("th")?.slug).toBe("th-thailand");
  });

  test("labels rows with the language the country affords", () => {
    const bySlug = (slug: string) =>
      localeOptions.find((option) => option.slug === slug);
    expect(bySlug("th-thailand")).toMatchObject({
      locale: "th",
      nativeName: "ไทย",
      englishName: "Thai",
    });
    expect(bySlug("ar-argentina")?.locale).toBe("es-AR");
    expect(bySlug("sv-el-salvador")?.locale).toBe("es-EC");
    expect(bySlug("bn-brunei")?.locale).toBe("ms-BN");
    expect(bySlug("us-united-states")?.locale).toBe("en");
    expect(bySlug("mars")).toMatchObject({
      locale: "mars",
      nativeName: "Martian",
      englishName: "Martian",
    });
  });

  test("provides complete catalogs and package flags", () => {
    expect(locales).toHaveLength(102);
    expect(Object.keys(countryLocales)).toHaveLength(
      flagCatalog.flags.length + 1,
    );
    const messageKeys = Object.keys(messages.en).sort();
    for (const locale of locales) {
      expect(Object.keys(messages[locale]).sort()).toEqual(messageKeys);
    }

    for (const { slug } of flagCatalog.flags) {
      expect(
        existsSync(
          new URL(
            `../node_modules/pixel-flags/svg/${slug}.svg`,
            import.meta.url,
          ),
        ),
      ).toBe(true);
    }
  });

  test("derives native and English names from the platform", () => {
    expect(getLocaleNames("th")).toEqual({
      nativeName: "ไทย",
      englishName: "Thai",
    });
    expect(getLocaleNames("ja")).toEqual({
      nativeName: "日本語",
      englishName: "Japanese",
    });
    expect(getLocaleNames("da")).toEqual({
      nativeName: "Dansk",
      englishName: "Danish",
    });
    expect(getLocaleNames("mars")).toEqual({
      nativeName: "Martian",
      englishName: "Martian",
    });
  });
});
