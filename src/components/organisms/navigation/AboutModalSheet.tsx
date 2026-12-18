import React from "react";
import { useTranslations } from "next-intl";
import { ModalSheet } from "@/components/molecules/ModalSheet";
import { AboutDialogContent } from "./AboutDialogContent";

interface AboutModalSheetProps {
  isOpen: boolean;
  onIsOpenChange?: (isOpen: boolean) => void;
}

export function AboutModalSheet(props: AboutModalSheetProps) {
  const t = useTranslations("AboutDialog");

  return (
    <ModalSheet
      isOpen={props.isOpen}
      onIsOpenChange={props.onIsOpenChange}
      title={t("title")}
    >
      <div className="flex flex-col gap-4">
        <AboutDialogContent />
      </div>
    </ModalSheet>
  );
}
