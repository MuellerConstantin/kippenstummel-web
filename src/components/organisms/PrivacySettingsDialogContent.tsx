"use client";

import { Button } from "@/components/atoms/Button";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "../atoms/Link";
import { useCallback, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import privacySlice from "@/store/slices/privacy";
import { Switch } from "@/components/atoms/Switch";
import { DialogHeader } from "@/components/molecules/DialogHeader";

const card =
  "flex flex-col gap-2 rounded-xl border border-slate-200 p-4 dark:border-slate-700";

const action = "h-11 rounded-xl";

const categoryDescription =
  "my-0 text-xs leading-relaxed text-slate-500 dark:text-slate-400";

interface CategoryProps {
  title: string;
  description: string;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
}

function Category(props: CategoryProps) {
  return (
    <div className={card}>
      <Switch
        isSelected={props.isSelected}
        onChange={props.onChange}
        className="w-full flex-row-reverse justify-between gap-4 font-medium"
      >
        {props.title}
      </Switch>
      <p className={categoryDescription}>{props.description}</p>
    </div>
  );
}

interface PrivacySettingsDialogContentProps {
  variant?: "simple" | "details";
  /** Invoked once the user made a choice, or dismissed the settings. */
  onClose: () => void;
  /** Shows a close button; leave out while the choice is still required. */
  onDismiss?: () => void;
}

export function PrivacySettingsDialogContent({
  variant = "simple",
  onClose,
  onDismiss,
}: PrivacySettingsDialogContentProps) {
  const t = useTranslations("PrivacySettingsDialog");
  const dispatch = useAppDispatch();

  const allowAnalyticsCookies = useAppSelector(
    (state) => state.privacy.allowAnalyticsCookies,
  );
  const allowPersonalizationCookies = useAppSelector(
    (state) => state.privacy.allowPersonalizationCookies,
  );
  const [mode, setMode] = useState<"details" | "simple">(variant);

  const [enablePersonalization, setEnablePersonalization] = useState(
    allowPersonalizationCookies,
  );
  const [enableAnalytics, setEnableAnalytics] = useState(allowAnalyticsCookies);

  const acceptAll = useCallback(() => {
    dispatch(privacySlice.actions.acceptAll());
    onClose();
  }, [dispatch, onClose]);

  const declineAll = useCallback(() => {
    dispatch(privacySlice.actions.declineAll());
    onClose();
  }, [dispatch, onClose]);

  const saveCustom = useCallback(() => {
    dispatch(
      privacySlice.actions.saveCustom({
        allowAnalyticsCookies: enableAnalytics,
        allowPersonalizationCookies: enablePersonalization,
      }),
    );
    onClose();
  }, [dispatch, enablePersonalization, enableAnalytics, onClose]);

  return (
    <div className="flex flex-col gap-5">
      <DialogHeader
        title={
          <span className="flex items-center gap-3">
            <Image
              src="/images/logo.svg"
              width={32}
              height={32}
              alt=""
              className="h-7 w-7 shrink-0"
            />
            {t("title")}
          </span>
        }
        onClose={onDismiss}
      />
      <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {t.rich("description", {
          privacyHyperlink: (chunks) => (
            <Link href="/privacy-policy">{chunks}</Link>
          ),
        })}
      </p>
      {mode === "simple" ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Button
            onPress={acceptAll}
            className={`${action} col-span-2 sm:order-last sm:col-span-1`}
          >
            {t("accept")}
          </Button>
          <Button onPress={declineAll} variant="secondary" className={action}>
            {t("decline")}
          </Button>
          <Button
            onPress={() => setMode("details")}
            variant="secondary"
            className={action}
          >
            {t("adapt")}
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            {/* Cannot be switched off, so a disabled switch would only read as "off". */}
            <div className={card}>
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-gray-800 dark:text-slate-200">
                  {t("details.required.title")}
                </span>
                <span className="shrink-0 text-xs font-medium text-green-700 dark:text-green-400">
                  {t("alwaysOn")}
                </span>
              </div>
              <p className={categoryDescription}>
                {t("details.required.description")}
              </p>
            </div>
            <Category
              title={t("details.personalization.title")}
              description={t("details.personalization.description")}
              isSelected={enablePersonalization}
              onChange={setEnablePersonalization}
            />
            <Category
              title={t("details.analytics.title")}
              description={t("details.analytics.description")}
              isSelected={enableAnalytics}
              onChange={setEnableAnalytics}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button onPress={saveCustom} variant="secondary" className={action}>
              {t("save")}
            </Button>
            <Button onPress={acceptAll} className={action}>
              {t("accept")}
            </Button>
          </div>
        </>
      )}
      <div className="flex gap-3 text-xs">
        <Link href="/privacy-policy" variant="secondary">
          {t("privacyPolicy")}
        </Link>
        <Link href="/imprint" variant="secondary">
          {t("imprint")}
        </Link>
      </div>
    </div>
  );
}
