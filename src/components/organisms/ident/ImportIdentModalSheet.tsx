import { useTranslations } from "next-intl";
import { chain } from "react-aria";
import { ModalSheet } from "@/components/molecules/ModalSheet";
import { ImportIdentDialogContent } from "./ImportIdentDialogContent";

interface ImportIdentModalSheetProps {
  isOpen: boolean;
  onIsOpenChange?: (isOpen: boolean) => void;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export function ImportIdentModalSheet(props: ImportIdentModalSheetProps) {
  const t = useTranslations("ImportIdentDialog");

  return (
    <ModalSheet
      isOpen={props.isOpen}
      onIsOpenChange={props.onIsOpenChange}
      title={t("title")}
    >
      <div className="flex flex-col gap-4">
        <ImportIdentDialogContent
          onConfirm={chain(
            () => props.onIsOpenChange?.(false),
            props.onConfirm,
          )}
          onCancel={chain(() => props.onIsOpenChange?.(false), props.onCancel)}
        />
      </div>
    </ModalSheet>
  );
}
