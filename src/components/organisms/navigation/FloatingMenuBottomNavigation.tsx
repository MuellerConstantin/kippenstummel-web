import { useCallback, useRef, useState } from "react";
import {
  MapPinPlus,
  LoaderCircle,
  SlidersVertical,
  HelpCircle,
} from "lucide-react";
import useLocate, { ignoreReportedLocationError } from "@/hooks/useLocate";
import { useAppSelector } from "@/store";
import { GeoCoordinates } from "@/lib/shared/types/geo";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

interface FloatingMenuBottomNavigationProps {
  onRegister?: (position: GeoCoordinates) => void;
}

export function FloatingMenuBottomNavigation(
  props: FloatingMenuBottomNavigationProps,
) {
  const { onRegister } = props;
  const t = useTranslations("FloatingMenuBottomNavigation");
  const locate = useLocate();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const numberOfActiveFilters = useAppSelector((state) => {
    let count = 0;
    if (state.usability.mapFilters?.score) count += 1;
    return count;
  });

  const [registeringCvm, setRegisteringCvm] = useState<boolean>(false);

  const onRegisterCvm = useCallback(() => {
    setRegisteringCvm(true);

    locate()
      .then((position) => onRegister?.(position), ignoreReportedLocationError)
      .finally(() => {
        setRegisteringCvm(false);
      });
  }, [locate, onRegister]);

  return (
    <div className="h-16 w-full cursor-default">
      <div
        ref={containerRef}
        className="shadow-float mx-auto grid h-full max-w-fit grid-cols-3 rounded-2xl bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
      >
        <button
          type="button"
          aria-label={t("help")}
          title={t("help")}
          onClick={() => router.push("/dialog/map/help")}
          className="flex cursor-pointer flex-col items-center justify-center rounded-l-2xl px-5 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-green-600 dark:hover:bg-slate-800"
        >
          <HelpCircle className="h-6 w-6" />
        </button>
        <div className="flex items-center justify-center">
          <button
            type="button"
            aria-label={t("register")}
            title={t("register")}
            onClick={onRegisterCvm}
            disabled={registeringCvm}
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-green-600 font-medium hover:bg-green-700 focus-visible:ring-4 focus-visible:ring-green-300 focus-visible:outline-none disabled:cursor-wait dark:focus-visible:ring-green-800"
          >
            {registeringCvm ? (
              <LoaderCircle className="h-5 w-5 animate-spin text-white" />
            ) : (
              <MapPinPlus className="h-5 w-5 text-white" />
            )}
          </button>
        </div>
        <button
          type="button"
          aria-label={t("settings")}
          title={t("settings")}
          onClick={() => router.push("/dialog/map/settings")}
          className="flex cursor-pointer flex-col items-center justify-center rounded-r-2xl px-5 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-green-600 dark:hover:bg-slate-800"
        >
          <div className="relative">
            {!!numberOfActiveFilters && (
              <div className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-green-600 p-1">
                <span className="text-[10px] text-white">
                  {numberOfActiveFilters >= 10 ? "9+" : numberOfActiveFilters}
                </span>
              </div>
            )}
            <SlidersVertical className="h-6 w-6" />
          </div>
        </button>
      </div>
    </div>
  );
}
