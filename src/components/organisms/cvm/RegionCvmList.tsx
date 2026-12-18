"use client";

import { Link } from "@/components/atoms/Link";
import { Pagination } from "@/components/molecules/Pagination";
import { CvmScorePin } from "@/components/molecules/map/CvmScorePin";
import { useCvmAddress } from "@/hooks/cvm/useCvmAddress";
import useApi from "@/hooks/useApi";
import { useRouter } from "@/i18n/navigation";
import { Region } from "@/lib/shared/regions";
import { Cvm } from "@/lib/shared/types/cvm";
import { Page } from "@/lib/shared/types/pagination";
import { ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import useSWR from "swr";

const listClass =
  "w-full divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900";

function CvmAddress({ cvm }: { cvm: Cvm }) {
  const { address, isLoading, error } = useCvmAddress(cvm.id);

  if (isLoading) {
    return (
      <span className="block h-3 w-48 max-w-full animate-pulse rounded-md bg-slate-200 dark:bg-slate-700" />
    );
  }

  return (
    <span className="block truncate">
      {error ? `${cvm.latitude} / ${cvm.longitude} (lat/lng)` : address}
    </span>
  );
}

function PlaceholderRow({ isError }: { isError: boolean }) {
  const bar = isError
    ? "bg-red-300 dark:bg-red-800"
    : "animate-pulse bg-slate-200 dark:bg-slate-700";

  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <span className={`h-9 w-7 shrink-0 rounded-full ${bar}`} />
      <span className="flex flex-col gap-2">
        <span className={`block h-3 w-40 rounded-md ${bar}`} />
        <span className={`block h-3 w-56 max-w-full rounded-md ${bar}`} />
      </span>
    </li>
  );
}

export interface RegionCvmListProps {
  region: Region;
}

export function RegionCvmList({ region }: RegionCvmListProps) {
  const t = useTranslations("RegionCvmList");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const api = useApi();
  const router = useRouter();

  const page = Number(searchParams.get("page")) || 1;
  const perPage = Number(searchParams.get("perPage")) || 10;

  const updateQuery = (updates: Record<string, string | number>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      params.set(key, String(value));
    });

    router.push(`?${params.toString()}`);
  };

  const url = useMemo(() => {
    const apiPage = Math.max(page - 1, 0);

    const params = new URLSearchParams({
      perPage: String(perPage),
      page: String(apiPage),
      filter: `bbox=="${region.bbox.bottomLeft},${region.bbox.topRight}"`,
      locale,
    });

    return `/cvms?${params.toString()}`;
  }, [page, perPage, locale, region]);

  const { data, isLoading, error } = useSWR<Page<Cvm>, unknown, string | null>(
    url,
    (url) => api.get(url).then((res) => res.data),
  );

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <p className="sr-only">{t("description", { region: region.name })}</p>
      {isLoading || error ? (
        <ul className={listClass}>
          {Array.from({ length: 10 }, (_, key) => (
            <PlaceholderRow key={key} isError={!!error} />
          ))}
        </ul>
      ) : data && data.content.length > 0 ? (
        <>
          <ul className={listClass}>
            {data.content.map((cvm) => (
              <li key={cvm.id}>
                <Link
                  href={`/map/share/${cvm.id}`}
                  className="flex items-center gap-4 px-5 py-4 !no-underline transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <span className="shrink-0">
                    <CvmScorePin score={cvm.score} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate font-semibold text-slate-900 dark:text-white">
                      {t("cvm")}
                    </span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      <CvmAddress cvm={cvm} />
                    </span>
                  </span>
                  <span className="hidden shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 tabular-nums sm:block dark:bg-slate-800 dark:text-slate-300">
                    {t("score", { score: cvm.score })}
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-green-700 dark:text-green-400">
                    <span className="hidden sm:inline">{t("show")}</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination
            totalPages={data.info.totalPages}
            currentPage={page}
            onPageChange={(page) => updateQuery({ page })}
          />
        </>
      ) : (
        <div className="flex min-h-[16rem] w-full items-center justify-center rounded-2xl border border-dashed border-slate-300 p-6 dark:border-slate-700">
          <p className="my-0 max-w-md text-center text-sm text-slate-500 dark:text-slate-400">
            {t("empty", { region: region.name })}
          </p>
        </div>
      )}
    </div>
  );
}
