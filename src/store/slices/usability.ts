import { DEFAULT_MAP_ZOOM } from "@/lib/shared/constants";
import { GeoCoordinates } from "@/lib/shared/types/geo";
import Cookies from "js-cookie";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UsabilityState {
  recurringUser: boolean;
  mapView: {
    center: GeoCoordinates;
    zoom: number;
  };
  mapFilters?: {
    score?: {
      min?: number;
      max?: number;
    };
  };
  autoLocation?: boolean;
}

const initialState: UsabilityState = {
  recurringUser: false,
  mapView: {
    center: { latitude: 49.006889, longitude: 8.403653 },
    zoom: DEFAULT_MAP_ZOOM,
  },
  mapFilters: {},
};

const usabilitySlice = createSlice({
  name: "usability",
  initialState,
  reducers: {
    setRecurringUser: (state, action: PayloadAction<boolean>) => {
      state.recurringUser = action.payload;
    },
    setMapFilters: (
      state,
      action: PayloadAction<UsabilityState["mapFilters"]>,
    ) => {
      state.mapFilters = action.payload;
    },
    setScoreMapFilters: (
      state,
      action: PayloadAction<{ min: number; max: number }>,
    ) => {
      state.mapFilters = { ...state.mapFilters, score: action.payload };
    },
    setMapView: (
      state,
      action: PayloadAction<{ center: GeoCoordinates; zoom: number }>,
    ) => {
      state.mapView = action.payload;
    },
    toggleAutoLocation: (state) => {
      state.autoLocation = !state.autoLocation;
    },
    setAutoLocation: (state, action: PayloadAction<boolean>) => {
      state.autoLocation = action.payload;
    },
  },
});

export const syncRecurringUserCookie = (recurringUser: boolean) => {
  if (recurringUser) {
    Cookies.set("kippenstummel-recurring-user", "1", {
      expires: 365,
      sameSite: "lax",
      path: "/",
    });
  } else {
    Cookies.remove("kippenstummel-recurring-user", { path: "/" });
  }
};

export default usabilitySlice;
