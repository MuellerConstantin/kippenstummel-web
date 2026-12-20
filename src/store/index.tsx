"use client";

import React, {
  useRef,
  useEffect,
  useCallback,
  useContext,
  useSyncExternalStore,
  createContext,
} from "react";
import { Provider, useDispatch, useSelector, useStore } from "react-redux";
import {
  configureStore,
  combineReducers,
  createListenerMiddleware,
  isAnyOf,
  type Middleware,
} from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  createMigrate,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  type Persistor,
  type PersistedState,
} from "redux-persist";
import { PersistGate } from "redux-persist/integration/react";
import localStorage from "redux-persist/lib/storage";
import sessionStorage from "redux-persist/lib/storage/session";
import { injectStore } from "@/lib/client/api";
import mapSlice, { syncRecurringUserCookie } from "@/store/slices/map";
import identSlice from "./slices/ident";
import privacySlice from "./slices/privacy";
import termsSlice from "./slices/terms";
import locationSlice from "./slices/location";
import sessionSlice from "./slices/session";
import themeSlice from "./slices/theme";
import { getStoredStateWithLegacy } from "./legacyStorage";
import { PrivacySettingsDialog } from "@/components/organisms/PrivacySettingsDialog";
import { AnimatedDialogModal } from "@/components/molecules/AnimatedDialogModal";

// Until each slice got a key of its own, the map settings (then usability),
// ident and privacy were kept together under "kippenstummel", the dark mode
// within usability and the accepted terms of service within privacy. Their
// `getStoredState` takes them from there; remove it from these configs after
// June 2027.
const mapPersist = persistReducer(
  {
    key: "kippenstummel-map",
    version: 1,
    storage: localStorage,
    migrate: createMigrate(
      {
        // Taken from the legacy usability slice. The dark mode moved to the
        // theme slice; whether the user is recurring follows from the consent
        // to the map and the accepted terms of service.
        1: (state) => {
          const map = { ...state } as Record<string, unknown>;
          delete map.darkMode;
          delete map.recurringUser;

          return map as PersistedState;
        },
      },
      { debug: false },
    ),
    getStoredState: getStoredStateWithLegacy({
      key: "kippenstummel",
      field: "usability",
    }),
  },
  mapSlice.reducer,
);

const themePersist = persistReducer(
  {
    key: "kippenstummel-theme",
    version: 1,
    storage: localStorage,
    migrate: createMigrate(
      {
        // Taken from the legacy usability slice, which held the dark mode
        // among the map settings.
        1: (state) => {
          const { darkMode } = (state ?? {}) as { darkMode?: unknown };

          return (
            typeof darkMode === "boolean" ? { darkMode } : {}
          ) as PersistedState;
        },
      },
      { debug: false },
    ),
    getStoredState: getStoredStateWithLegacy({
      key: "kippenstummel",
      field: "usability",
    }),
  },
  themeSlice.reducer,
);

const identPersist = persistReducer(
  {
    key: "kippenstummel-ident",
    version: 1,
    storage: localStorage,
    migrate: createMigrate({}, { debug: false }),
    getStoredState: getStoredStateWithLegacy({
      key: "kippenstummel",
      field: "ident",
    }),
  },
  identSlice.reducer,
);

const privacyPersist = persistReducer(
  {
    key: "kippenstummel-privacy",
    version: 1,
    storage: localStorage,
    migrate: createMigrate(
      {
        // The cookie settings became consents. Technical cookies were always
        // on and personalization gated nothing, so both are gone. The map
        // opt-in was the consent to the map and the accepted terms of service
        // in one; the terms slice takes the latter.
        1: (state) => {
          const privacy = (state ?? {}) as {
            cookieSettingsSelected?: unknown;
            allowAnalyticsCookies?: unknown;
            mapOptInAllowed?: unknown;
          };

          return {
            consentSelected: privacy.cookieSettingsSelected === true,
            consents: {
              analytics: privacy.allowAnalyticsCookies === true,
              map: privacy.mapOptInAllowed === true,
            },
          } as unknown as PersistedState;
        },
      },
      { debug: false },
    ),
    getStoredState: getStoredStateWithLegacy({
      key: "kippenstummel",
      field: "privacy",
    }),
  },
  privacySlice.reducer,
);

const termsPersist = persistReducer(
  {
    key: "kippenstummel-terms",
    version: 1,
    storage: localStorage,
    migrate: createMigrate(
      {
        // Taken from the legacy privacy slice, whose map opt-in accepted the
        // terms of service along with the consent to the map.
        1: (state) => {
          const { mapOptInAllowed } = (state ?? {}) as {
            mapOptInAllowed?: unknown;
          };

          return {
            accepted: mapOptInAllowed === true,
          } as unknown as PersistedState;
        },
      },
      { debug: false },
    ),
    getStoredState: getStoredStateWithLegacy({
      key: "kippenstummel",
      field: "privacy",
    }),
  },
  termsSlice.reducer,
);

const sessionPersist = persistReducer(
  {
    key: "kippenstummel-session",
    version: 1,
    storage: sessionStorage,
    migrate: createMigrate({}, { debug: false }),
  },
  sessionSlice.reducer,
);

export const rootReducer = combineReducers({
  map: mapPersist,
  theme: themePersist,
  ident: identPersist,
  privacy: privacyPersist,
  terms: termsPersist,
  location: locationSlice.reducer,
  session: sessionPersist,
});

const listenerMiddleware = createListenerMiddleware();

/** The map is shown once it is consented to and the terms are accepted. */
const isMapAllowed = (state: ReturnType<typeof rootReducer>) =>
  state.privacy.consents.map && state.terms.accepted;

listenerMiddleware.startListening({
  // Syncs the cookie whenever that changes, and renews it on every start, so
  // it does not expire while the user is active.
  predicate: (action, current, previous) =>
    action.type === REHYDRATE ||
    isMapAllowed(current as ReturnType<typeof rootReducer>) !==
      isMapAllowed(previous as ReturnType<typeof rootReducer>),
  effect: async (_action, listenerApi) => {
    syncRecurringUserCookie(
      isMapAllowed(listenerApi.getState() as ReturnType<typeof rootReducer>),
    );
  },
});

const isCookieChoice = isAnyOf(
  privacySlice.actions.setConsents,
  privacySlice.actions.setConsent,
);

export const makeStore = () => {
  // The middleware below is created before the persistor it resumes.
  const persistorRef: { current?: Persistor } = {};

  // The cookie settings are made while persisting is paused, and redux-persist
  // only writes what changes once it resumes. Resuming right before the
  // choice gets it written like any other change.
  const resumePersistingOnCookieChoice: Middleware =
    () => (next) => (action) => {
      if (isCookieChoice(action)) persistorRef.current?.persist();

      return next(action);
    };

  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      })
        .concat(resumePersistingOnCookieChoice)
        .concat(listenerMiddleware.middleware),
  });

  const persistor = persistStore(store);
  persistorRef.current = persistor;

  persistor.pause();

  return [store, persistor] as const;
};

export type AppStore = ReturnType<typeof makeStore>[0];
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<AppStore>();

function ThemeSwitcher({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const rehydrated = useRehydrated();
  const darkMode = useAppSelector((state) => state.theme.darkMode);

  useEffect(() => {
    // Until the stored choice is back, the class set by the theme script in
    // the root layout is more accurate than the default state.
    if (!rehydrated) return;

    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode, rehydrated]);

  return children;
}

const PersistorContext = createContext<Persistor | null>(null);

function usePersistor(): Persistor {
  const persistor = useContext(PersistorContext);

  if (!persistor) {
    throw new Error("usePersistor must be used below a StoreProvider");
  }

  return persistor;
}

/**
 * Whether redux-persist has restored the persisted state. Server renders and
 * the very first client render report `false`, so anything that would briefly
 * show default state instead of the user's own can hold back until it is true.
 */
export function useRehydrated(): boolean {
  const persistor = usePersistor();

  const subscribe = useCallback(
    (onStoreChange: () => void) => persistor.subscribe(onStoreChange),
    [persistor],
  );

  return useSyncExternalStore(
    subscribe,
    () => persistor.getState().bootstrapped,
    () => false,
  );
}

/**
 * Withholds its children until the persisted state is restored.
 */
export function RehydrationBoundary({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const persistor = usePersistor();

  return (
    <PersistGate persistor={persistor} loading={null}>
      {children}
    </PersistGate>
  );
}

/**
 * Asks for cookie settings until they have been made, and starts persisting
 * once they allow it. The dialog waits for rehydration, otherwise returning
 * visitors would see it flash open before their stored choice arrives.
 */
function PrivacySettingsGuard({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const persistor = usePersistor();
  const rehydrated = useRehydrated();

  const consentSelected = useAppSelector(
    (state) => state.privacy.consentSelected,
  );

  useEffect(() => {
    if (consentSelected) {
      persistor.persist();
      persistor.flush();
    }
  }, [consentSelected, persistor]);

  return (
    <>
      {children}
      <AnimatedDialogModal
        isOpen={rehydrated && !consentSelected}
        className="max-w-xl"
      >
        <PrivacySettingsDialog />
      </AnimatedDialogModal>
    </>
  );
}

export function StoreProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const storeRef = useRef<ReturnType<typeof makeStore>>(undefined);

  if (!storeRef.current) {
    storeRef.current = makeStore();
    injectStore(storeRef.current[0]);

    if (
      process.env.NODE_ENV !== "production" &&
      typeof window !== "undefined"
    ) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).__getState__ = () => storeRef.current?.[0].getState();
    }
  }

  return (
    <Provider store={storeRef.current[0]}>
      <PersistorContext.Provider value={storeRef.current[1]}>
        <PrivacySettingsGuard>
          <ThemeSwitcher>{children}</ThemeSwitcher>
        </PrivacySettingsGuard>
      </PersistorContext.Provider>
    </Provider>
  );
}
