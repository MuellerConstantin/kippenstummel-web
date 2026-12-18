import { AdjustableLocationMarker } from "@/components/molecules/map/AdjustableLocationMarker";
import { MapModeBanner } from "@/components/molecules/map/MapModeBanner";
import { ConfirmBottomNavigation } from "../../navigation/ConfirmBottomNavigation";
import { GeoCoordinates } from "@/lib/shared/types/geo";
import { useTranslations } from "next-intl";
import { useCvmMapRepositionView } from "@/contexts/CvmMapViewProvider";
import { MapPinned } from "lucide-react";

export interface CvmMapRepositionOverlayProps {
  onReposition?: (
    newPosition: GeoCoordinates,
    editorPosition: GeoCoordinates,
  ) => void;
  onCancel?: () => void;
}

export function CvmMapRepositionOverlay({
  onReposition,
  onCancel,
}: CvmMapRepositionOverlayProps) {
  const t = useTranslations("CvmMapRepositionOverlay");

  const { state, adaptRepositionCurrentPosition } = useCvmMapRepositionView();

  return (
    <>
      <div className="pointer-events-none absolute bottom-[8.25rem] left-1/2 z-[50000] flex w-full -translate-x-1/2 justify-center px-3 sm:top-[calc(var(--map-inset-top,0px)+1.25rem)] sm:bottom-auto">
        <MapModeBanner
          icon={MapPinned}
          title={t("description")}
          hint={t("hint")}
        />
      </div>
      <AdjustableLocationMarker
        reference={{
          position: state.originalPosition!,
          maxDistance: 25,
        }}
        position={state.currentPosition!}
        onAdapt={adaptRepositionCurrentPosition}
      />
      <div className="pointer-events-auto absolute bottom-14 left-1/2 z-[50000] block h-fit w-fit -translate-x-1/2 px-2 sm:bottom-9 lg:bottom-8">
        <ConfirmBottomNavigation
          confirmLabel={t("confirm")}
          onCancel={onCancel}
          onConfirm={() =>
            onReposition?.(state.currentPosition!, state.editorPosition!)
          }
        />
      </div>
    </>
  );
}
