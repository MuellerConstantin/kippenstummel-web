import React from "react";
import { useTranslations } from "next-intl";
import {
  ChevronDown,
  ChevronUp,
  Equal,
  Fingerprint,
  Flag,
  Map as MapIcon,
  MapPinned,
  MapPinPlus,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";

/** The badges shown on map markers, so the legend matches the map. */
const BADGES = [
  { key: "r5p", icon: ChevronUp, color: "bg-green-600" },
  { key: "r0P", icon: Equal, color: "bg-slate-500" },
  { key: "rN8p", icon: ChevronDown, color: "bg-red-500" },
  { key: "rN10p", icon: X, color: "bg-red-800" },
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
          {BADGES.map(({ key, icon: Icon, color }) => (
            <li
              key={key}
              className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${color}`}
              >
                <Icon className="h-3.5 w-3.5 text-white" />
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
