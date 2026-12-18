import React from "react";
import { useTranslations } from "next-intl";
import { ModalSheet } from "@/components/molecules/ModalSheet";
import { MapSettingsDialogContent } from "./MapSettingsDialogContent";

interface MapSettingsModalSheetProps {
  isOpen: boolean;
  onIsOpenChange?: (isOpen: boolean) => void;
}

export function MapSettingsModalSheet(props: MapSettingsModalSheetProps) {
  const t = useTranslations("MapSettingsDialog");

  return (
    <ModalSheet
      isOpen={props.isOpen}
      onIsOpenChange={props.onIsOpenChange}
      title={t("title")}
    >
      <MapSettingsDialogContent />
    </ModalSheet>
  );
}
