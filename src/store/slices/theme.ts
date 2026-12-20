import { createSlice, PayloadAction } from "@reduxjs/toolkit";

/**
 * Starting point for the theme, used until the user has made a choice of their
 * own. Resolves to `false` on the server, which is only safe as long as nothing
 * server rendered reads it: today the `PersistGate` renders its children in the
 * browser only. Should that change, the initial value has to reach the server
 * some other way, or the theme toggle hydrates out of sync.
 */
function prefersDarkMode(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

interface ThemeState {
  darkMode: boolean;
}

const initialState: ThemeState = {
  darkMode: prefersDarkMode(),
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    toggleMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    setDarkMode: (state, action: PayloadAction<boolean>) => {
      state.darkMode = action.payload;
    },
  },
});

export default themeSlice;
