"use client";

import { IdentIcon } from "@/components/atoms/IdentIcon";
import { TrustedBadge } from "@/components/atoms/TrustedBadge";
import { Pagination } from "@/components/molecules/Pagination";
import {
  LeaderboardPlaceholder,
  LeaderboardRow,
  LeaderboardState,
  PODIUM_TINTS,
  leaderboardListClass,
} from "@/components/molecules/LeaderboardRow";
import useApi from "@/hooks/useApi";
import { useRouter } from "@/i18n/navigation";
import { ApiError } from "@/lib/shared/types/error";
import { IdentProfile } from "@/lib/shared/types/ident";
import { Page } from "@/lib/shared/types/pagination";
import { AxiosError } from "axios";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import useSWR from "swr";

interface PodiumCardProps {
  place: 1 | 2 | 3;
  member: IdentProfile | null;
  state: LeaderboardState;
}

const podiumRings = [
  "ring-amber-300 dark:ring-amber-500/60",
  "ring-slate-300 dark:ring-slate-500/60",
  "ring-orange-300 dark:ring-orange-500/60",
];

function PodiumCard({ place, member, state }: PodiumCardProps) {
  const isReady = state === "ready";

  return (
    <div
      className={`flex w-full flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-2 pb-4 text-center sm:px-6 sm:pb-6 dark:border-slate-700 dark:bg-slate-900 ${
        place === 1 ? "pt-6 sm:pt-8 sm:pb-10" : "pt-4 sm:pt-6"
      }`}
    >
      <div className="relative">
        <div
          className={`flex items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-4 dark:bg-slate-800 ${
            podiumRings[place - 1]
          } ${place === 1 ? "h-16 w-16 sm:h-20 sm:w-20" : "h-12 w-12 sm:h-16 sm:w-16"}`}
        >
          {isReady ? (
            member && <IdentIcon value={member.identity} />
          ) : (
            <LeaderboardPlaceholder state={state} className="h-full w-full" />
          )}
        </div>
        <span
          className={`absolute -bottom-2 left-1/2 flex h-7 min-w-7 -translate-x-1/2 items-center justify-center rounded-full px-1 text-sm font-semibold ring-2 ring-white dark:ring-slate-900 ${
            PODIUM_TINTS[place - 1]
          }`}
        >
          {place}
        </span>
      </div>
      <div className="mt-2 flex max-w-full items-center gap-1 text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
        {isReady ? (
          <>
            <span className="truncate">
              {member ? member.displayName || "Anonymous" : "-"}
            </span>
            {member?.trusted && <TrustedBadge size={16} />}
          </>
        ) : (
          <LeaderboardPlaceholder state={state} className="h-4 w-24" />
        )}
      </div>
      <div className="text-xs text-slate-500 tabular-nums sm:text-sm dark:text-slate-400">
        {isReady ? (
          `${member?.karma ?? "-"} Karma`
        ) : (
          <LeaderboardPlaceholder state={state} className="h-3 w-14" />
        )}
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const api = useApi();
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("LeaderboardPage");
  const searchParams = useSearchParams();

  const page = Number(searchParams.get("page")) || 1;
  const perPage = Number(searchParams.get("perPage")) || 25;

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
      locale,
    });

    return `/ident/leaderboard?${params.toString()}`;
  }, [page, perPage, locale]);

  const { data, error, isLoading } = useSWR<
    Page<IdentProfile>,
    AxiosError<ApiError>,
    string
  >(url, (url) => api.get(url).then((res) => res.data), {
    refreshInterval: 300000, // 5 minutes
  });

  const members = useMemo(() => {
    if (!data) return [];
    return data.content;
  }, [data]);

  const remainingPlaces = useMemo(() => {
    return page === 1 ? members.slice(3) : members;
  }, [members, page]);

  /**
   * The first three entries of the first page are shown on the podium, so the
   * list below it starts at rank four there and at the page offset elsewhere.
   */
  const rankOf = useCallback(
    (index: number) => (page - 1) * perPage + index + (page === 1 ? 4 : 1),
    [page, perPage],
  );

  const state: LeaderboardState = isLoading
    ? "loading"
    : error
      ? "error"
      : "ready";

  return (
    <div className="mx-auto flex w-full max-w-[60rem] flex-col gap-10 px-6 py-12 sm:py-16">
      <div className="flex max-w-2xl flex-col gap-3">
        <h1 className="my-0 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {t("headline")}
        </h1>
        <p className="my-0 leading-relaxed text-slate-600 dark:text-slate-300">
          {t("description")}
        </p>
      </div>
      {page === 1 && (
        <div className="grid w-full grid-cols-3 items-end gap-2 sm:gap-4">
          {([2, 1, 3] as const).map((place) => (
            <div key={place} className="min-w-0">
              <PodiumCard
                place={place}
                member={members[place - 1] ?? null}
                state={state}
              />
            </div>
          ))}
        </div>
      )}
      <div className="flex w-full flex-col items-center gap-6">
        <ul className={leaderboardListClass}>
          {state === "ready"
            ? remainingPlaces.map((member, index) => (
                <LeaderboardRow
                  key={member.identity}
                  place={rankOf(index)}
                  state={state}
                  member={member}
                />
              ))
            : Array.from({ length: 10 }, (_, index) => (
                <LeaderboardRow
                  key={index}
                  place={rankOf(index)}
                  state={state}
                />
              ))}
        </ul>
        {state === "ready" && data && (
          <Pagination
            totalPages={data.info.totalPages}
            currentPage={page}
            onPageChange={(newPage) => updateQuery({ page: newPage })}
          />
        )}
      </div>
    </div>
  );
}
