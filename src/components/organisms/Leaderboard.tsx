"use client";

import useApi from "@/hooks/useApi";
import useSWR from "swr";
import { Page } from "@/lib/shared/types/pagination";
import { IdentProfile } from "@/lib/shared/types/ident";
import { AxiosError } from "axios";
import { ApiError } from "@/lib/shared/types/error";
import { IdentIcon } from "@/components/atoms/IdentIcon";

const PLACES = 5;

const podiumStyles = [
  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  "bg-slate-200 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300",
  "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",
];

type RowState = "loading" | "error" | "ready";

interface RowProps {
  place: number;
  state: RowState;
  member?: IdentProfile;
}

function Placeholder({
  state,
  className,
}: {
  state: RowState;
  className: string;
}) {
  return (
    <span
      className={`block h-3 rounded-md ${className} ${
        state === "error"
          ? "bg-red-300 dark:bg-red-800"
          : "animate-pulse bg-slate-200 dark:bg-slate-700"
      }`}
    />
  );
}

function Row({ place, state, member }: RowProps) {
  const podium = podiumStyles[place - 1];
  const isReady = state === "ready";

  return (
    <li className="flex items-center gap-4 px-5 py-3.5">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
          podium ?? "text-slate-400 dark:text-slate-500"
        }`}
      >
        {place}
      </span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        {member && <IdentIcon value={member.identity} />}
      </span>
      <span className="min-w-0 flex-1 truncate font-medium text-slate-800 dark:text-slate-100">
        {isReady ? (
          member ? (
            member.displayName || "Anonymous"
          ) : (
            "-"
          )
        ) : (
          <Placeholder state={state} className="w-28" />
        )}
      </span>
      <span
        className={`tabular-nums ${
          podium
            ? "font-semibold text-slate-900 dark:text-white"
            : "text-slate-500 dark:text-slate-400"
        }`}
      >
        {isReady ? (
          (member?.karma ?? "-")
        ) : (
          <Placeholder state={state} className="w-8" />
        )}
      </span>
    </li>
  );
}

export function Leaderboard() {
  const api = useApi();

  const { data, error, isLoading } = useSWR<
    Page<IdentProfile>,
    AxiosError<ApiError>,
    string
  >(
    `/ident/leaderboard?page=0&perPage=${PLACES}`,
    (url) => api.get(url).then((res) => res.data),
    {
      refreshInterval: 300000, // 5 minutes
    },
  );

  const state: RowState = isLoading ? "loading" : error ? "error" : "ready";
  const members = data?.content ?? [];
  const places = state === "ready" ? Math.max(members.length, 3) : PLACES;

  return (
    <ul className="w-full divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">
      {Array.from({ length: places }, (_, index) => (
        <Row
          key={index}
          place={index + 1}
          state={state}
          member={members[index]}
        />
      ))}
    </ul>
  );
}
