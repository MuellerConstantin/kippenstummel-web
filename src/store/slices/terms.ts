import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface TermsState {
  /**
   * The terms of service accepted, which includes confirming to be at least
   * 18 years old.
   */
  accepted: boolean;
}

const initialState: TermsState = {
  accepted: false,
};

const termsSlice = createSlice({
  name: "terms",
  initialState,
  reducers: {
    setAccepted(state, action: PayloadAction<boolean>) {
      state.accepted = action.payload;
    },
  },
});

export default termsSlice;
