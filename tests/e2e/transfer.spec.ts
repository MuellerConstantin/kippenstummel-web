import { expect, test, type Browser, type Page } from "playwright/test";
import { mockBff, type BffHandlers } from "./support/bff";
import { readStore, seedStore } from "./support/store";

const IDENTITY = {
  token: "ident-token",
  identity: "5c1d7a2e-3b4f-4c6d-8e9f-0a1b2c3d4e5f",
  secret: "secret-of-the-first-device",
};
const TRANSFER_TOKEN = "transfer-token";
const PASSWORD = "transport-password";

const CAPTCHA_IMAGE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

interface StoredTransfer {
  identity: string;
  encryptedSecret: string;
}

/** The calls the identity dialog makes besides the transfer itself. */
const identityDialogHandlers: BffHandlers = {
  "GET /ident/me": () => ({
    body: {
      identity: IDENTITY.identity,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      trusted: false,
      credibility: 50,
      karma: 0,
    },
  }),
  "GET /karma/me": () => ({
    body: {
      content: [],
      info: { page: 0, perPage: 10, totalElements: 0, totalPages: 0 },
    },
  }),
  "GET /captcha": () => ({
    body: { id: "captcha-id", content: CAPTCHA_IMAGE },
  }),
};

/**
 * Starts a transfer on a device that holds the identity, the way the user
 * does it in the identity dialog. Returns what reached the API and the link
 * shown for the second device.
 */
async function startTransfer(browser: Browser) {
  const context = await browser.newContext();
  await seedStore(context, { ident: IDENTITY });

  let stored: StoredTransfer | undefined;
  let captchaHeader: string | null = null;

  await mockBff(context, {
    ...identityDialogHandlers,
    "POST /ident/transfer": (request) => {
      stored = request.postDataJSON();
      captchaHeader = request.headers()["x-captcha"] ?? null;

      return { body: { identity: IDENTITY.identity, token: TRANSFER_TOKEN } };
    },
  });

  const page = await context.newPage();
  await page.goto("/");

  await page
    .getByRole("button", { name: /meine identität|my identity/i })
    .click();
  await page
    .getByRole("option", { name: /meine identität|my identity/i })
    .click();
  await page.getByRole("tab", { name: /account/i }).click();

  await page
    .getByRole("button", { name: /übertragung beginnen|start transfer/i })
    .click();
  await expect(page.getByRole("img", { name: "Captcha" })).toBeVisible();

  await page.getByLabel(/^captcha$/i).fill("solution");
  await page.getByLabel(/transportpasswort|transport password/i).fill(PASSWORD);
  await page
    .getByRole("button", { name: /jetzt übertragen|transfer now/i })
    .click();

  const linkInput = page.locator(`input[value*="token=${TRANSFER_TOKEN}"]`);
  await expect(linkInput).toBeVisible();

  const transferLink = await linkInput.inputValue();
  await context.close();

  return { stored: stored!, captchaHeader, transferLink };
}

/** Opens the transfer link on a second device, where the API hands out `stored`. */
async function openOnSecondDevice(
  browser: Browser,
  transferLink: string,
  handlers: BffHandlers,
): Promise<Page> {
  const context = await browser.newContext();
  await seedStore(context);
  await mockBff(context, { ...identityDialogHandlers, ...handlers });

  const page = await context.newPage();
  await page.goto(transferLink);

  return page;
}

test("Transfers the identity to a second device", async ({ browser }) => {
  const { stored, captchaHeader, transferLink } = await startTransfer(browser);

  expect(captchaHeader).toBe("captcha-id:solution");
  expect(stored.identity).toBe(IDENTITY.identity);
  expect(stored.encryptedSecret).not.toContain(IDENTITY.secret);

  const page = await openOnSecondDevice(browser, transferLink, {
    [`GET /ident/transfer/${TRANSFER_TOKEN}`]: () => ({ body: stored }),
  });

  await page.getByLabel(/transportpasswort|transport password/i).fill(PASSWORD);
  await page
    .getByRole("button", { name: /jetzt übertragen|transfer now/i })
    .click();

  await expect(page).not.toHaveURL(/\/transfer/);

  const { ident } = await readStore(page);
  expect(ident.identity).toBe(IDENTITY.identity);
  expect(ident.secret).toBe(IDENTITY.secret);
});

test("Keeps the identity out on a wrong transport password", async ({
  browser,
}) => {
  const { stored, transferLink } = await startTransfer(browser);

  const page = await openOnSecondDevice(browser, transferLink, {
    [`GET /ident/transfer/${TRANSFER_TOKEN}`]: () => ({ body: stored }),
  });

  await page.getByLabel(/transportpasswort|transport password/i).fill("wrong");
  await page
    .getByRole("button", { name: /jetzt übertragen|transfer now/i })
    .click();

  await expect(
    page.getByRole("alert").filter({
      hasText:
        /transportpasswort ist falsch|transport password you entered is incorrect/i,
    }),
  ).toBeVisible();

  const { ident } = await readStore(page);
  expect(ident.identity).toBeNull();
  expect(ident.secret).toBeNull();
});

test("Rejects an unknown transfer token", async ({ browser }) => {
  const page = await openOnSecondDevice(
    browser,
    `/transfer?token=${TRANSFER_TOKEN}`,
    {
      [`GET /ident/transfer/${TRANSFER_TOKEN}`]: () => ({ status: 404 }),
    },
  );

  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: /ungültig oder abgelaufen|invalid or expired/i }),
  ).toBeVisible();
});
