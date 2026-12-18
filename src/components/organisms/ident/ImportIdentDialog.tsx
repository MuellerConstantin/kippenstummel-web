import { useTranslations } from "next-intl";
import { DialogProps } from "react-aria-components";
import { chain } from "react-aria";
import { Dialog } from "@/components/atoms/Dialog";
import { DialogHeader } from "@/components/molecules/DialogHeader";
import { ImportIdentDialogContent } from "./ImportIdentDialogContent";

interface ImportIdentDialogProps extends Omit<DialogProps, "children"> {
  onConfirm?: () => void;
  onCancel?: () => void;
}

export function ImportIdentDialog({
  onCancel,
  onConfirm,
  ...props
}: ImportIdentDialogProps) {
  const t = useTranslations("ImportIdentDialog");

  return (
    <Dialog {...props}>
      {({ close }) => (
        <div className="flex flex-col gap-4">
          <DialogHeader title={t("title")} onClose={chain(close, onCancel)} />
          <ImportIdentDialogContent
            onConfirm={chain(close, onConfirm)}
            onCancel={chain(close, onCancel)}
          />
        </div>
      )}
    </Dialog>
  );
}
