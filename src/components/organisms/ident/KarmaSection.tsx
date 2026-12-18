import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/components/atoms/Link";
import useApi from "@/hooks/useApi";
import { Page } from "@/lib/shared/types/pagination";
import { IdentInfo, KarmaEvent } from "@/lib/shared/types/ident";
import { AxiosError } from "axios";
import { ApiError } from "@/lib/shared/types/error";
import useSWR from "swr";
import { Pagination } from "@/components/molecules/Pagination";

export function KarmaSection() {
  const api = useApi();
  const t = useTranslations("IdentityDialog.karma");

  const [page, setPage] = useState(1);
  const [perPage] = useState(10);

  const {
    data: meData,
    error: meError,
    isLoading: meIsLoading,
  } = useSWR<IdentInfo, AxiosError<ApiError>, string>("/ident/me", (url) =>
    api.get(url).then((res) => res.data),
  );

  const { data, error, isLoading } = useSWR<
    Page<KarmaEvent>,
    AxiosError<ApiError>,
    string
  >(`/karma/me?page=${page - 1}&perPage=${perPage}`, (url) =>
    api.get(url).then((res) => res.data),
  );

  return (
    <div className="flex w-full flex-col gap-4">
      <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {t("description")}
      </p>
      <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800">
        <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {t("myKarma")}
        </div>
        {meIsLoading ? (
          <div className="h-7 w-12 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
        ) : meError ? (
          <div className="h-7 w-12 rounded-lg bg-red-200 dark:bg-red-900" />
        ) : (
          meData && (
            <div className="text-2xl leading-7 font-semibold text-green-700 tabular-nums dark:text-green-500">
              {meData.karma >= 0 ? `+${meData.karma}` : meData.karma}
            </div>
          )
        )}
      </div>
      {isLoading ? (
        <ul className="my-0 list-none divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 p-0 dark:divide-slate-800 dark:border-slate-700">
          {Array.from(Array(5).keys()).map((key) => (
            <li
              key={key}
              className="flex items-center justify-between px-3 py-2"
            >
              <div className="h-5 w-10 animate-pulse rounded-lg bg-slate-300 dark:bg-slate-700" />
              <div className="flex flex-col items-end gap-1">
                <div className="h-4 w-32 animate-pulse rounded-lg bg-slate-300 dark:bg-slate-700" />
                <div className="h-2 w-16 animate-pulse rounded-lg bg-slate-300 dark:bg-slate-700" />
              </div>
            </li>
          ))}
        </ul>
      ) : error ? (
        <ul className="my-0 list-none divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 p-0 dark:divide-slate-800 dark:border-slate-700">
          {Array.from(Array(5).keys()).map((key) => (
            <li
              key={key}
              className="flex items-center justify-between px-3 py-2"
            >
              <div className="h-5 w-10 rounded-lg bg-red-300 dark:bg-red-800" />
              <div className="flex flex-col items-end gap-1">
                <div className="h-4 w-32 rounded-lg bg-red-300 dark:bg-red-800" />
                <div className="h-2 w-16 rounded-lg bg-red-300 dark:bg-red-800" />
              </div>
            </li>
          ))}
        </ul>
      ) : data && data.content.length > 0 ? (
        <div className="flex flex-col gap-4">
          <ul className="my-0 list-none divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 p-0 dark:divide-slate-800 dark:border-slate-700">
            {data.content.map((event, index) => (
              <li
                key={index}
                className="flex items-center justify-between gap-4 px-3 py-2"
              >
                <div
                  className={`shrink-0 font-semibold ${
                    event.delta > 0
                      ? "text-green-600"
                      : event.delta < 0
                        ? "text-red-600"
                        : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {event.delta > 0
                    ? `+${event.delta}`
                    : event.delta < 0
                      ? `${event.delta}`
                      : `±${event.delta}`}
                </div>
                <div className="flex grow flex-col text-right">
                  <span className="text-left text-xs font-medium">
                    {t.rich(`messages.${event.type}`, {
                      link: (chunks) => (
                        <Link href={`/map/share/${event.cvmId}`}>{chunks}</Link>
                      ),
                    })}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(event.occurredAt).toLocaleString()}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            totalPages={data!.info.totalPages}
            currentPage={page}
            onPageChange={setPage}
            size="sm"
          />
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          {t("noEvents")}
        </div>
      )}
    </div>
  );
}
