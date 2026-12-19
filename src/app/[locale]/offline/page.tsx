"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { WifiOff as WifiOffIcon, RotateCw as RotateCwIcon } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/atoms/Button";
import { StatusTemplate } from "@/components/templates/StatusTemplate";

export default function Offline() {
  const t = useTranslations("OfflinePage");
  const router = useRouter();

  const routerRef = useRef(router);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    document.title = t("meta.title");
  }, [t]);

  useEffect(() => {
    if (window.navigator.onLine) {
      routerRef.current.replace("/map");
    }
  }, []);

  return (
    <StatusTemplate
      icon={WifiOffIcon}
      title={t("headline")}
      description={t("description")}
    >
      <Button
        variant="primary"
        className="flex h-11 items-center justify-center gap-2 rounded-xl px-5"
        onPress={() => router.refresh()}
      >
        <RotateCwIcon className="h-4 w-4" aria-hidden="true" />
        <span>{t("retry")}</span>
      </Button>
    </StatusTemplate>
  );
}
