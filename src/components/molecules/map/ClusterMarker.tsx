import { useMemo, useCallback } from "react";
import { tv } from "tailwind-variants";
import { GeoCoordinates } from "@/lib/shared/types/geo";
import { Marker, useMap } from "react-map-gl/maplibre";

const cluster = tv({
  base: "flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white tabular-nums shadow-[0_1px_3px_rgb(0_0_0/0.15)] transition-transform duration-150 hover:scale-105 dark:border-slate-900",
  variants: {
    magnitude: {
      small: "bg-green-600 ring-4 ring-green-600/15",
      medium: "bg-amber-500 ring-4 ring-amber-500/15",
      large: "bg-orange-500 ring-4 ring-orange-500/15",
    },
  },
});

interface ClusterMarkerProps {
  count: number;
  position: GeoCoordinates;
}

export function ClusterMarker(props: ClusterMarkerProps) {
  const { current: map } = useMap();

  const magnitude =
    props.count < 10 ? "small" : props.count < 100 ? "medium" : "large";

  const formattedCount = useMemo(() => {
    if (props.count < 1000) return props.count.toString();
    if (props.count < 1_000_000) return (props.count / 1000).toFixed(0) + "K";
    if (props.count < 1_000_000_000)
      return (props.count / 1_000_000).toFixed(0) + "M";

    return "1B+";
  }, [props.count]);

  /*
   * The API clusters with a 150px radius but sends no zoom at which a cluster
   * breaks apart. Two levels quadruple the distances between its machines,
   * which usually splits it, where a single level often only shrinks it.
   */
  const handleClick = useCallback(() => {
    const newZoom = Math.min(Math.ceil(map!.getZoom()) + 2, map!.getMaxZoom());

    map!.flyTo({
      center: [props.position.longitude, props.position.latitude],
      zoom: newZoom,
    });
  }, [map, props.position]);

  return (
    <Marker
      latitude={props.position.latitude}
      longitude={props.position.longitude}
      onClick={handleClick}
      className="z-[10000] cursor-pointer"
    >
      <div className={cluster({ magnitude })}>{formattedCount}</div>
    </Marker>
  );
}
