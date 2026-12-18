import React from "react";
import { useTranslations } from "next-intl";
import { DialogProps } from "react-aria-components";
import { Dialog } from "@/components/atoms/Dialog";
import { DialogHeader } from "@/components/molecules/DialogHeader";
import { HelpDialogContent } from "./HelpDialogContent";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface HelpDialogProps extends Omit<DialogProps, "children"> {}

export function HelpDialog(props: HelpDialogProps) {
  const t = useTranslations("HelpDialog");

  return (
    <Dialog {...props}>
      {({ close }) => (
        <div className="flex flex-col gap-4">
          <DialogHeader title={t("title")} onClose={close} sticky />
          <HelpDialogContent />
        </div>
      )}
    </Dialog>
  );
}
