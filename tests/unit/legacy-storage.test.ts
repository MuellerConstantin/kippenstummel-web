import { describe, expect, it } from "vitest";
import { createMigrate, type WebStorage } from "redux-persist";

import { getStoredStateWithLegacy } from "@/store/legacyStorage";

const ident = {
  token: "ident-token",
  identity: "5c1d7a2e-3b4f-4c6d-8e9f-0a1b2c3d4e5f",
  secret: "secret",
};

function memoryStorage(entries: Record<string, string> = {}) {
  const items = new Map(Object.entries(entries));

  const storage: WebStorage = {
    getItem: async (key) => items.get(key) ?? null,
    setItem: async (key, value) => {
      items.set(key, value);
    },
    removeItem: async (key) => {
      items.delete(key);
    },
  };

  return Object.assign(storage, { keys: () => [...items.keys()] });
}

/** A storage that holds `entries` but fails every write, as a full one does. */
function failingStorage(entries: Record<string, string>) {
  const storage = memoryStorage(entries);

  return Object.assign(storage, {
    setItem: () => Promise.reject(new Error("QuotaExceededError")),
  });
}

/** A value the way redux-persist writes it: every field serialized on its own. */
function serialize(state: object): string {
  return JSON.stringify(
    Object.fromEntries(
      Object.entries(state).map(([key, value]) => [key, JSON.stringify(value)]),
    ),
  );
}

describe("getStoredStateWithLegacy", () => {
  describe("with a field of the legacy key", () => {
    function read(storage: WebStorage) {
      return getStoredStateWithLegacy({ key: "kippenstummel", field: "ident" })(
        { key: "kippenstummel-ident", storage },
      );
    }

    it("reads the slice from its own key", async () => {
      const storage = memoryStorage({
        "persist:kippenstummel-ident": serialize(ident),
      });

      expect(await read(storage)).toMatchObject(ident);
    });

    it("reads the slice from the legacy key while its own is missing", async () => {
      const storage = memoryStorage({
        "persist:kippenstummel": serialize({ ident, privacy: {} }),
      });

      expect(await read(storage)).toMatchObject(ident);
    });

    it("writes the slice under its own key and leaves the legacy key", async () => {
      const legacy = serialize({ ident, privacy: {} });
      const storage = memoryStorage({ "persist:kippenstummel": legacy });

      await read(storage);

      expect(await storage.getItem("persist:kippenstummel")).toBe(legacy);
      await storage.removeItem("persist:kippenstummel");
      expect(await read(storage)).toMatchObject(ident);
    });

    it("prefers its own key over the legacy key", async () => {
      const newer = { ...ident, identity: "another-identity" };
      const storage = memoryStorage({
        "persist:kippenstummel-ident": serialize(newer),
        "persist:kippenstummel": serialize({ ident }),
      });

      expect(await read(storage)).toMatchObject(newer);
    });

    it("finds nothing and writes nothing on a fresh device", async () => {
      const storage = memoryStorage();

      expect(await read(storage)).toBeUndefined();
      expect(storage.keys()).toEqual([]);
    });

    it("finds nothing if the legacy key lacks the slice", async () => {
      const legacy = serialize({ privacy: {} });
      const storage = memoryStorage({ "persist:kippenstummel": legacy });

      expect(await read(storage)).toBeUndefined();
      expect(storage.keys()).toEqual(["persist:kippenstummel"]);
    });

    it("leaves an unreadable legacy key as it is", async () => {
      const storage = memoryStorage({ "persist:kippenstummel": "{broken" });

      await expect(read(storage)).rejects.toThrow();
      expect(storage.keys()).toEqual(["persist:kippenstummel"]);
      expect(await storage.getItem("persist:kippenstummel")).toBe("{broken");
    });

    it("still returns the slice if writing it fails, and tries again next time", async () => {
      const legacy = serialize({ ident, privacy: {} });
      const storage = failingStorage({ "persist:kippenstummel": legacy });

      expect(await read(storage)).toMatchObject(ident);
      expect(storage.keys()).toEqual(["persist:kippenstummel"]);
      expect(await read(storage)).toMatchObject(ident);
    });

    it("takes each slice on its own, so a half finished move goes on", async () => {
      const newer = { ...ident, identity: "another-identity" };
      const privacy = { cookieSettingsSelected: true };
      const storage = memoryStorage({
        "persist:kippenstummel-ident": serialize(newer),
        "persist:kippenstummel": serialize({ ident, privacy }),
      });

      expect(await read(storage)).toMatchObject(newer);
      expect(
        await getStoredStateWithLegacy({
          key: "kippenstummel",
          field: "privacy",
        })({ key: "kippenstummel-privacy", storage }),
      ).toMatchObject(privacy);
    });
  });

  describe("with a renamed key", () => {
    const stored = { ...ident, _persist: { version: 2, rehydrated: true } };

    function read(storage: WebStorage) {
      return getStoredStateWithLegacy({ key: "old-ident" })({
        key: "new-ident",
        version: 2,
        storage,
      });
    }

    it("moves everything under the legacy key, its version included", async () => {
      const storage = memoryStorage({ "persist:old-ident": serialize(stored) });

      expect(await read(storage)).toMatchObject({
        ...ident,
        _persist: { version: 2 },
      });
    });

    it("writes it under the new key and leaves the legacy key", async () => {
      const legacy = serialize(stored);
      const storage = memoryStorage({ "persist:old-ident": legacy });

      await read(storage);

      expect(await storage.getItem("persist:old-ident")).toBe(legacy);
      await storage.removeItem("persist:old-ident");
      expect(await read(storage)).toMatchObject({
        ...ident,
        _persist: { version: 2 },
      });
    });
  });

  describe("with a changed storage", () => {
    function read(storage: WebStorage, legacyStorage: WebStorage) {
      return getStoredStateWithLegacy({
        key: "kippenstummel-ident",
        storage: legacyStorage,
      })({ key: "kippenstummel-ident", storage });
    }

    it("reads the slice from the legacy storage while the new one is empty", async () => {
      const legacyStorage = memoryStorage({
        "persist:kippenstummel-ident": serialize(ident),
      });

      expect(await read(memoryStorage(), legacyStorage)).toMatchObject(ident);
    });

    it("writes it to the new storage and leaves the legacy storage", async () => {
      const legacy = serialize(ident);
      const storage = memoryStorage();
      const legacyStorage = memoryStorage({
        "persist:kippenstummel-ident": legacy,
      });

      await read(storage, legacyStorage);

      expect(await legacyStorage.getItem("persist:kippenstummel-ident")).toBe(
        legacy,
      );
      expect(await read(storage, memoryStorage())).toMatchObject(ident);
    });

    it("prefers the new storage over the legacy storage", async () => {
      const newer = { ...ident, identity: "another-identity" };
      const storage = memoryStorage({
        "persist:kippenstummel-ident": serialize(newer),
      });
      const legacyStorage = memoryStorage({
        "persist:kippenstummel-ident": serialize(ident),
      });

      expect(await read(storage, legacyStorage)).toMatchObject(newer);
    });
  });

  describe("with migrations in the config", () => {
    const usability = {
      darkMode: true,
      mapView: { center: { latitude: 52.52, longitude: 13.405 }, zoom: 14 },
    };

    /** Cuts the theme out of the legacy usability slice. */
    const themeConfig = (storage: WebStorage) => ({
      key: "kippenstummel-theme",
      version: 1,
      storage,
      migrate: createMigrate(
        {
          1: (state) =>
            ({
              darkMode: (state as unknown as typeof usability).darkMode,
            }) as unknown as typeof state,
        },
        { debug: false },
      ),
    });

    function read(storage: WebStorage) {
      return getStoredStateWithLegacy({
        key: "kippenstummel",
        field: "usability",
      })(themeConfig(storage));
    }

    it("runs a moved slice through them, in the version of its config", async () => {
      const storage = memoryStorage({
        "persist:kippenstummel": serialize({ usability }),
      });

      expect(await read(storage)).toEqual({
        darkMode: true,
        _persist: { version: 1, rehydrated: false },
      });
    });

    it("writes the migrated slice, not what it was cut from", async () => {
      const storage = memoryStorage({
        "persist:kippenstummel": serialize({ usability }),
      });

      await read(storage);
      await storage.removeItem("persist:kippenstummel");

      expect(await read(storage)).toEqual({
        darkMode: true,
        _persist: { version: 1, rehydrated: false },
      });
    });

    it("writes it in the version of its config, so redux-persist does not migrate it again", async () => {
      const storage = memoryStorage({
        "persist:kippenstummel": serialize({ usability }),
      });
      const config = themeConfig(storage);

      await read(storage);
      const written = await read(storage);

      expect(written?._persist.version).toBe(config.version);
      expect(await config.migrate(written, config.version)).toBe(written);
    });

    it("goes on from the version a renamed key was stored with", async () => {
      const applied: number[] = [];
      const storage = memoryStorage({
        "persist:old": serialize({
          value: 0,
          _persist: { version: 1, rehydrated: true },
        }),
      });

      await getStoredStateWithLegacy({ key: "old" })({
        key: "new",
        version: 3,
        storage,
        migrate: createMigrate(
          Object.fromEntries(
            [1, 2, 3].map((version) => [
              version,
              (state: unknown) => {
                applied.push(version);
                return state as never;
              },
            ]),
          ),
          { debug: false },
        ),
      });

      expect(applied).toEqual([2, 3]);
    });
  });
});
