import { expect, test } from "playwright/test";
import { mockBff } from "./support/bff";
import { readStore, serializePersisted } from "./support/store";

const IDENTITY = {
  token: "ident-token",
  identity: "5c1d7a2e-3b4f-4c6d-8e9f-0a1b2c3d4e5f",
  secret: "secret-of-the-device",
};

/** A device the way the release before per-slice keys left it. */
const legacyValue = serializePersisted({
  ident: IDENTITY,
  privacy: {
    cookieSettingsSelected: true,
    allowTechnicalCookies: true,
    allowAnalyticsCookies: false,
    allowPersonalizationCookies: false,
    mapOptInAllowed: false,
  },
  usability: {
    darkMode: true,
    recurringUser: false,
    mapView: { center: { latitude: 52.52, longitude: 13.405 }, zoom: 14 },
    mapFilters: {},
  },
});

test("keeps what a device stored before each slice had its own key", async ({
  context,
  page,
}) => {
  await context.addInitScript(
    ({ key, value }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
    },
    { key: "persist:kippenstummel", value: legacyValue },
  );
  await mockBff(context, {});

  await page.goto("/de/imprint");
  await page.waitForFunction(() => "__getState__" in window);

  await expect
    .poll(async () => (await readStore(page)).ident)
    .toMatchObject(IDENTITY);
  expect((await readStore(page)).usability.darkMode).toBe(true);
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(
    page.getByRole("heading", { name: /wir verwenden cookies/i }),
  ).not.toBeVisible();

  const readStorage = () =>
    page.evaluate(() => ({
      ident: localStorage.getItem("persist:kippenstummel-ident"),
      usability: localStorage.getItem("persist:kippenstummel-usability"),
      legacy: localStorage.getItem("persist:kippenstummel"),
    }));

  await expect
    .poll(async () => {
      const stored = await readStorage();
      return stored.ident !== null && stored.usability !== null;
    })
    .toBe(true);
  expect((await readStorage()).legacy).toBe(legacyValue);

  await page.reload();
  await page.waitForFunction(() => "__getState__" in window);

  await expect
    .poll(async () => (await readStore(page)).ident)
    .toMatchObject(IDENTITY);
});
