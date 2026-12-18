"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useNotifications } from "@/contexts/NotificationProvider";
import { usePWAInstallPrompt } from "@/contexts/PWAInstallProvider";
import { AnimatedDialogModal } from "../molecules/AnimatedDialogModal";
import { IOSInstallInstructionsDialog } from "./IOSInstallInstructionsDialog";
import { useAppSelector, useAppDispatch } from "@/store";
import sessionSlice from "@/store/slices/session";

export function InstallRequestNotificationHandler() {
  const dispatch = useAppDispatch();
  const t = useTranslations("Notifications.installRequest");
  const { enqueue } = useNotifications();

  const visible = useAppSelector((state) => state.session.showInstallRequest);

  const [
    isIOSInstallInstructionDialogOpen,
    setIsIOSInstallInstructionDialogOpen,
  ] = useState(false);

  const { isInstallable, promptInstall, isIOSInstallable } =
    usePWAInstallPrompt();

  const triggerInstall = useCallback(() => {
    if (isIOSInstallable) {
      setIsIOSInstallInstructionDialogOpen(true);
    } else if (isInstallable) {
      promptInstall().then((result) => {
        if (result) {
          window.location.reload();
        }
      });
    }
  }, [promptInstall, isInstallable, isIOSInstallable]);

  useEffect(() => {
    if (visible && (isInstallable || isIOSInstallable)) {
      const timer = setTimeout(() => {
        dispatch(sessionSlice.actions.setInstallRequestVisibility(false));

        enqueue(
          {
            title: t("title"),
            description: t("description"),
            action: { label: t("install"), onPress: triggerInstall },
          },
          { persistent: true },
        );
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [
    enqueue,
    t,
    isInstallable,
    isIOSInstallable,
    triggerInstall,
    dispatch,
    visible,
  ]);

  return (
    <AnimatedDialogModal
      isOpen={isIOSInstallInstructionDialogOpen}
      onOpenChange={setIsIOSInstallInstructionDialogOpen}
      className="max-w-xl"
    >
      <IOSInstallInstructionsDialog />
    </AnimatedDialogModal>
  );
}
