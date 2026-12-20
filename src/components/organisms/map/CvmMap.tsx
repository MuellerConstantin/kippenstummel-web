"use client";

import { GeoCoordinates } from "@/lib/shared/types/geo";
import { CvmMapViewProvider } from "@/contexts/CvmMapViewProvider";
import { CvmMapView } from "./view/CvmMapView";
import { Button } from "@/components/atoms/Button";
import { Link } from "@/components/atoms/Link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useAppDispatch, useAppSelector } from "@/store";
import privacySlice from "@/store/slices/privacy";
import termsSlice from "@/store/slices/terms";
import usabilitySlice from "@/store/slices/usability";
import { CvmMapFollowProvider } from "@/contexts/CvmMapFollowProvider";

export interface CvmMapProps {
  onRegister?: (position: GeoCoordinates) => void;
  onReposition?: (
    id: string,
    position: GeoCoordinates,
    editorPosition: GeoCoordinates,
  ) => void;
  onReport?: (
    id: string,
    position: GeoCoordinates,
    type: "missing" | "spam" | "inactive" | "inaccessible",
  ) => void;
  onUpvote?: (id: string, position: GeoCoordinates) => void;
  onDownvote?: (id: string, position: GeoCoordinates) => void;
  sharedCvmId: string | null;
  initialCenter?: GeoCoordinates;
  enableOptIn?: boolean;
}

export function CvmMap(props: CvmMapProps) {
  const t = useTranslations("CvmOptInMap");
  const dispatch = useAppDispatch();

  const mapConsent = useAppSelector((state) => state.privacy.consents.map);
  const termsAccepted = useAppSelector((state) => state.terms.accepted);

  // The opt-in asks for both at once: the consent to load the map from a
  // third party and the accepted terms of service.
  const allowOptIn = () => {
    dispatch(
      privacySlice.actions.setConsent({ category: "map", granted: true }),
    );
    dispatch(termsSlice.actions.setAccepted(true));
    dispatch(usabilitySlice.actions.setRecurringUser(true));
  };

  if (props.enableOptIn && (!mapConsent || !termsAccepted)) {
    return (
      <div className="relative flex h-full grow overflow-auto py-12">
        <Image
          src="/images/preview.png"
          alt=""
          fill
          sizes="100vw"
          className="preview z-0 object-cover"
        />
        <div className="absolute inset-0 z-10 bg-white/40 backdrop-blur-sm dark:bg-black/40" />
        <div className="relative z-20 flex grow flex-col items-center justify-center gap-12 lg:flex-row">
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl bg-white/80 p-8 shadow-xl backdrop-blur-md dark:bg-black/60">
            <div className="max-w-sm text-center text-xl font-semibold text-slate-700 dark:text-slate-200">
              {t("title")}
            </div>
            <div className="max-w-sm text-center text-sm text-slate-700 dark:text-slate-200">
              {t.rich("description", {
                br: () => <br />,
                tos: (chunks) => <Link href="/terms-of-service">{chunks}</Link>,
                pp: (chunks) => <Link href="/privacy-policy">{chunks}</Link>,
              })}
            </div>
            <Button onPress={allowOptIn}>{t("accept")}</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-0 grow flex-col overflow-auto">
      <CvmMapViewProvider>
        <CvmMapFollowProvider>
          <CvmMapView {...props} />
        </CvmMapFollowProvider>
      </CvmMapViewProvider>
    </div>
  );
}
