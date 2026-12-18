"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/atoms/Button";
import { usePWAInstallPrompt } from "@/contexts/PWAInstallProvider";
import { IOSInstallInstructionsDialog } from "@/components/organisms/IOSInstallInstructionsDialog";
import { AnimatedDialogModal } from "@/components/molecules/AnimatedDialogModal";
import { TooltipTrigger } from "react-aria-components";
import { Tooltip } from "@/components/atoms/Tooltip";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Download } from "lucide-react";

export function InstallAppButton() {
  const t = useTranslations("JumbotronCta");
  const { isInstallable, promptInstall, isIOSInstallable } =
    usePWAInstallPrompt();

  const [
    isIOSInstallInstructionDialogOpen,
    setIsIOSInstallInstructionDialogOpen,
  ] = useState(false);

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

  if (!isInstallable && !isIOSInstallable) return null;

  return (
    <>
      <Button
        onPress={triggerInstall}
        className="flex h-12 items-center gap-2 rounded-xl !border-white/40 !bg-white/15 px-5 font-semibold !text-white hover:!bg-white/25"
      >
        <Download className="h-5 w-5" />
        {t("install.button")}
      </Button>
      <AnimatedDialogModal
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        isOpen={isIOSInstallInstructionDialogOpen}
        onOpenChange={setIsIOSInstallInstructionDialogOpen}
        className="max-w-xl"
      >
        <IOSInstallInstructionsDialog />
      </AnimatedDialogModal>
    </>
  );
}

export function JumbotronCta() {
  const router = useRouter();
  const t = useTranslations("JumbotronCta");
  const { isInstallable, isIOSInstallable } = usePWAInstallPrompt();

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
      <Button
        onPress={() => router.push("/map")}
        className="flex h-12 items-center gap-2 rounded-xl !border-transparent !bg-white px-6 font-semibold !text-green-700 hover:!bg-green-50 dark:!bg-slate-900 dark:!text-green-400 dark:hover:!bg-slate-800"
      >
        <Image
          src="/images/logo.svg"
          alt=""
          width={28}
          height={20}
          className="-rotate-16"
        />
        {t("gettingStarted")}
      </Button>
      {(isInstallable || isIOSInstallable) && (
        <TooltipTrigger>
          <InstallAppButton />
          <Tooltip>{t("install.tooltip")}</Tooltip>
        </TooltipTrigger>
      )}
    </div>
  );
}
