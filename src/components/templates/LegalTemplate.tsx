import React from "react";
import { Info } from "lucide-react";

/*
 * The legal texts come from the messages with their own markup, so the
 * reading styles reach into the content instead of being set on every tag.
 */
const body = [
  "flex flex-col leading-relaxed text-slate-700 dark:text-slate-300",
  "[&>section]:flex [&>section]:flex-col [&>section]:gap-3 [&>section]:border-t [&>section]:border-slate-200 [&>section]:py-8 dark:[&>section]:border-slate-700",
  "[&_h2]:my-0 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-slate-900 sm:[&_h2]:text-2xl dark:[&_h2]:text-white",
  "[&_h3]:mt-3 [&_h3]:mb-0 [&_h3]:font-semibold [&_h3]:text-slate-900 dark:[&_h3]:text-white",
  "[&_p]:my-0 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5",
].join(" ");

export interface LegalTemplateProps {
  title: string;
  disclaimer: string;
  children: React.ReactNode;
}

export function LegalTemplate({
  title,
  disclaimer,
  children,
}: LegalTemplateProps) {
  return (
    <article className="mx-auto flex w-full max-w-[60rem] flex-col gap-8 px-6 py-12 sm:py-16">
      <h1 className="my-0 text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl dark:text-white">
        {title}
      </h1>
      <div className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
          aria-hidden="true"
        />
        <p className="my-0">{disclaimer}</p>
      </div>
      <div className={body}>{children}</div>
    </article>
  );
}
