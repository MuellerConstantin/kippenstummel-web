"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { WifiOff as WifiOffIcon, RotateCw as RotateCwIcon } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/atoms/Button";

export default function Offline() {
  const t = useTranslations("OfflinePage");
  const router = useRouter();

  const routerRef = useRef(router);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    document.title = t("meta.title");
    document
      .querySelector("meta[name='description']")
      ?.setAttribute("content", t("meta.description"));
  }, [t]);

  useEffect(() => {
    if (window.navigator.onLine) {
      routerRef.current.replace("/map");
    }
  }, []);

  return (
    <div className="flex grow flex-col items-center justify-center bg-slate-50 px-6 py-16 dark:bg-slate-800">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          <WifiOffIcon className="h-6 w-6" />
        </div>
        <h1 className="my-0 text-2xl font-semibold text-slate-900 dark:text-white">
          {t("headline")}
        </h1>
        <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {t("description")}
        </p>
        <Button
          variant="primary"
          className="mt-2 flex h-11 items-center justify-center gap-2 rounded-xl px-5"
          onPress={() => router.refresh()}
        >
          <RotateCwIcon className="h-4 w-4" />
          <span>{t("retry")}</span>
        </Button>
      </div>
    </div>
  );
}
