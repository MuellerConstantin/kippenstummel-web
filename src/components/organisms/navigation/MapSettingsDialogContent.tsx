import React, { useCallback } from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import usabilitySlice from "@/store/slices/usability";
import { Slider } from "@/components/atoms/Slider";
import { Switch } from "@/components/atoms/Switch";

const sectionTitle =
  "my-0 text-sm font-semibold text-slate-900 dark:text-white";

const card = "rounded-xl border border-slate-200 p-4 dark:border-slate-700";

export function MapSettingsDialogContent() {
  const dispatch = useAppDispatch();
  const t = useTranslations("MapSettingsDialog");

  const autoLocation = useAppSelector((state) => state.usability.autoLocation);

  const isFiltered = useAppSelector(
    (state) => state.usability.mapFilters !== undefined,
  );
  const minScore = useAppSelector(
    (state) => state.usability.mapFilters?.score?.min,
  );
  const maxScore = useAppSelector(
    (state) => state.usability.mapFilters?.score?.max,
  );

  const reset = useCallback(() => {
    dispatch(usabilitySlice.actions.setMapFilters(undefined));
  }, [dispatch]);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <h3 className={sectionTitle}>{t("options.title")}</h3>
        <div className={`${card} flex flex-col gap-2`}>
          <Switch
            isSelected={autoLocation}
            onChange={(newAutoLocation) =>
              dispatch(usabilitySlice.actions.setAutoLocation(newAutoLocation))
            }
            className="w-full flex-row-reverse justify-between gap-4 font-medium"
          >
            {t("options.autoLocation.label")}
          </Switch>
          <p className="my-0 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t("options.autoLocation.description")}
          </p>
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <h3 className={sectionTitle}>{t("filter.title")}</h3>
          {isFiltered && (
            <button
              type="button"
              onClick={reset}
              className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-green-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t("filter.reset")}
            </button>
          )}
        </div>
        <div className={`${card} flex`}>
          <Slider
            defaultValue={[-10, 10]}
            minValue={-10}
            maxValue={10}
            value={
              minScore !== undefined && maxScore !== undefined
                ? [minScore, maxScore]
                : [-10, 10]
            }
            onChange={(values) => {
              dispatch(
                usabilitySlice.actions.setScoreMapFilters({
                  min: values[0],
                  max: values[1],
                }),
              );
            }}
            label={t("filter.score.label")}
            step={1}
            className="grow"
          />
        </div>
      </section>
    </div>
  );
}
