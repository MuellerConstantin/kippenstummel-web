import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useNotifications } from "@/contexts/NotificationProvider";

function messageKey(error: GeolocationPositionError) {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return "permissionDenied";
    case error.POSITION_UNAVAILABLE:
      return "unavailable";
    case error.TIMEOUT:
      return "timeout";
    default:
      return "default";
  }
}

/**
 * Tells the user why their location could not be determined. One-off lookups
 * and the watcher share it, so a failure reported by both shows up only once.
 */
export default function useLocationErrorNotification() {
  const t = useTranslations("Notifications.locationDeterminationFailed");
  const { enqueue } = useNotifications();

  return useCallback(
    (error: GeolocationPositionError) => {
      const key = messageKey(error);

      enqueue(
        {
          title: t(`${key}.title`),
          description: t(`${key}.description`),
          variant: "error",
        },
        { id: "location-error" },
      );
    },
    [enqueue, t],
  );
}
