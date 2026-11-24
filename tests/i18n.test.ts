import { beforeEach, describe, expect, mock, test } from "bun:test";
import { Hono } from "hono";
import type { LanguageVariables } from "hono/language";

import { messages } from "../src/lib/i18n/messages";
import { getLocale } from "../src/lib/i18n/request";
import { t } from "../src/lib/i18n/t";
import type { SessionVariables } from "../src/lib/session";
import { configWith } from "./mocks/config";

mock.module("../src/lib/config", () => ({
  config: configWith({ COOKIE_SECURE: true }),
}));

let updatedLocales: string[];
let insertedLocales: (string | undefined)[];
mock.module("../src/lib/db", () => ({
  appDb: {
    insert: () => ({
      values: (values: { locale?: string }) => {
        insertedLocales.push(values.locale);
        return {
          onConflictDoNothing: () => Promise.resolve(),
          returning: () => Promise.resolve([{ id: "test-session" }]),
        };
      },
    }),
    select: () => ({
      from: () => ({ where: () => Promise.resolve([]) }),
    }),
    update: () => ({
      set: (values: { locale: string }) => ({
        where: () => {
          updatedLocales.push(values.locale);
          return Promise.resolve();
        },
      }),
    }),
  },
}));

const {
  default: localeMiddleware,
  LOCALE_COOKIE,
  COUNTRY_COOKIE,
} = await import("../src/middleware/04-locale");
const { detectLocale } = await import("../src/lib/i18n/detector");

const app = new Hono<{
  Variables: SessionVariables & LanguageVariables;
}>();
app.use(detectLocale);
app.use((c, next) => {
  c.set("sessionId", "test-session");
  return next();
});
app.use(localeMiddleware());
app.get("/probe", (c) => {
  const locale = getLocale();
  return c.json({ locale, copy: messages[locale] });
});

const request = (path = "/probe", acceptLanguage?: string) =>
  app.request(path, {
    headers: acceptLanguage ? { "accept-language": acceptLanguage } : {},
  });

describe("server key lookup", () => {
  test("uses English copy and falls back to an unknown key", () => {
    expect(t("email-form.action.register-email")).toBe(
      messages.en["email-form.action.register-email"],
    );
    expect(t("missing.key", "en")).toBe("missing.key");
  });
});

describe("locale middleware", () => {
  beforeEach(() => {
    updatedLocales = [];
    insertedLocales = [];
    expect(getLocale()).toBe("en");
  });

  test("defaults to English without a preference", async () => {
    const res = await request();
    expect(await res.json()).toMatchObject({ locale: "en" });
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  test("uses English and regional English preferences", async () => {
    for (const header of ["en", "en-GB,en;q=0.9"]) {
      const res = await request("/probe", header);
      expect(await res.json()).toMatchObject({ locale: "en" });
    }
  });

  test("uses Thai and regional Thai preferences without persisting them", async () => {
    for (const header of ["th", "th-TH,th;q=0.9"]) {
      const res = await request("/probe", header);
      expect(await res.json()).toMatchObject({
        locale: "th",
        copy: messages.th,
      });
      expect(res.headers.get("set-cookie")).toBeNull();
    }
  });

  test("falls back to English for every unsupported preference", async () => {
    for (const locale of ["zz", "xx", "yy", "qq"]) {
      const res = await request("/probe", locale);
      expect(await res.json()).toMatchObject({
        locale: "en",
        copy: messages.en,
      });
      expect(res.headers.get("set-cookie")).toBeNull();
    }
  });

  test("honors quality weights and excluded languages", async () => {
    const res = await request("/probe", "th;q=0,en;q=0.8");
    expect(await res.json()).toMatchObject({ locale: "en" });
  });

  test("ignores an unsupported cookie", async () => {
    const res = await app.request("/probe", {
      headers: { cookie: `${LOCALE_COOKIE}=zz`, "accept-language": "en" },
    });
    expect(await res.json()).toMatchObject({ locale: "en" });
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  test("upgrades a legacy country cookie to its locale", async () => {
    for (const [legacy, locale] of [
      ["us", "en"],
      ["gb", "en"],
      ["br", "pt"],
      ["jp", "ja"],
      ["in", "hi"],
      ["mars", "mars"],
    ] as const) {
      const res = await app.request("/probe", {
        headers: { cookie: `${LOCALE_COOKIE}=${legacy}` },
      });
      expect(await res.json()).toMatchObject({ locale });
    }
  });

  test("keeps language codes intact when they collide with territories", async () => {
    // sv is Swedish, not El Salvador; ca is Catalan, not Canada.
    for (const header of ["sv", "sv-SE,sv;q=0.9", "ca,es;q=0.8"]) {
      const res = await request("/probe", header);
      const { locale } = await res.json();
      expect(locale).not.toBe("es-EC");
      expect(locale).not.toBe("en");
    }
  });

  test("matches regional variants from the accept-language header", async () => {
    for (const [header, locale] of [
      ["pt-BR,pt;q=0.9", "pt"],
      ["pt-PT,pt;q=0.9", "pt-PT"],
      ["es-AR,es;q=0.8", "es-AR"],
      ["de-CH,de;q=0.8", "de-CH"],
      ["zh-CN,zh;q=0.8", "zh"],
      ["sw-KE,sw;q=0.8", "sw-KE"],
    ] as const) {
      const res = await request("/probe", header);
      expect(await res.json()).toMatchObject({ locale });
    }
  });

  test("persists Thai and redirects to the clean URL", async () => {
    const res = await request("/probe?lang=th&keep=yes");
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/probe?keep=yes");
    const cookie = res.headers.get("set-cookie")!;
    expect(cookie).toContain(`${LOCALE_COOKIE}=th`);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("Max-Age=31536000");
    expect(cookie).toContain("chaisot_session_id=test-session");
    expect(insertedLocales).toEqual(["th"]);
    expect(updatedLocales).toEqual([]);
  });

  test("persists the locale and country pair and redirects clean", async () => {
    const res = await request("/probe?lang=es-AR&country=bo");
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/probe");
    const cookies = res.headers.getSetCookie().join("\n");
    expect(cookies).toContain(`${LOCALE_COOKIE}=es-AR`);
    expect(cookies).toContain(`${COUNTRY_COOKIE}=bo`);
  });

  test("drops a country that does not pair with the locale", async () => {
    const res = await request("/probe?lang=th&country=bo");
    expect(res.status).toBe(303);
    const cookies = res.headers.getSetCookie();
    expect(cookies.join("\n")).toContain(`${LOCALE_COOKIE}=th`);
    expect(
      cookies.find((cookie) => cookie.startsWith(`${COUNTRY_COOKIE}=`)),
    ).toMatch(new RegExp(`^${COUNTRY_COOKIE}=;.*Max-Age=0`));
  });

  test("reads a valid pair cookie on later requests", async () => {
    const res = await app.request("/probe", {
      headers: {
        cookie: `${LOCALE_COOKIE}=es-AR; ${COUNTRY_COOKIE}=bo`,
      },
    });
    expect(await res.json()).toMatchObject({ locale: "es-AR" });
  });

  test("clears a stale pair cookie once and falls back to the emblem", async () => {
    const res = await app.request("/probe", {
      headers: {
        cookie: `${LOCALE_COOKIE}=th; ${COUNTRY_COOKIE}=bo`,
      },
    });
    expect(await res.json()).toMatchObject({ locale: "th" });
    expect(
      res.headers
        .getSetCookie()
        .find((cookie) => cookie.startsWith(`${COUNTRY_COOKIE}=`)),
    ).toMatch(new RegExp(`^${COUNTRY_COOKIE}=;.*Max-Age=0`));
  });

  test("persists English over an existing Thai cookie", async () => {
    const res = await app.request("/probe?lang=en", {
      headers: { cookie: `${LOCALE_COOKIE}=th` },
    });
    expect(res.status).toBe(303);
    expect(res.headers.get("set-cookie")).toContain(`${LOCALE_COOKIE}=en`);
    expect(insertedLocales).toEqual(["en"]);
    expect(updatedLocales).toEqual([]);
  });

  test("ignores an unsupported query selection", async () => {
    const res = await request("/probe?lang=zz", "yy");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ locale: "en" });
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  test("isolates locales across concurrent requests", async () => {
    const [thai, english] = await Promise.all([
      request("/probe", "th"),
      request("/probe", "en"),
    ]);
    expect(await thai.json()).toMatchObject({ locale: "th" });
    expect(await english.json()).toMatchObject({ locale: "en" });
  });
});
