import { Cvm } from "@/lib/shared/types/cvm";
import { Marker } from "react-map-gl/maplibre";
import { MapPin } from "@/components/atoms/MapPin";

interface SelectedMarkerProps {
  cvm: Cvm;
}

export function SelectedMarker(props: SelectedMarkerProps) {
  return (
    <Marker
      anchor="bottom"
      latitude={props.cvm.latitude}
      longitude={props.cvm.longitude}
      className="z-[20000]"
    >
      <MapPin tone="selected">
        <span className="h-1.5 w-1.5 rounded-full bg-[#c4473d] dark:bg-[#a63a32]" />
      </MapPin>
    </Marker>
  );
}
