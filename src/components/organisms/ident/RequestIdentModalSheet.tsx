import { useTranslations } from "next-intl";
import { chain } from "react-aria";
import { ModalSheet } from "@/components/molecules/ModalSheet";
import { RequestIdentDialogContent } from "./RequestIdentDialogContent";

interface RequestIdentModalSheetProps {
  isOpen: boolean;
  onIsOpenChange?: (isOpen: boolean) => void;
  onConfirm?: () => void;
  onCancel?: () => void;
  onSignOut?: () => void;
  formerIdentityRejected?: boolean;
}

export function RequestIdentModalSheet(props: RequestIdentModalSheetProps) {
  const t = useTranslations("RequestIdentDialog");

  return (
    <ModalSheet
      isOpen={props.isOpen}
      onIsOpenChange={props.onIsOpenChange}
      title={t("title")}
    >
      <div className="flex flex-col gap-4">
        <RequestIdentDialogContent
          onConfirm={chain(
            () => props.onIsOpenChange?.(false),
            props.onConfirm,
          )}
          onCancel={chain(() => props.onIsOpenChange?.(false), props.onCancel)}
          onSignOut={
            props.onSignOut &&
            chain(() => props.onIsOpenChange?.(false), props.onSignOut)
          }
          formerIdentityRejected={props.formerIdentityRejected}
        />
      </div>
    </ModalSheet>
  );
}
