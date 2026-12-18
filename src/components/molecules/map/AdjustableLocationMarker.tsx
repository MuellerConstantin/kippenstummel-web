"use client";

import { useEffect, useMemo, useState } from "react";
import { Marker, Source, Layer, MarkerDragEvent } from "react-map-gl/maplibre";
import { Move } from "lucide-react";
import { MapPin } from "@/components/atoms/MapPin";
import * as turf from "@turf/turf";
import { GeoCoordinates } from "@/lib/shared/types/geo";

interface AdjustableLocationMarkerProps {
  onAdapt?: (position: GeoCoordinates) => void;
  position: GeoCoordinates;
  reference?: {
    position: GeoCoordinates;
    maxDistance: number;
  };
}

export function AdjustableLocationMarker(props: AdjustableLocationMarkerProps) {
  const { reference, onAdapt } = props;

  const [position, setPosition] = useState<GeoCoordinates>(props.position);
  const [isDragging, setIsDragging] = useState(false);

  const circleGeoJSON = useMemo(() => {
    if (!reference) return null;
    const center = [reference.position.longitude, reference.position.latitude];
    const circle = turf.circle(center, reference.maxDistance / 1000, {
      steps: 64,
      units: "kilometers",
    });
    return circle;
  }, [reference]);

  const handleDragEnd = (event: MarkerDragEvent) => {
    const lngLat = event.lngLat;

    if (reference) {
      const distance = turf.distance(
        [reference.position.longitude, reference.position.latitude],
        [lngLat.lng, lngLat.lat],
        { units: "meters" },
      );

      if (distance <= reference.maxDistance) {
        setPosition({ latitude: lngLat.lat, longitude: lngLat.lng });
      } else {
        setPosition((prev) => ({ ...prev }));
      }
    } else {
      setPosition({ latitude: lngLat.lat, longitude: lngLat.lng });
    }

    setIsDragging(false);
  };

  useEffect(() => {
    if (onAdapt) {
      onAdapt(position);
    }
  }, [position, onAdapt]);

  return (
    <>
      <Marker
        longitude={position.longitude}
        latitude={position.latitude}
        draggable
        onDragStart={() => setIsDragging(true)}
        onDragEnd={handleDragEnd}
        anchor="bottom"
        className="z-[15000]"
      >
        <div
          className={`cursor-grab transition-transform duration-150 ${isDragging ? "-translate-y-2 scale-110 cursor-grabbing" : ""}`}
        >
          <MapPin size="lg">
            <Move className="h-3 w-3 stroke-[3] text-green-600" />
          </MapPin>
        </div>
      </Marker>
      {circleGeoJSON && (
        <Source id="reference-circle" type="geojson" data={circleGeoJSON}>
          <Layer
            id="circle-fill"
            type="fill"
            paint={{
              "fill-color": "#16a34a",
              "fill-opacity": 0.12,
            }}
          />
          <Layer
            id="circle-outline"
            type="line"
            paint={{
              "line-color": "#16a34a",
              "line-width": 2,
              "line-dasharray": [2, 2],
            }}
          />
        </Source>
      )}
    </>
  );
}
