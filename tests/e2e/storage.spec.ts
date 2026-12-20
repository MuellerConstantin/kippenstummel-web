import { expect, test, type BrowserContext, type Page } from "playwright/test";
import { mockBff } from "./support/bff";
import { readStore, serializePersisted } from "./support/store";

const IDENTITY = {
  token: "ident-token",
  identity: "5c1d7a2e-3b4f-4c6d-8e9f-0a1b2c3d4e5f",
  secret: "secret-of-the-device",
};

/** The privacy slice of the legacy key, before it held consents. */
const LEGACY_PRIVACY = {
  cookieSettingsSelected: true,
  allowTechnicalCookies: true,
  allowAnalyticsCookies: false,
  allowPersonalizationCookies: true,
  mapOptInAllowed: true,
};

const PRIVACY = {
  consentSelected: true,
  consents: { analytics: false, map: true },
};

const TERMS = { accepted: true };

const MAP_OPT_IN = /hier sollte eigentlich die karte sein/i;

const MAP_SETTINGS = {
  mapView: { center: { latitude: 52.52, longitude: 13.405 }, zoom: 14 },
  mapFilters: { score: { min: 0, max: 10 } },
};

const DARK_MODE = true;

/**
 * The map settings as the legacy key kept them, called usability, with the
 * dark mode and whether the user is recurring among them.
 */
const LEGACY_USABILITY = {
  darkMode: DARK_MODE,
  recurringUser: true,
  ...MAP_SETTINGS,
};

const CAPTCHA_IMAGE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

const LEGACY_KEY = "persist:kippenstummel";
const KEYS = {
  ident: "persist:kippenstummel-ident",
  privacy: "persist:kippenstummel-privacy",
  map: "persist:kippenstummel-map",
  theme: "persist:kippenstummel-theme",
  terms: "persist:kippenstummel-terms",
};

/** A device the way the release before per-slice keys left it. */
const legacyValue = serializePersisted({
  ident: IDENTITY,
  privacy: LEGACY_PRIVACY,
  usability: LEGACY_USABILITY,
});

const RECURRING_USER_COOKIE = "kippenstummel-recurring-user";

async function hasRecurringUserCookie(context: BrowserContext) {
  return (await context.cookies()).some(
    (cookie) => cookie.name === RECURRING_USER_COOKIE && cookie.value === "1",
  );
}

/** Puts entries into a fresh device's localStorage before the app starts. */
async function seedLocalStorage(
  context: BrowserContext,
  entries: Record<string, string>,
) {
  await context.addInitScript((entries) => {
    if (localStorage.length > 0) return;

    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(key, value);
    }
  }, entries);
}

/** Opens a page and waits until the store has restored what is stored. */
async function open(page: Page, path = "/de/imprint") {
  await page.goto(path);
  await page.waitForFunction(() => "__getState__" in window);
  await expect
    .poll(async () => (await readStore(page)).privacy.consentSelected)
    .toBe(true);
}

async function reload(page: Page) {
  await page.reload();
  await page.waitForFunction(() => "__getState__" in window);
}

function readLocalStorage(page: Page) {
  return page.evaluate(() =>
    Object.fromEntries(
      Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)]),
    ),
  );
}

/** Waits until every slice is kept under its own key. */
async function expectOwnKeys(page: Page) {
  await expect
    .poll(async () => {
      const stored = await readLocalStorage(page);
      return Object.values(KEYS).every((key) => stored[key] != null);
    })
    .toBe(true);
}

function expectRestored(state: Awaited<ReturnType<typeof readStore>>) {
  expect(state.ident).toMatchObject(IDENTITY);
  expect(state.privacy).toMatchObject(PRIVACY);
  expect(Object.keys(state.privacy).sort()).toEqual([
    "_persist",
    "consentSelected",
    "consents",
  ]);
  expect(state.terms).toMatchObject(TERMS);
  expect(state.map).toMatchObject(MAP_SETTINGS);
  expect(state.map).not.toHaveProperty("darkMode");
  expect(state.map).not.toHaveProperty("recurringUser");
  expect(state.theme.darkMode).toBe(DARK_MODE);
}

test.beforeEach(async ({ context }) => {
  await mockBff(context, {});
});

test.describe("a device that kept its slices under the legacy key", () => {
  test.beforeEach(async ({ context }) => {
    await seedLocalStorage(context, { [LEGACY_KEY]: legacyValue });
  });

  test("restores every slice", async ({ page }) => {
    await open(page);

    expectRestored(await readStore(page));
    await expect(
      page.getByRole("heading", { name: /wir verwenden cookies/i }),
    ).not.toBeVisible();
  });

  test("writes every slice under its own key without anything changing", async ({
    page,
  }) => {
    await open(page);

    await expectOwnKeys(page);
  });

  test("leaves the legacy key as it was, for a rollback", async ({ page }) => {
    await open(page);
    await expectOwnKeys(page);

    expect((await readLocalStorage(page))[LEGACY_KEY]).toBe(legacyValue);
  });

  test("keeps everything once the legacy key is gone", async ({ page }) => {
    await open(page);
    await expectOwnKeys(page);

    await page.evaluate((key) => localStorage.removeItem(key), LEGACY_KEY);
    await reload(page);

    await expect
      .poll(async () => (await readStore(page)).ident)
      .toMatchObject(IDENTITY);
    expectRestored(await readStore(page));
  });

  test("applies the dark mode before the first paint", async ({ page }) => {
    await page.goto("/de/imprint");

    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("keeps the dark mode under the theme key alone", async ({ page }) => {
    await open(page);
    await expectOwnKeys(page);

    const stored = await readLocalStorage(page);
    expect(JSON.parse(stored[KEYS.theme]!)).toMatchObject({
      darkMode: "true",
    });
    expect(JSON.parse(stored[KEYS.map]!)).not.toHaveProperty("darkMode");
  });

  test("applies the dark mode before the first paint once the legacy key is gone", async ({
    page,
  }) => {
    await open(page);
    await expectOwnKeys(page);

    await page.evaluate((key) => localStorage.removeItem(key), LEGACY_KEY);
    await page.reload();

    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("keeps the consents and terms under their own keys", async ({
    page,
  }) => {
    await open(page);
    await expectOwnKeys(page);

    const stored = await readLocalStorage(page);
    expect(JSON.parse(stored[KEYS.privacy]!)).toEqual({
      consentSelected: "true",
      consents: JSON.stringify(PRIVACY.consents),
      _persist: JSON.stringify({ version: 1, rehydrated: false }),
    });
    expect(JSON.parse(stored[KEYS.terms]!)).toEqual({
      accepted: "true",
      _persist: JSON.stringify({ version: 1, rehydrated: false }),
    });
  });

  test("shows the map without asking again", async ({ page }) => {
    await open(page, "/de/map");

    await expect(page.getByText(MAP_OPT_IN)).not.toBeVisible();
  });

  test("keeps the map settings under the map key alone", async ({ page }) => {
    await open(page);
    await expectOwnKeys(page);

    const stored = await readLocalStorage(page);
    expect(JSON.parse(stored[KEYS.map]!)).toEqual({
      mapView: JSON.stringify(MAP_SETTINGS.mapView),
      mapFilters: JSON.stringify(MAP_SETTINGS.mapFilters),
      _persist: JSON.stringify({ version: 1, rehydrated: false }),
    });
    expect(stored["persist:kippenstummel-usability"]).toBeUndefined();
  });

  test("renews the recurring user cookie", async ({ context, page }) => {
    await open(page);

    await expect.poll(() => hasRecurringUserCookie(context)).toBe(true);
  });
});

test.describe("a device that never opted in to the map under the legacy key", () => {
  test.beforeEach(async ({ context }) => {
    await seedLocalStorage(context, {
      [LEGACY_KEY]: serializePersisted({
        ident: IDENTITY,
        privacy: {
          ...LEGACY_PRIVACY,
          allowAnalyticsCookies: true,
          mapOptInAllowed: false,
        },
        usability: LEGACY_USABILITY,
      }),
    });
  });

  test("keeps the map unconsented and the terms unaccepted", async ({
    page,
  }) => {
    await open(page);

    const state = await readStore(page);
    expect(state.privacy).toMatchObject({
      consentSelected: true,
      consents: { analytics: true, map: false },
    });
    expect(state.terms).toMatchObject({ accepted: false });
  });

  test("asks for the map", async ({ page }) => {
    await open(page, "/de/map");

    await expect(page.getByText(MAP_OPT_IN)).toBeVisible();
  });

  test("removes a recurring user cookie the map does not allow", async ({
    baseURL,
    context,
    page,
  }) => {
    // Given by URL, the cookie is bound to the host, as the app sets it.
    await context.addCookies([
      { name: RECURRING_USER_COOKIE, value: "1", url: baseURL! },
    ]);

    await open(page);

    await expect.poll(() => hasRecurringUserCookie(context)).toBe(false);
  });
});

test("goes on with a move that stopped halfway", async ({ context, page }) => {
  const newer = { ...IDENTITY, identity: "another-identity" };
  await seedLocalStorage(context, {
    [KEYS.ident]: serializePersisted(newer),
    [LEGACY_KEY]: legacyValue,
  });

  await open(page);

  const state = await readStore(page);
  expect(state.ident).toMatchObject(newer);
  expect(state.privacy).toMatchObject(PRIVACY);
  expect(state.terms).toMatchObject(TERMS);
  expect(state.map).toMatchObject(MAP_SETTINGS);
  await expectOwnKeys(page);
});

test.describe("a fresh device", () => {
  test("stores nothing before the cookie settings are made", async ({
    page,
  }) => {
    await page.goto("/de/imprint");
    await expect(
      page.getByRole("heading", { name: /wir verwenden cookies/i }),
    ).toBeVisible();

    expect(await readLocalStorage(page)).toEqual({});
  });

  test("keeps an identity created after the cookie settings", async ({
    context,
    page,
  }) => {
    await mockBff(context, {
      "GET /captcha": () => ({
        body: { id: "captcha-id", content: CAPTCHA_IMAGE },
      }),
      "GET /auth/register": () => ({
        body: { identity: IDENTITY.identity, secret: IDENTITY.secret },
      }),
      "POST /auth/login": () => ({
        body: { identity: IDENTITY.identity, token: IDENTITY.token },
      }),
    });

    await page.goto("/de/home");
    await page.getByRole("button", { name: /alle akzeptieren/i }).click();
    await page.getByRole("button", { name: /weitere optionen/i }).click();
    await page.getByRole("button", { name: /identität anlegen/i }).click();
    await page.getByPlaceholder(/captcha eingeben/i).fill("solution");
    await page.getByRole("button", { name: /bestätigen/i }).click();

    await expect
      .poll(async () => (await readLocalStorage(page))[KEYS.ident] ?? "")
      .toContain(IDENTITY.identity);
    await reload(page);

    await expect
      .poll(async () => (await readStore(page)).ident)
      .toMatchObject(IDENTITY);
  });

  test("keeps a dark mode switched on", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/de/imprint");
    await page.getByRole("button", { name: /alle akzeptieren/i }).click();
    await page.getByRole("button", { name: /weitere optionen/i }).click();
    await page.getByText(/dunkler modus/i).click();

    await expect
      .poll(async () => (await readLocalStorage(page))[KEYS.theme] ?? "")
      .toContain('"darkMode":"true"');
    await page.reload();

    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("asks for the map after accepting all cookies", async ({ page }) => {
    await page.goto("/de/map");
    await page.getByRole("button", { name: /alle akzeptieren/i }).click();

    await expect(page.getByText(MAP_OPT_IN)).toBeVisible();
  });

  test("keeps the map opt-in as consent and accepted terms", async ({
    context,
    page,
  }) => {
    await page.goto("/de/map");
    await page.getByRole("button", { name: /alle akzeptieren/i }).click();
    await page
      .getByRole("button", { name: /akzeptieren & fortfahren/i })
      .click();

    await expect(page.getByText(MAP_OPT_IN)).not.toBeVisible();
    const state = await readStore(page);
    expect(state.privacy.consents.map).toBe(true);
    expect(state.terms.accepted).toBe(true);

    await expect
      .poll(async () => (await readLocalStorage(page))[KEYS.terms] ?? "")
      .toContain('"accepted":"true"');
    await expect.poll(() => hasRecurringUserCookie(context)).toBe(true);
    await reload(page);

    await expect(page.getByText(MAP_OPT_IN)).not.toBeVisible();
    await expect
      .poll(async () => (await readStore(page)).privacy.consents.map)
      .toBe(true);
  });

  test("asks for the map again while the terms are not accepted", async ({
    context,
    page,
  }) => {
    await seedLocalStorage(context, {
      [KEYS.privacy]: serializePersisted(PRIVACY, 1),
    });

    await open(page, "/de/map");

    await expect(page.getByText(MAP_OPT_IN)).toBeVisible();
  });

  for (const choice of [/alle akzeptieren/i, /ablehnen/i]) {
    test(`keeps the cookie settings across a reload (${choice.source})`, async ({
      page,
    }) => {
      await page.goto("/de/imprint");
      await page.getByRole("button", { name: choice }).click();

      await expect
        .poll(async () => (await readLocalStorage(page))[KEYS.privacy] != null)
        .toBe(true);
      await reload(page);

      await expect
        .poll(async () => (await readStore(page)).privacy.consentSelected)
        .toBe(true);
      await expect(
        page.getByRole("heading", { name: /wir verwenden cookies/i }),
      ).not.toBeVisible();
    });
  }
});
