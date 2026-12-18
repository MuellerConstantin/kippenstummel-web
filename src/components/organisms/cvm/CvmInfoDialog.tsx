import { Dialog } from "@/components/atoms/Dialog";
import { Cvm } from "@/lib/shared/types/cvm";
import { GeoCoordinates } from "@/lib/shared/types/geo";
import { CvmInfoDialogContent } from "./CvmInfoDialogContent";

export interface CvmInfoMobileDialogProps {
  cvm: Cvm;
  onUpvote?: (voterPosition: GeoCoordinates) => void;
  onDownvote?: (voterPosition: GeoCoordinates) => void;
  onReposition?: (editorPosition: GeoCoordinates) => void;
  onReport?: (reporterPosition: GeoCoordinates) => void;
}

export function CvmInfoDialog(props: CvmInfoMobileDialogProps) {
  return (
    <Dialog className="!p-0">
      {({ close }) => <CvmInfoDialogContent {...props} onClose={close} bleed />}
    </Dialog>
  );
}
