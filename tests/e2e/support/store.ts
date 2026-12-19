import type { BrowserContext, Page } from "playwright/test";
import type { RootState } from "@/store";

/**
 * Puts state into the browser's persisted store before the app starts, the
 * way a returning visitor's device has it. Cookie settings count as made, so
 * their dialog stays out of the way. Only a fresh device is seeded: what the
 * app persists itself is kept across reloads.
 */
export async function seedStore(
  context: BrowserContext,
  state: { ident?: RootState["ident"] } = {},
) {
  const persisted = {
    privacy: JSON.stringify({
      cookieSettingsSelected: true,
      allowTechnicalCookies: true,
      allowAnalyticsCookies: false,
      allowPersonalizationCookies: false,
      mapOptInAllowed: false,
    }),
    ...(state.ident && { ident: JSON.stringify(state.ident) }),
    _persist: JSON.stringify({ version: 3, rehydrated: true }),
  };

  await context.addInitScript((value) => {
    if (!localStorage.getItem("persist:kippenstummel")) {
      localStorage.setItem("persist:kippenstummel", value);
    }
  }, JSON.stringify(persisted));
}

/** The app's current store state, exposed outside production builds. */
export async function readStore(page: Page): Promise<RootState> {
  return page.evaluate(() => {
    const w = window as typeof window & { __getState__?: () => RootState };

    return w.__getState__!();
  });
}
