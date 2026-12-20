import {
  createPersistoid,
  DEFAULT_VERSION,
  getStoredState,
  type PersistConfig,
  type PersistedState,
  type Storage,
} from "redux-persist";

/** Where a slice was kept before it moved. */
interface LegacyLocation {
  /** The key it was kept under. */
  readonly key: string;
  /**
   * The field of what is kept under `key` that holds the slice, if several
   * slices were kept together. Without it, everything under `key` moves.
   */
  readonly field?: string;
  /** The storage it was kept in, if not the one it moves to. */
  readonly storage?: Storage;
}

/**
 * For `getStoredState` in a slice's persist config, while a slice moves to a
 * new key or storage: reads the slice from where its config keeps it, or, on
 * a device that has not written it there yet, from where it was kept before.
 * The legacy location stays as it is, so a rollback still finds it.
 *
 * A moved slice runs through the migrations in its config before it is
 * written, so they can also cut it out of what it was kept with. It is then
 * written and returned in the version of its config.
 *
 * Meant for a transition period only. Within it no slice may move again, or
 * the moves would have to be chained. Changes to what a slice holds are
 * migrations in its persist config, not this.
 */
export function getStoredStateWithLegacy(legacy: LegacyLocation) {
  return async <S>(
    config: PersistConfig<S>,
  ): Promise<PersistedState | undefined> => {
    // redux-persist types what it reads loosely, as `object`.
    const stored = (await getStoredState(config)) as PersistedState;

    if (stored) return stored;

    const legacyState = (await getStoredState({
      key: legacy.key,
      storage: legacy.storage ?? config.storage,
    })) as Partial<Record<string, PersistedState>> | undefined;

    // Moved as a whole, the slice keeps the version it was stored with, so
    // the migrations in its config go on from there. Taken out of a field, it
    // has none and runs through all of them.
    const slice = legacy.field
      ? legacyState?.[legacy.field]
      : (legacyState as PersistedState);

    if (!slice) return undefined;

    const version = config.version ?? DEFAULT_VERSION;
    const migrated = config.migrate
      ? await config.migrate(slice, version)
      : slice;
    const moved = {
      ...migrated,
      _persist: { version, rehydrated: false },
    } as NonNullable<PersistedState>;

    // Persisting is paused while the store rehydrates, and afterwards a slice
    // is only written once it changes. One that never does would stay at the
    // legacy location alone and be lost when this fallback goes. A device
    // holds legacy state only once the cookie settings were made, so it may
    // be written right away.
    const persistoid = createPersistoid(config);
    persistoid.update(moved);
    await persistoid.flush();

    return moved;
  };
}
