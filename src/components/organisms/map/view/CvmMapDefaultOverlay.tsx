import { AnimatePresence, motion } from "motion/react";
import { CvmInfoSidebar } from "../../cvm/CvmInfoSidebar";
import { CvmInfoModalSheet } from "../../cvm/CvmInfoModalSheet";
import { Cvm, CvmCluster } from "@/lib/shared/types/cvm";
import { GeoCoordinates } from "@/lib/shared/types/geo";
import { FloatingMenuBottomNavigation } from "../../navigation/FloatingMenuBottomNavigation";
import { AnimatedDialogModal } from "@/components/molecules/AnimatedDialogModal";
import { CvmReportDialog } from "../../cvm/CvmReportDialog";
import { ClusterMarker } from "@/components/molecules/map/ClusterMarker";
import { LocationMarker } from "@/components/molecules/map/LocationMarker";
import { SelectedMarker } from "@/components/molecules/map/SelectedMarker";
import { useBreakpointUp } from "@/hooks/useBreakpointUp";
import { CvmInfoDialog } from "../../cvm/CvmInfoDialog";
import { useBreakpointDown } from "@/hooks/useBreakpointDown";
import { useCvmMapDefaultView } from "@/contexts/CvmMapViewProvider";

export interface CvmMapDefaultOverlayProps {
  selectedCvm: Cvm | null;
  markers: Cvm[];
  clusters: CvmCluster[];
  onSelect?: (cvmId: string) => void;
  onDeselect?: () => void;
  onRegister?: (position: GeoCoordinates) => void;
  onUpvote?: (voterPosition: GeoCoordinates) => void;
  onDownvote?: (voterPosition: GeoCoordinates) => void;
  onReposition?: (editorPosition: GeoCoordinates) => void;
  onReport?: (
    reporterPosition: GeoCoordinates,
    type: "missing" | "spam" | "inactive" | "inaccessible",
  ) => void;
}

export function CvmMapDefaultOverlay({
  selectedCvm,
  markers,
  clusters,
  ...props
}: CvmMapDefaultOverlayProps) {
  const isLgUp = useBreakpointUp("lg");
  const isSmDown = useBreakpointDown("sm");

  const { state, openReportDialog, closeReportDialog } = useCvmMapDefaultView();

  return (
    <>
      {isSmDown && (
        <>
          {selectedCvm && (
            <CvmInfoModalSheet
              isOpen={!!selectedCvm}
              onIsOpenChange={() => props.onDeselect?.()}
              {...props}
              cvm={selectedCvm!}
              onReport={openReportDialog}
            />
          )}
          <div className="pointer-events-none absolute z-[40000] flex h-full w-full">
            <div className="relative grow">
              <div className="pointer-events-auto absolute bottom-14 left-1/2 block h-fit w-fit -translate-x-1/2 px-2 lg:hidden">
                <FloatingMenuBottomNavigation onRegister={props.onRegister} />
              </div>
            </div>
          </div>
        </>
      )}
      {!isSmDown && !isLgUp && (
        <>
          <AnimatedDialogModal
            isOpen={!!selectedCvm}
            onOpenChange={() => props.onDeselect?.()}
            placement="bottom"
            isDismissable
          >
            <CvmInfoDialog
              {...props}
              cvm={selectedCvm!}
              onReport={openReportDialog}
            />
          </AnimatedDialogModal>
          <div className="pointer-events-none absolute z-[40000] flex h-full w-full">
            <div className="relative grow">
              <div className="pointer-events-auto absolute bottom-9 left-1/2 block h-fit w-fit -translate-x-1/2 px-2">
                <FloatingMenuBottomNavigation onRegister={props.onRegister} />
              </div>
            </div>
          </div>
        </>
      )}
      {isLgUp && (
        <>
          <div className="pointer-events-none absolute z-[40000] flex h-full w-full">
            <div className="pointer-events-auto h-full shrink-0 pt-[calc(var(--map-inset-top,0px)+1.25rem)] pb-8">
              {/*
               * The column's width is animated both ways so the bottom navigation glides
               * back to the centre on close; the panel itself keeps a fixed width and
               * slides, so its content never reflows mid-animation.
               */}
              <AnimatePresence>
                {!!selectedCvm && (
                  <motion.div
                    className="h-full"
                    initial={{ width: 0 }}
                    animate={{ width: "25.75rem" }}
                    exit={{ width: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <motion.div
                      className="ml-3 h-full w-[25rem] cursor-default"
                      initial={{ x: -24, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: -24, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                    >
                      <CvmInfoSidebar
                        {...props}
                        onClose={() => props.onDeselect?.()}
                        cvm={selectedCvm}
                        onReport={openReportDialog}
                      />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="relative grow">
              <div className="pointer-events-auto absolute bottom-8 left-1/2 z-[2000] h-fit w-fit -translate-x-1/2 px-2">
                <FloatingMenuBottomNavigation onRegister={props.onRegister} />
              </div>
            </div>
          </div>
        </>
      )}
      {markers
        ?.filter((marker) => marker.id !== selectedCvm?.id)
        .map((marker) => (
          <LocationMarker
            key={marker.id}
            cvm={marker}
            onSelect={() => props.onSelect?.(marker.id)}
          />
        ))}
      {clusters?.map((marker, index) => (
        <ClusterMarker
          key={index}
          position={{
            latitude: marker.latitude,
            longitude: marker.longitude,
          }}
          count={marker.count}
        />
      ))}
      {!!selectedCvm && <SelectedMarker cvm={selectedCvm} />}
      <AnimatedDialogModal
        isOpen={state.showReportDialog}
        onOpenChange={closeReportDialog}
      >
        <CvmReportDialog
          onReport={(type) => {
            props.onReport?.(state.reporterPosition!, type);
            closeReportDialog();
          }}
        />
      </AnimatedDialogModal>
    </>
  );
}
