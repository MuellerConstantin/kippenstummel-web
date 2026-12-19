"use client";

import { StackTemplate } from "@/components/templates/StackTemplate";
import { StatusTemplate } from "@/components/templates/StatusTemplate";
import { Bug as BugIcon } from "lucide-react";
import { Link } from "@/components/atoms/Link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/atoms/Button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("ErrorPage");

  return (
    <StackTemplate>
      <StatusTemplate
        icon={BugIcon}
        title={t("headline")}
        description={t("description")}
      >
        {process.env.NODE_ENV !== "production" && (
          <pre className="my-0 w-full overflow-auto rounded-xl border border-red-200 bg-red-50/60 px-3 py-2.5 text-left text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error.message}
          </pre>
        )}
        <div className="flex gap-2">
          <Link
            href="/"
            className="flex h-11 items-center justify-center rounded-xl bg-gray-100 px-5 text-sm !text-gray-800 transition-colors hover:bg-gray-200 hover:no-underline dark:bg-slate-600 dark:!text-slate-100 dark:hover:bg-slate-500"
          >
            {t("backToHomepage")}
          </Link>
          <Button variant="primary" onPress={reset} className="h-11 rounded-xl">
            {t("retry")}
          </Button>
        </div>
      </StatusTemplate>
    </StackTemplate>
  );
}
