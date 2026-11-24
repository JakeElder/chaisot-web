import { every } from "hono/combine";
import { generateCookie, getCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { languageDetector } from "hono/language";

import { config } from "../config";
import { countryLocales, type Locale, locales } from "./messages";

export const LOCALE_COOKIE = "chaisot_locale";

// Cookies minted before locale re-keying hold bare country codes. Rewrite
// them ahead of detection so this request and the persisted cookie both
// carry the country's locale.
const upgradeLegacyCookie = createMiddleware(async (c, next) => {
  const value = getCookie(c, LOCALE_COOKIE);
  const upgraded =
    value && !(locales as readonly string[]).includes(value)
      ? countryLocales[value.toLowerCase()]
      : undefined;
  if (upgraded) {
    const rewritten = c.req
      .header("cookie")
      ?.split(/;\s*/)
      .filter((entry) => !entry.startsWith(`${LOCALE_COOKIE}=`))
      .concat(`${LOCALE_COOKIE}=${upgraded}`)
      .join("; ");
    if (rewritten) {
      c.req.raw.headers.set("cookie", rewritten);
    }
  }
  await next();
  if (
    upgraded &&
    !c.res.headers
      .getSetCookie()
      .some((cookie) => cookie.startsWith(`${LOCALE_COOKIE}=`))
  ) {
    c.res.headers.append(
      "set-cookie",
      generateCookie(LOCALE_COOKIE, upgraded, {
        httpOnly: true,
        sameSite: "Lax",
        secure: config.COOKIE_SECURE,
        path: "/",
        maxAge: 365 * 24 * 60 * 60,
      }),
    );
  }
});

export const detectLocale = every(
  upgradeLegacyCookie,
  languageDetector({
    supportedLanguages: [...locales],
    fallbackLanguage: "en",
    order: ["cookie", "header"],
    lookupCookie: LOCALE_COOKIE,
    caches: false,
  }),
);

export const localeFromCountry = (value: string): Locale | undefined =>
  (locales as readonly string[]).includes(value)
    ? (value as Locale)
    : countryLocales[value.toLowerCase()];
