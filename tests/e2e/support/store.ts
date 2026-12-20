import type { BrowserContext, Page } from "playwright/test";
import type { RootState } from "@/store";

type Stored<S> = Omit<S, "_persist">;

/**
 * A value the way redux-persist writes it: every field serialized on its own.
 * Without a version it counts as written before any migration, so all of the
 * slice's migrations run on it; state in the current shape needs the version
 * of its persist config.
 */
export function serializePersisted(state: object, version = -1): string {
  return JSON.stringify({
    ...Object.fromEntries(
      Object.entries(state).map(([field, value]) => [
        field,
        JSON.stringify(value),
      ]),
    ),
    _persist: JSON.stringify({ version, rehydrated: true }),
  });
}

/**
 * Puts state into the browser's persisted store before the app starts, the
 * way a returning visitor's device has it. Cookie settings count as made, so
 * their dialog stays out of the way. Only a fresh device is seeded: what the
 * app persists itself is kept across reloads.
 */
export async function seedStore(
  context: BrowserContext,
  state: { ident?: Stored<RootState["ident"]> } = {},
) {
  const privacy: Stored<RootState["privacy"]> = {
    consentSelected: true,
    consents: { analytics: false, map: false },
  };

  const entries: Record<string, string> = {
    ["persist:kippenstummel-privacy"]: serializePersisted(privacy, 1),
    ...(state.ident && {
      ["persist:kippenstummel-ident"]: serializePersisted(state.ident),
    }),
  };

  await context.addInitScript(
    ({ entries, marker }) => {
      if (localStorage.getItem(marker)) return;

      for (const [key, value] of Object.entries(entries)) {
        localStorage.setItem(key, value);
      }
    },
    { entries, marker: "persist:kippenstummel-privacy" },
  );
}

/** The app's current store state, exposed outside production builds. */
export async function readStore(page: Page): Promise<RootState> {
  return page.evaluate(() => {
    const w = window as typeof window & { __getState__?: () => RootState };

    return w.__getState__!();
  });
}
