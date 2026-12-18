"use client";

import { createContext, useCallback, useContext, useMemo, useRef } from "react";
import { ToastQueue } from "@/components/atoms/Toast";
import type { Toast } from "@/components/atoms/Toast";

export type Notification = Toast;

export interface EnqueueOptions {
  /**
   * Identifies the notification. A new one replaces a visible one with the
   * same id instead of stacking on top of it. Defaults to variant and title.
   */
  id?: string;
  /** Keeps the notification until it is closed, e.g. when it offers an action. */
  persistent?: boolean;
}

type Enqueue = (notification: Notification, options?: EnqueueOptions) => void;

/** More toasts wait their turn, so the stack never covers half the screen. */
const MAX_VISIBLE_TOASTS = 3;

/** Read time per variant: confirmations go quickly, problems stay longer. */
const TIMEOUTS: Record<NonNullable<Toast["variant"]>, number> = {
  default: 6000,
  success: 4000,
  info: 6000,
  warning: 8000,
  error: 8000,
};

const notificationContext = createContext<{
  queue: ToastQueue;
  enqueue: Enqueue;
} | null>(null);

export function NotificationProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const queue = useMemo(
    () => new ToastQueue({ maxVisibleToasts: MAX_VISIBLE_TOASTS }),
    [],
  );
  const keysById = useRef(new Map<string, string>());

  const enqueue = useCallback<Enqueue>(
    (notification, options) => {
      const variant = notification.variant ?? "default";
      const id = options?.id ?? `${variant}:${notification.title}`;

      const previousKey = keysById.current.get(id);
      if (previousKey) {
        queue.close(previousKey);
      }

      const key = queue.add(notification, {
        timeout: options?.persistent ? undefined : TIMEOUTS[variant],
        onClose: () => {
          if (keysById.current.get(id) === key) {
            keysById.current.delete(id);
          }
        },
      });
      keysById.current.set(id, key);
    },
    [queue],
  );

  const value = useMemo(() => ({ queue, enqueue }), [queue, enqueue]);

  return (
    <notificationContext.Provider value={value}>
      {children}
    </notificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(notificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used within a 'NotificationProvider'",
    );
  }

  return context;
}
