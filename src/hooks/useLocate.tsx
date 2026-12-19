import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import locationSlice from "@/store/slices/location";
import useLocationErrorNotification from "@/hooks/useLocationErrorNotification";
import { LOCATION_TTL, LOCATION_COOLDOWN } from "@/lib/shared/constants";
import { GeoCoordinates } from "@/lib/shared/types/geo";

/**
 * Handles a rejected `locate()` that needs nothing more: the user has already
 * been told why their location is unknown, the action simply does not happen.
 * Leaving the rejection unhandled would only end up in the console.
 */
export function ignoreReportedLocationError() {}

export default function useLocate() {
  const dispatch = useAppDispatch();
  const notifyLocationError = useLocationErrorNotification();

  const lastLocation = useAppSelector((state) => state.location.location);
  const lastLocatedAt = useAppSelector((state) => state.location.locatedAt);

  const locate = useCallback(
    (options?: PositionOptions) => {
      return new Promise<GeoCoordinates>((resolve, reject) => {
        if (
          lastLocation &&
          lastLocatedAt &&
          Date.now() - new Date(lastLocatedAt).getTime() < LOCATION_COOLDOWN
        ) {
          return resolve(lastLocation);
        }

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const location = {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            };

            dispatch(locationSlice.actions.setLocation(location));
            resolve(location);
          },
          (err) => {
            if (
              lastLocation &&
              lastLocatedAt &&
              Date.now() - new Date(lastLocatedAt).getTime() < LOCATION_TTL
            ) {
              return resolve(lastLocation);
            }

            notifyLocationError(err);
            dispatch(locationSlice.actions.clearLocation());
            reject(err);
          },
          { enableHighAccuracy: true, maximumAge: 0, ...options },
        );
      });
    },
    [dispatch, notifyLocationError, lastLocation, lastLocatedAt],
  );

  return locate;
}
