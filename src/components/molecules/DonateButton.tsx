"use client";

import { HandCoins } from "lucide-react";
import { useTranslations } from "next-intl";

export function DonateButton() {
  const t = useTranslations("DonateButton");

  return (
    <button
      onClick={() =>
        window.open(
          "https://ko-fi.com/muellerconstantin/tip",
          "_blank",
          "noopener,noreferrer",
        )
      }
      className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-green-700 transition-colors hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none dark:bg-slate-900 dark:text-green-400 dark:hover:bg-slate-800"
    >
      <HandCoins className="h-5 w-5" aria-hidden="true" />
      {t("title")}
    </button>
  );
}
