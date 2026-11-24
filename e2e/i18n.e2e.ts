import { expect, test } from "@playwright/test";

import en from "../src/lib/i18n/messages/en.json" with { type: "json" };
import ja from "../src/lib/i18n/messages/ja.json" with { type: "json" };
import mars from "../src/lib/i18n/messages/mars.json" with { type: "json" };
import th from "../src/lib/i18n/messages/th.json" with { type: "json" };

const catalogs: Record<string, Record<string, string>> = { en, th, ja, mars };
const text = (key: string, locale: "en" | "th" | "ja" | "mars" = "en") =>
  catalogs[locale][key] ?? catalogs.en[key] ?? key;

const FLAG_COUNT = 200;

test("detects Thai from the browser without persisting a locale cookie", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, locale: "th-TH" });
  const page = await context.newPage();
  try {
    await page.goto("/");

    await expect(page.getByTestId("email-submit")).toHaveText(
      text("email-form.action.register-email", "th"),
    );
    await expect(page.getByTestId("language-selector")).toHaveAttribute(
      "aria-label",
      "ภาษา: Thai",
    );
    const cookies = await context.cookies();
    expect(
      cookies.find((cookie) => cookie.name === "chaisot_locale"),
    ).toBeUndefined();
  } finally {
    await context.close();
  }
});

test("switches between English and Thai and persists the choice", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("language-selector").click();
  await expect(
    page.getByTestId("language-options").getByRole("link"),
  ).toHaveCount(FLAG_COUNT);
  await page.getByTestId("language-option-th-thailand").click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId("email-submit")).toHaveText(
    text("email-form.action.register-email", "th"),
  );
  let cookies = await page.context().cookies();
  expect(
    cookies.find((cookie) => cookie.name === "chaisot_locale")?.value,
  ).toBe("th");
  expect(
    cookies.find((cookie) => cookie.name === "chaisot_country")?.value,
  ).toBe("th");

  await page.reload();
  await expect(page.getByTestId("email-submit")).toHaveText(
    text("email-form.action.register-email", "th"),
  );

  await page.getByTestId("language-selector").click();
  await page.getByTestId("language-option-gb-united-kingdom").click();
  await expect(page.getByTestId("email-submit")).toHaveText(
    text("email-form.action.register-email"),
  );
  cookies = await page.context().cookies();
  expect(
    cookies.find((cookie) => cookie.name === "chaisot_locale")?.value,
  ).toBe("en");
  expect(
    cookies.find((cookie) => cookie.name === "chaisot_country")?.value,
  ).toBe("gb");
});

test("keeps the chosen country selected, not the emblem", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("language-selector").click();
  await page.getByTestId("language-option-bo-bolivia").click();

  await expect(page).toHaveURL(/\/$/, { timeout: 10_000 });
  const cookies = await page.context().cookies();
  expect(
    cookies.find((cookie) => cookie.name === "chaisot_locale")?.value,
  ).toBe("es-AR");
  expect(
    cookies.find((cookie) => cookie.name === "chaisot_country")?.value,
  ).toBe("bo");

  await page.reload();
  await page.getByTestId("language-selector").click();
  const current = page
    .getByTestId("language-options")
    .locator('[aria-current="true"]');
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute(
    "data-testid",
    "language-option-bo-bolivia",
  );
});

test("narrows the wall by search and selects from the filtered rows", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("language-selector").click();

  const options = page.getByTestId("language-options");
  const search = options.getByRole("searchbox");
  await search.fill("japan");
  await expect(options.getByRole("link")).toHaveCount(1);
  await options.getByTestId("language-option-jp-japan").click();

  await expect(page.getByTestId("email-submit")).toHaveText(
    text("email-form.action.register-email", "ja"),
  );
  const cookies = await page.context().cookies();
  expect(
    cookies.find((cookie) => cookie.name === "chaisot_locale")?.value,
  ).toBe("ja");
});

test("searches countries into languages and finds Mars", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("language-selector").click();

  const options = page.getByTestId("language-options");
  const search = options.getByRole("searchbox");

  await search.fill("thailand");
  await expect(options.getByRole("link")).toHaveCount(1);
  await expect(
    options.getByRole("link", { name: "Thailand ไทย" }),
  ).toBeVisible();

  await search.fill("español");
  await expect(options.getByRole("link")).toHaveCount(21);

  await search.fill("mars");
  await expect(options.getByRole("link")).toHaveCount(2);
  await options.getByTestId("language-option-mars").click();
  await expect(page.getByTestId("email-submit")).toHaveText(
    text("email-form.action.register-email", "mars"),
  );
  const cookies = await page.context().cookies();
  expect(
    cookies.find((cookie) => cookie.name === "chaisot_locale")?.value,
  ).toBe("mars");
});

test("loads every language flag in the expanded grid", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("language-selector").click();

  const options = page.getByTestId("language-options");
  const flags = options.locator("img");
  await expect(flags).toHaveCount(FLAG_COUNT);
  await expect(flags.first()).toBeVisible();
  await expect
    .poll(() =>
      flags.evaluateAll((images) =>
        images.every(
          (image) =>
            image instanceof HTMLImageElement &&
            image.complete &&
            image.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);
});

test("renders sent, delivered, and verified states in Thai", async ({
  page,
}) => {
  const snapshots = [
    {
      state: "sent",
      verificationState: "idle",
      expected: text("email-form.status.sent", "th"),
    },
    {
      state: "delivered",
      verificationState: "idle",
      expected: text("email-form.status.delivered", "th"),
    },
    {
      state: "delivered",
      verificationState: "valid",
      expected: text("email-form.status.verified", "th"),
    },
  ] as const;
  let snapshot: (typeof snapshots)[number] = snapshots[0];

  await page.route("**/api/email-events", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: `data: ${JSON.stringify({ ...snapshot, address: "jake@example.com" })}\n\n`,
    });
  });

  await page.goto("/?lang=th");
  for (const current of snapshots) {
    snapshot = current;
    if (current !== snapshots[0]) {
      await page.reload();
    }
    await expect(page.getByTestId("email-status")).toHaveText(current.expected);
    await expect(page.getByTestId("email-submit")).toHaveCount(0);
  }
});
