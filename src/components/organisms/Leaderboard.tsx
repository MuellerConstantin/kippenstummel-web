"use client";

import useApi from "@/hooks/useApi";
import useSWR from "swr";
import { Page } from "@/lib/shared/types/pagination";
import { IdentProfile } from "@/lib/shared/types/ident";
import { AxiosError } from "axios";
import { ApiError } from "@/lib/shared/types/error";
import {
  LeaderboardRow,
  LeaderboardState,
  leaderboardListClass,
} from "@/components/molecules/LeaderboardRow";

const PLACES = 5;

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

  const state: LeaderboardState = isLoading
    ? "loading"
    : error
      ? "error"
      : "ready";
  const members = data?.content ?? [];
  const places = state === "ready" ? Math.max(members.length, 3) : PLACES;

  return (
    <ul className={leaderboardListClass}>
      {Array.from({ length: places }, (_, index) => (
        <LeaderboardRow
          key={index}
          place={index + 1}
          state={state}
          member={members[index]}
        />
      ))}
    </ul>
  );
}
