import React from "react";
import { useTranslations } from "next-intl";
import { DialogProps } from "react-aria-components";
import { Dialog } from "@/components/atoms/Dialog";
import { DialogHeader } from "@/components/molecules/DialogHeader";
import { AboutDialogContent } from "./AboutDialogContent";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface AboutDialogProps extends Omit<DialogProps, "children"> {}

export function AboutDialog(props: AboutDialogProps) {
  const t = useTranslations("AboutDialog");

  return (
    <Dialog {...props}>
      {({ close }) => (
        <div className="flex flex-col gap-4">
          <DialogHeader title={t("title")} onClose={close} sticky />
          <AboutDialogContent />
        </div>
      )}
    </Dialog>
  );
}
