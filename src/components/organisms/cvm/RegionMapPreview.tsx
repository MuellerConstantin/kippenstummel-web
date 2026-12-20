"use client";

import { Link } from "@/components/atoms/Link";
import { ClusterMarker } from "@/components/molecules/map/ClusterMarker";
import { LocationMarker } from "@/components/molecules/map/LocationMarker";
import { useCvmMapViewportData } from "@/hooks/cvm/useCvmMapViewportData";
import { useCvmMapViewport } from "@/hooks/cvm/useMapCvmViewport";
import { Region } from "@/lib/shared/regions";
import { useAppSelector, useRehydrated } from "@/store";
import { MapIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import Map, { AttributionControl } from "react-map-gl/maplibre";

import "maplibre-gl/dist/maplibre-gl.css";

// Isolated so the map's marker z-indices stay inside and below the navbar.
const frame =
  "relative isolate aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700";

export interface RegionMapPreviewProps {
  region: Region;
  href: string;
}

/**
 * A still map of the region with its machines. The tiles come from a third
 * party, so it only loads once the user has agreed to the map.
 */
export function RegionMapPreview({ region, href }: RegionMapPreviewProps) {
  const t = useTranslations("CvmRegionPage");

  const rehydrated = useRehydrated();
  const mapConsent = useAppSelector((state) => state.privacy.consents.map);
  const termsAccepted = useAppSelector((state) => state.terms.accepted);

  // The consent is only known once the persisted state is back.
  if (!rehydrated) {
    return <div className={`${frame} bg-slate-50 dark:bg-slate-900`} />;
  }

  if (!mapConsent || !termsAccepted) {
    return (
      <div
        className={`${frame} flex flex-col items-center justify-center gap-3 bg-slate-50 p-6 text-center dark:bg-slate-900`}
      >
        <MapIcon
          className="h-8 w-8 text-slate-300 dark:text-slate-600"
          aria-hidden="true"
        />
        <p className="my-0 max-w-xs text-sm text-slate-500 dark:text-slate-400">
          {t("previewConsent")}
        </p>
      </div>
    );
  }

  return <RegionMap region={region} href={href} />;
}

function RegionMap({ region, href }: RegionMapPreviewProps) {
  const t = useTranslations("CvmRegionPage");
  const { zoom, bottomLeft, topRight, mapRef } = useCvmMapViewport();

  const { markers, clusters } = useCvmMapViewportData({
    zoom: zoom!,
    bottomLeft: bottomLeft!,
    topRight: topRight!,
  });

  const [west, south] = region.bbox.bottomLeft;
  const [east, north] = region.bbox.topRight;

  return (
    <div
      className={`${frame} bg-slate-100 dark:bg-slate-900 [&_.maplibregl-ctrl-bottom-right]:z-[20001]`}
    >
      <Map
        ref={mapRef}
        initialViewState={{
          bounds: [
            [west, south],
            [east, north],
          ],
          fitBoundsOptions: { padding: 24 },
        }}
        mapStyle="/tiles/default.json"
        style={{ width: "100%", height: "100%" }}
        interactive={false}
        attributionControl={false}
      >
        <AttributionControl position="bottom-right" compact />
        {clusters?.map((cluster) => (
          <ClusterMarker
            key={`${cluster.latitude},${cluster.longitude}`}
            count={cluster.count}
            position={cluster}
          />
        ))}
        {markers?.map((cvm) => (
          <LocationMarker key={cvm.id} cvm={cvm} onSelect={() => {}} />
        ))}
      </Map>
      {/* Covers the markers too: the preview is a way into the map, not one. */}
      <Link
        href={href}
        aria-label={t("openMap")}
        className="absolute inset-0 z-[20000] rounded-2xl"
      />
    </div>
  );
}
