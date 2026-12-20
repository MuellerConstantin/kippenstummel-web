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
import usabilitySlice, {
  syncRecurringUserCookie,
} from "@/store/slices/usability";
import identSlice from "./slices/ident";
import privacySlice from "./slices/privacy";
import locationSlice from "./slices/location";
import sessionSlice from "./slices/session";
import themeSlice from "./slices/theme";
import { getStoredStateWithLegacy } from "./legacyStorage";
import { PrivacySettingsDialog } from "@/components/organisms/PrivacySettingsDialog";
import { AnimatedDialogModal } from "@/components/molecules/AnimatedDialogModal";

// Until each slice got a key of its own, usability, ident and privacy were
// kept together under "kippenstummel", the dark mode within usability. Their
// `getStoredState` takes them from there; remove it from these configs after
// June 2027.
const usabilityPersist = persistReducer(
  {
    key: "kippenstummel-usability",
    version: 2,
    storage: localStorage,
    migrate: createMigrate(
      {
        // The dark mode moved to the theme slice.
        2: (state) => {
          const usability = { ...state } as Record<string, unknown>;
          delete usability.darkMode;

          return usability as PersistedState;
        },
      },
      { debug: false },
    ),
    getStoredState: getStoredStateWithLegacy({
      key: "kippenstummel",
      field: "usability",
    }),
  },
  usabilitySlice.reducer,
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
    migrate: createMigrate({}, { debug: false }),
    getStoredState: getStoredStateWithLegacy({
      key: "kippenstummel",
      field: "privacy",
    }),
  },
  privacySlice.reducer,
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
  usability: usabilityPersist,
  theme: themePersist,
  ident: identPersist,
  privacy: privacyPersist,
  location: locationSlice.reducer,
  session: sessionPersist,
});

const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
  actionCreator: usabilitySlice.actions.setRecurringUser,
  effect: async (action) => {
    // Syncs the recurring user state to a cookie to make it accessible in server components and on the initial page load
    syncRecurringUserCookie(action.payload);
  },
});

listenerMiddleware.startListening({
  predicate: (action) =>
    action.type === REHYDRATE && action.key === "kippenstummel-usability",
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as {
      usability?: { recurringUser?: boolean };
      privacy?: { cookieSettingsSelected?: boolean };
    };

    // Renews the recurring user cookie on app start if the user is recurring, to prevent it from expiring while the user is active
    syncRecurringUserCookie(state.usability?.recurringUser === true);
  },
});

const isCookieChoice = isAnyOf(
  privacySlice.actions.acceptAll,
  privacySlice.actions.declineAll,
  privacySlice.actions.saveCustom,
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

  const cookieSettingsSelected = useAppSelector(
    (state) => state.privacy.cookieSettingsSelected,
  );

  useEffect(() => {
    if (cookieSettingsSelected) {
      persistor.persist();
      persistor.flush();
    }
  }, [cookieSettingsSelected, persistor]);

  return (
    <>
      {children}
      <AnimatedDialogModal
        isOpen={rehydrated && !cookieSettingsSelected}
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
