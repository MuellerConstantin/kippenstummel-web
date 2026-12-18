import { useTranslations } from "next-intl";
import { DialogProps } from "react-aria-components";
import { chain } from "react-aria";
import { Dialog } from "@/components/atoms/Dialog";
import { DialogHeader } from "@/components/molecules/DialogHeader";
import { RequestIdentDialogContent } from "./RequestIdentDialogContent";

interface RequestIdentDialogProps extends Omit<DialogProps, "children"> {
  onConfirm?: () => void;
  onCancel?: () => void;
  onSignOut?: () => void;
  formerIdentityRejected?: boolean;
}

export function RequestIdentDialog({
  onCancel,
  onConfirm,
  onSignOut,
  formerIdentityRejected,
  ...props
}: RequestIdentDialogProps) {
  const t = useTranslations("RequestIdentDialog");

  return (
    <Dialog {...props}>
      {({ close }) => (
        <div className="flex flex-col gap-4">
          <DialogHeader title={t("title")} onClose={chain(close, onCancel)} />
          <RequestIdentDialogContent
            onConfirm={chain(close, onConfirm)}
            onCancel={chain(close, onCancel)}
            onSignOut={onSignOut && chain(close, onSignOut)}
            formerIdentityRejected={formerIdentityRejected}
          />
        </div>
      )}
    </Dialog>
  );
}
