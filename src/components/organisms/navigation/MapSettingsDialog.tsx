import React from "react";
import { useTranslations } from "next-intl";
import { DialogProps } from "react-aria-components";
import { Dialog } from "@/components/atoms/Dialog";
import { DialogHeader } from "@/components/molecules/DialogHeader";
import { MapSettingsDialogContent } from "./MapSettingsDialogContent";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface MapSettingsDialogProps extends Omit<DialogProps, "children"> {}

export function MapSettingsDialog(props: MapSettingsDialogProps) {
  const t = useTranslations("MapSettingsDialog");

  return (
    <Dialog {...props}>
      {({ close }) => (
        <div className="flex flex-col gap-5">
          <DialogHeader title={t("title")} onClose={close} />
          <MapSettingsDialogContent />
        </div>
      )}
    </Dialog>
  );
}
