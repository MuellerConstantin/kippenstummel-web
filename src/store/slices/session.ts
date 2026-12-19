import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SessionState {
  showInstallRequest: boolean;
}

const initialState: SessionState = {
  showInstallRequest: true,
};

const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    toggleInstallRequestVisibility: (state) => {
      state.showInstallRequest = !state.showInstallRequest;
    },
    setInstallRequestVisibility: (state, action: PayloadAction<boolean>) => {
      state.showInstallRequest = action.payload;
    },
  },
});

export default sessionSlice;
