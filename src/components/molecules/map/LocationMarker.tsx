import { Cvm } from "@/lib/shared/types/cvm";
import { Marker } from "react-map-gl/maplibre";
import { CvmScorePin } from "./CvmScorePin";

interface LocationMarkerProps {
  cvm: Cvm;
  onSelect: () => void;
}

export function LocationMarker(props: LocationMarkerProps) {
  return (
    <Marker
      latitude={props.cvm.latitude}
      longitude={props.cvm.longitude}
      onClick={props.onSelect}
      className="z-[15000] cursor-pointer"
      anchor="bottom"
    >
      <div className="transition-transform duration-150 hover:-translate-y-0.5">
        <CvmScorePin score={props.cvm.score} />
      </div>
    </Marker>
  );
}
