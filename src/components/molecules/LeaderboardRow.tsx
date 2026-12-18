import { IdentProfile } from "@/lib/shared/types/ident";
import { IdentIcon } from "@/components/atoms/IdentIcon";
import { TrustedBadge } from "@/components/atoms/TrustedBadge";

export type LeaderboardState = "loading" | "error" | "ready";

/** Tints for the first three places, shared by the list and the podium. */
export const PODIUM_TINTS = [
  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  "bg-slate-200 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300",
  "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",
] as const;

export const leaderboardListClass =
  "w-full divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900";

interface LeaderboardPlaceholderProps {
  state: LeaderboardState;
  className: string;
}

export function LeaderboardPlaceholder({
  state,
  className,
}: LeaderboardPlaceholderProps) {
  return (
    <span
      className={`block rounded-md ${className} ${
        state === "error"
          ? "bg-red-300 dark:bg-red-800"
          : "animate-pulse bg-slate-200 dark:bg-slate-700"
      }`}
    />
  );
}

interface LeaderboardRowProps {
  place: number;
  state: LeaderboardState;
  member?: IdentProfile;
}

export function LeaderboardRow({ place, state, member }: LeaderboardRowProps) {
  const podium = PODIUM_TINTS[place - 1];
  const isReady = state === "ready";

  return (
    <li className="flex items-center gap-4 px-5 py-3.5">
      <span
        className={`flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-1 text-sm font-semibold tabular-nums ${
          podium ?? "text-slate-400 dark:text-slate-500"
        }`}
      >
        {place}
      </span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        {member && <IdentIcon value={member.identity} />}
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-1 font-medium text-slate-800 dark:text-slate-100">
        {isReady ? (
          <>
            <span className="truncate">
              {member ? member.displayName || "Anonymous" : "-"}
            </span>
            {member?.trusted && <TrustedBadge size={16} />}
          </>
        ) : (
          <LeaderboardPlaceholder state={state} className="h-3 w-28" />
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
          <LeaderboardPlaceholder state={state} className="h-3 w-8" />
        )}
      </span>
    </li>
  );
}
