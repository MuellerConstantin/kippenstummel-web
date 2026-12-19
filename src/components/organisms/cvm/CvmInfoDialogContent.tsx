import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Check,
  Copy,
  X,
  Share2,
  MapPinned,
  Flag,
  Route,
  LocateFixed,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { Link } from "@/components/atoms/Link";
import { Spinner } from "@/components/atoms/Spinner";
import useLocate, { ignoreReportedLocationError } from "@/hooks/useLocate";
import { Heading } from "react-aria-components";
import Image from "next/image";
import { tv } from "tailwind-variants";
import {
  REPORT_THRESHOLD,
  SCORING_DELETION_UPPER_LIMIT,
  SCORING_GOOD_LOWER_LIMIT,
  SCORING_NEUTRAL_LOWER_LIMIT,
} from "@/lib/shared/constants";
import { Cvm } from "@/lib/shared/types/cvm";
import { GeoCoordinates } from "@/lib/shared/types/geo";
import { useAppSelector } from "@/store";
import { calculateDistanceInKm } from "@/lib/shared/geo";
import { useCvmAddress } from "@/hooks/cvm/useCvmAddress";

type Rating = "good" | "neutral" | "bad" | "deletion";

function toRating(score: number): Rating {
  if (score <= SCORING_DELETION_UPPER_LIMIT) return "deletion";
  if (score < SCORING_NEUTRAL_LOWER_LIMIT) return "bad";
  if (score >= SCORING_GOOD_LOWER_LIMIT) return "good";
  return "neutral";
}

const ratingLabel = tv({
  base: "text-[15px] font-semibold",
  variants: {
    rating: {
      good: "text-green-700 dark:text-green-500",
      neutral: "text-slate-600 dark:text-slate-300",
      bad: "text-red-600 dark:text-red-400",
      deletion: "text-red-800 dark:text-red-400",
    },
  },
});

const voteButton = tv({
  base: "flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 text-[15px] font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-green-600 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 dark:disabled:text-slate-600",
  variants: {
    voted: {
      up: "border-green-600 bg-green-50 !text-green-800 disabled:hover:bg-green-50 dark:border-green-600 dark:bg-green-950 dark:!text-green-300",
      down: "border-red-500 bg-red-50 !text-red-700 disabled:hover:bg-red-50 dark:border-red-500 dark:bg-red-950 dark:!text-red-300",
      none: "",
    },
  },
});

const action = tv({
  slots: {
    root: "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl py-1 text-[13px] font-medium text-slate-700 !no-underline focus-visible:outline-2 focus-visible:outline-green-600 disabled:cursor-not-allowed disabled:text-slate-400 dark:text-slate-200",
    icon: "flex h-11 w-11 items-center justify-center rounded-full transition-colors",
  },
  variants: {
    primary: {
      true: { icon: "bg-green-700 text-white group-hover:bg-green-800" },
      false: {
        icon: "bg-slate-100 text-slate-800 group-hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:group-hover:bg-slate-700",
      },
    },
  },
  defaultVariants: {
    primary: false,
  },
});

const shareRow =
  "flex h-12 w-full cursor-pointer items-center gap-3 border-b border-slate-100 text-left text-[15px] text-slate-800 !no-underline last:border-b-0 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-green-600 disabled:cursor-not-allowed disabled:text-slate-400 dark:border-slate-800 dark:text-slate-100 dark:hover:text-white";

const shareIcon =
  "flex h-5 w-5 shrink-0 items-center justify-center text-slate-500 dark:text-slate-400";

function ReportedMessage({ cvm }: { cvm: Cvm }) {
  const t = useTranslations("CvmInfoDialog");
  const reports = cvm.recentlyReported;
  const entries = Object.entries(reports);
  const filtered = entries.filter(([, count]) => count >= REPORT_THRESHOLD);

  if (filtered.length === 0) return null;

  const [worstType, count] = filtered.reduce((max, curr) =>
    curr[1] > max[1] ? curr : max,
  );

  return (
    <div className="rounded-xl bg-amber-50 px-3 py-2.5 text-sm leading-snug text-amber-900 dark:bg-amber-950 dark:text-amber-200">
      {t.rich(`reported.${worstType}`, {
        count,
        b: (chunks) => <span className="font-semibold">{chunks}</span>,
      })}
    </div>
  );
}

export interface CvmInfoDialogContentProps {
  cvm: Cvm;
  /** Renders a close button on the hero; leave out where the container has its own. */
  onClose?: () => void;
  /** Lets the hero span the container edge to edge; the container then adds no padding. */
  bleed?: boolean;
  onUpvote?: (voterPosition: GeoCoordinates) => void;
  onDownvote?: (voterPosition: GeoCoordinates) => void;
  onReposition?: (editorPosition: GeoCoordinates) => void;
  onReport?: (reporterPosition: GeoCoordinates) => void;
}

export function CvmInfoDialogContent(props: CvmInfoDialogContentProps) {
  const t = useTranslations("CvmInfoDialog");
  const locate = useLocate();
  const { onUpvote, onDownvote, onReposition, onReport } = props;

  const [voting, setVoting] = useState<"up" | "down" | false>(false);
  const [isRepositioning, setIsRepositioning] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const location = useAppSelector((state) => state.location.location);
  const { address } = useCvmAddress(props.cvm.id);

  const cvmRating = toRating(props.cvm.score);
  const shareUrl = `${window.location.protocol}//${window.location.host}/map/share/${props.cvm.id}`;
  const votingDisabled =
    voting !== false || isRepositioning || !!props.cvm.alreadyVoted;
  const voted =
    props.cvm.alreadyVoted === "upvote"
      ? "up"
      : props.cvm.alreadyVoted === "downvote"
        ? "down"
        : "none";

  const distanceToUser = useMemo(() => {
    if (!location) return null;

    const distance = calculateDistanceInKm(location, {
      latitude: props.cvm.latitude,
      longitude: props.cvm.longitude,
    });

    if (distance < 1) {
      const meters = Math.round(distance * 1000);
      return `${meters} m`;
    }

    return `${distance.toFixed(1)} km`;
  }, [location, props.cvm]);

  const onCopyLink = useCallback(() => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1000);
  }, [shareUrl]);

  const onUpvoteRequest = useCallback(() => {
    setVoting("up");

    locate()
      .then((position) => onUpvote?.(position), ignoreReportedLocationError)
      .finally(() => {
        setVoting(false);
      });
  }, [locate, onUpvote]);

  const onDownvoteRequest = useCallback(() => {
    setVoting("down");

    locate()
      .then((position) => onDownvote?.(position), ignoreReportedLocationError)
      .finally(() => {
        setVoting(false);
      });
  }, [locate, onDownvote]);

  const onRepositionRequest = useCallback(() => {
    setIsRepositioning(true);

    locate()
      .then((position) => {
        onReposition?.(position);
      }, ignoreReportedLocationError)
      .finally(() => {
        setIsRepositioning(false);
      });
  }, [locate, onReposition]);

  const onReportRequest = useCallback(() => {
    setIsReporting(true);

    locate()
      .then((position) => {
        onReport?.(position);
      }, ignoreReportedLocationError)
      .finally(() => {
        setIsReporting(false);
      });
  }, [locate, onReport]);

  const primaryAction = action({ primary: true });
  const secondaryAction = action({ primary: false });

  return (
    <div className="flex flex-col">
      <div
        className={`relative flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden bg-[#5bc15c] dark:bg-[#267528] ${props.bleed ? "" : "rounded-xl"}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(255_255_255/0.25),transparent_60%)]"
        />
        <div className="relative h-2/5 w-1/2 -rotate-15">
          <Image
            src="/images/logo.svg"
            alt=""
            fill
            className="object-contain drop-shadow-md"
          />
        </div>
        {props.onClose && (
          <button
            type="button"
            aria-label={t("close")}
            onClick={props.onClose}
            className="absolute top-2 right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/15 text-white backdrop-blur-sm hover:bg-black/25 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <div
        className={`flex flex-col ${props.bleed ? "px-5 pt-5 pb-6" : "pt-5"}`}
      >
        <div className="flex min-w-0 flex-col gap-1">
          <Heading
            slot="title"
            className="my-0 truncate text-xl leading-7 font-semibold text-slate-900 dark:text-white"
          >
            {t("title")}
          </Heading>
          <div className="flex flex-wrap items-center gap-x-3 text-sm text-slate-500 tabular-nums dark:text-slate-400">
            {/* Resolving an address can take a while, the coordinates fill in. */}
            <span>
              {address ||
                `${props.cvm.latitude.toFixed(5)}, ${props.cvm.longitude.toFixed(5)}`}
            </span>
            {distanceToUser && (
              <span className="flex items-center gap-1">
                <LocateFixed className="h-3.5 w-3.5" />
                {distanceToUser}
              </span>
            )}
          </div>
        </div>

        <section className="flex flex-col gap-4 pt-6">
          <div className="flex items-end gap-3">
            <span className="text-4xl leading-none font-semibold tracking-tight tabular-nums">
              {props.cvm.score > 0 ? `+${props.cvm.score}` : props.cvm.score}
            </span>
            <span className="flex flex-col pb-0.5">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t("score")}
              </span>
              <span className={ratingLabel({ rating: cvmRating })}>
                {t(`rating.${cvmRating}`)}
              </span>
            </span>
          </div>
          <ReportedMessage cvm={props.cvm} />
          <div className="flex flex-col gap-2">
            <div className="text-sm text-slate-600 dark:text-slate-400">
              {t("rating.prompt")}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={voted === "up"}
                className={voteButton({
                  voted: voted === "up" ? "up" : "none",
                })}
                onClick={onUpvoteRequest}
                onMouseDown={(e) => e.stopPropagation()}
                disabled={votingDisabled}
              >
                {voting === "up" ? (
                  <Spinner size={16} decorative />
                ) : (
                  <ThumbsUp className="h-4 w-4" />
                )}
                {t("upvote")}
              </button>
              <button
                type="button"
                aria-pressed={voted === "down"}
                className={voteButton({
                  voted: voted === "down" ? "down" : "none",
                })}
                onClick={onDownvoteRequest}
                onMouseDown={(e) => e.stopPropagation()}
                disabled={votingDisabled}
              >
                {voting === "down" ? (
                  <Spinner size={16} decorative />
                ) : (
                  <ThumbsDown className="h-4 w-4" />
                )}
                {t("downvote")}
              </button>
            </div>
          </div>
        </section>

        <div className="my-6 h-px bg-slate-200 dark:bg-slate-800" />

        <div className="grid grid-cols-3 gap-2">
          <Link
            href={`https://www.google.com/maps/dir/?api=1&destination=${props.cvm.latitude},${props.cvm.longitude}&travelmode=driving`}
            target="_blank"
            className={`group ${primaryAction.root()}`}
          >
            <span className={primaryAction.icon()}>
              <Route className="h-5 w-5" />
            </span>
            {t("directions")}
          </Link>
          <button
            type="button"
            className={`group ${secondaryAction.root()}`}
            onClick={onRepositionRequest}
            disabled={isRepositioning || voting !== false}
          >
            <span className={secondaryAction.icon()}>
              {isRepositioning ? (
                <Spinner size={18} decorative />
              ) : (
                <MapPinned className="h-5 w-5" />
              )}
            </span>
            {t("reposition")}
          </button>
          <button
            type="button"
            className={`group ${secondaryAction.root()}`}
            onClick={onReportRequest}
            disabled={isReporting || isRepositioning || voting !== false}
          >
            <span className={secondaryAction.icon()}>
              {isReporting ? (
                <Spinner size={18} decorative />
              ) : (
                <Flag className="h-5 w-5" />
              )}
            </span>
            {t("report")}
          </button>
        </div>

        <div className="my-6 h-px bg-slate-200 dark:bg-slate-800" />

        <section className="flex flex-col">
          <h3 className="my-0 pb-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t("share")}
          </h3>
          <button
            type="button"
            className={shareRow}
            onClick={onCopyLink}
            disabled={voting !== false}
          >
            <span className={shareIcon}>
              {copied ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </span>
            {t("copyLink")}
          </button>
          <Link
            href={`https://www.google.com/maps/search/?api=1&query=${props.cvm.latitude},${props.cvm.longitude}`}
            target="_blank"
            className={shareRow}
          >
            <span className={shareIcon}>
              <Image
                src="/icons/google-maps.svg"
                alt=""
                width={16}
                height={16}
              />
            </span>
            {t("openInGoogleMaps")}
          </Link>
          <Link
            href={`whatsapp://send?text=${encodeURI(shareUrl)}`}
            target="_blank"
            className={shareRow}
          >
            <span className={shareIcon}>
              <Image src="/icons/whatsapp.svg" alt="" width={16} height={16} />
            </span>
            WhatsApp
          </Link>
          {window.navigator.share && (
            <Link
              onPress={() => navigator.share({ url: shareUrl })}
              className={shareRow}
            >
              <span className={shareIcon}>
                <Share2 className="h-4 w-4" />
              </span>
              {t("shareVia")}
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
