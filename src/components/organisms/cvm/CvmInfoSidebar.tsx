import { Cvm } from "@/lib/shared/types/cvm";
import { GeoCoordinates } from "@/lib/shared/types/geo";
import { CvmInfoDialogContent } from "./CvmInfoDialogContent";

export interface CvmInfoSidebarProps {
  cvm: Cvm;
  onClose: () => void;
  onUpvote?: (voterPosition: GeoCoordinates) => void;
  onDownvote?: (voterPosition: GeoCoordinates) => void;
  onReposition?: (editorPosition: GeoCoordinates) => void;
  onReport?: (reporterPosition: GeoCoordinates) => void;
}

export function CvmInfoSidebar(props: CvmInfoSidebarProps) {
  return (
    <div className="shadow-float h-full w-full overflow-y-auto overscroll-contain rounded-2xl bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
      <CvmInfoDialogContent {...props} bleed />
    </div>
  );
}
