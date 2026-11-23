import { existsSync } from "node:fs";

import { describe, expect, test } from "bun:test";
import flagCatalog from "pixel-flags/flags.json" with { type: "json" };

import { locales, messages } from "../src/lib/i18n/messages";

const flags = flagCatalog.flags.map(({ code, slug }) => ({
  code: slug === "gb-united-kingdom" ? "en" : (code ?? slug),
  flag: `../node_modules/pixel-flags/svg/${slug}.svg`,
}));

describe("language selector locales", () => {
  test("aligns every supported locale with a selector option", () => {
    expect(locales).toHaveLength(201);
    for (const flag of flags) {
      expect(locales.some((locale) => locale === flag.code)).toBe(true);
    }
    expect(new Set(flags.map((flag) => flag.flag)).size).toBe(flags.length);
    expect(new Set(flags.map((flag) => flag.code)).size).toBe(flags.length);
  });

  test("provides complete catalogs and package flags", () => {
    expect(flags).toHaveLength(200);
    const messageKeys = Object.keys(messages.en).sort();
    for (const locale of locales) {
      expect(Object.keys(messages[locale]).sort()).toEqual(messageKeys);
    }

    for (const language of flags) {
      expect(existsSync(new URL(language.flag, import.meta.url))).toBe(true);
    }
  });
});
