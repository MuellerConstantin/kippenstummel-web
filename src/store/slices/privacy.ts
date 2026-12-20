import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ConsentFlags {
  /** Extended analytics with Umami. */
  analytics: boolean;
  /** Loading the map, whose tiles come from a third party. */
  map: boolean;
}

export interface PrivacyState {
  consentSelected: boolean;
  consents: ConsentFlags;
}

const initialState: PrivacyState = {
  consentSelected: false,
  consents: {
    analytics: false,
    map: false,
  },
};

const privacySlice = createSlice({
  name: "privacy",
  initialState,
  reducers: {
    setConsents(state, action: PayloadAction<Partial<ConsentFlags>>) {
      state.consentSelected = true;
      state.consents = { ...state.consents, ...action.payload };
    },
    setConsent(
      state,
      action: PayloadAction<{ category: keyof ConsentFlags; granted: boolean }>,
    ) {
      state.consentSelected = true;
      state.consents[action.payload.category] = action.payload.granted;
    },
  },
});

export default privacySlice;
