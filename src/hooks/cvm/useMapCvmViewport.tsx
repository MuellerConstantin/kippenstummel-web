import { GeoCoordinates } from "@/lib/shared/types/geo";
import { useCallback, useState } from "react";
import { Map } from "maplibre-gl";
import { MapRef, ViewStateChangeEvent } from "react-map-gl/maplibre";

export function useCvmMapViewport() {
  const [map, setMap] = useState<Map | null>(null);
  const [zoom, setZoom] = useState<number>();
  const [bottomLeft, setBottomLeft] = useState<GeoCoordinates>();
  const [topRight, setTopRight] = useState<GeoCoordinates>();

  const updateFromMap = (map: Map) => {
    const bounds = map.getBounds();
    setZoom(Math.ceil(map.getZoom()));
    setBottomLeft({
      latitude: bounds.getSouthWest().lat,
      longitude: bounds.getSouthWest().lng,
    });
    setTopRight({
      latitude: bounds.getNorthEast().lat,
      longitude: bounds.getNorthEast().lng,
    });
  };

  /**
   * Picks up the map as soon as it exists. Its viewport is known from then on,
   * so the machines load alongside the base map instead of after it: the load
   * event only fires once every tile of the first view has arrived.
   */
  const mapRef = useCallback((ref: MapRef | null) => {
    if (!ref) return;

    const instance = ref.getMap();
    setMap(instance);
    updateFromMap(instance);
  }, []);

  const onViewStateChanged = useCallback((e: ViewStateChangeEvent) => {
    updateFromMap(e.target);
  }, []);

  return {
    map,
    zoom,
    bottomLeft,
    topRight,
    mapRef,
    onViewStateChanged,
    flyTo: map?.flyTo.bind(map),
  };
}
