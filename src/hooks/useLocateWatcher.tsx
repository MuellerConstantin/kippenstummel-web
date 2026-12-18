import { useCallback, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import locationSlice from "@/store/slices/location";
import useLocationErrorNotification from "@/hooks/useLocationErrorNotification";

export default function useLocateWatcher() {
  const dispatch = useAppDispatch();
  const notifyLocationError = useLocationErrorNotification();

  const watchIdRef = useRef<number | null>(null);

  const isWatching = useAppSelector((state) => !!state.location.isWatching);
  const autoLocation = useAppSelector((state) => state.usability.autoLocation);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      dispatch(locationSlice.actions.setIsWatching(false));
    }
  }, [dispatch]);

  const startWatching = useCallback(
    (options?: PositionOptions) => {
      if (watchIdRef.current !== null) {
        return;
      }

      const id = navigator.geolocation.watchPosition(
        (pos) => {
          const location = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          dispatch(locationSlice.actions.setLocation(location));
        },
        (err) => {
          notifyLocationError(err);
          dispatch(locationSlice.actions.clearLocation());

          // Without permission every further attempt fails the same way.
          if (err.code === err.PERMISSION_DENIED) {
            stopWatching();
          }
        },
        { enableHighAccuracy: true, maximumAge: 0, ...options },
      );

      watchIdRef.current = id;
      dispatch(locationSlice.actions.setIsWatching(true));
    },
    [dispatch, notifyLocationError, stopWatching],
  );

  useEffect(() => {
    if (autoLocation) {
      startWatching();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { startWatching, stopWatching, isWatching };
}
