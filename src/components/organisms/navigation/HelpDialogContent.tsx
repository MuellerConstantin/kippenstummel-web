import React from "react";
import { useTranslations } from "next-intl";
import {
  Fingerprint,
  Flag,
  Map as MapIcon,
  MapPinned,
  MapPinPlus,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { CvmScorePin } from "@/components/molecules/map/CvmScorePin";
import {
  SCORING_BAD_UPPER_LIMIT,
  SCORING_DELETION_UPPER_LIMIT,
  SCORING_GOOD_LOWER_LIMIT,
  SCORING_NEUTRAL_LOWER_LIMIT,
} from "@/lib/shared/constants";

/** One score per trust level, rendered with the real map pin. */
const LEVELS = [
  { key: "r5p", score: SCORING_GOOD_LOWER_LIMIT },
  { key: "r0P", score: SCORING_NEUTRAL_LOWER_LIMIT },
  { key: "rN8p", score: SCORING_BAD_UPPER_LIMIT },
  { key: "rN10p", score: SCORING_DELETION_UPPER_LIMIT },
] as const;

const inlineIcon =
  "mx-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full align-middle";

const richText = { br: () => <br /> };

interface HelpSectionProps {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}

function HelpSection({ icon: Icon, title, children }: HelpSectionProps) {
  return (
    <section className="flex gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400">
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex min-w-0 flex-col gap-1.5 pt-1">
        <h3 className="my-0 text-base leading-6 font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>
        <div className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {children}
        </div>
      </div>
    </section>
  );
}

export function HelpDialogContent() {
  const t = useTranslations("HelpDialog");

  return (
    <div className="flex flex-col gap-6">
      <HelpSection icon={MapIcon} title={t("headlines.general")}>
        {t.rich("description.general", richText)}
        <ul className="mt-3 mb-0 grid list-none gap-1.5 p-0">
          {LEVELS.map(({ key, score }) => (
            <li
              key={key}
              className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <span className="shrink-0">
                <CvmScorePin score={score} />
              </span>
              {t(`general.${key}`)}
            </li>
          ))}
        </ul>
      </HelpSection>
      <HelpSection icon={Fingerprint} title={t("headlines.identity")}>
        {t.rich("description.identity", richText)}
      </HelpSection>
      <HelpSection icon={Sparkles} title={t("headlines.karma")}>
        {t.rich("description.karma", richText)}
      </HelpSection>
      <HelpSection icon={MapPinPlus} title={t("headlines.register")}>
        {t.rich("description.register", {
          ...richText,
          interfaceIcon: () => (
            <span className={`${inlineIcon} bg-green-600`}>
              <MapPinPlus className="h-3 w-3 text-white" />
            </span>
          ),
        })}
      </HelpSection>
      <HelpSection icon={MapPinned} title={t("headlines.reposition")}>
        {t.rich("description.reposition", richText)}
      </HelpSection>
      <HelpSection icon={ThumbsUp} title={t("headlines.vote")}>
        {t.rich("description.vote", {
          ...richText,
          upIcon: () => (
            <span
              className={`${inlineIcon} border border-slate-300 dark:border-slate-600`}
            >
              <ThumbsUp className="h-3 w-3" />
            </span>
          ),
          downIcon: () => (
            <span
              className={`${inlineIcon} border border-slate-300 dark:border-slate-600`}
            >
              <ThumbsDown className="h-3 w-3" />
            </span>
          ),
        })}
      </HelpSection>
      <HelpSection icon={Flag} title={t("headlines.report")}>
        {t.rich("description.report", richText)}
      </HelpSection>
    </div>
  );
}
