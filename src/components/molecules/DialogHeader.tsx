import React from "react";
import { useTranslations } from "next-intl";
import { Heading } from "react-aria-components";
import { X } from "lucide-react";

export interface DialogHeaderProps {
  /** Leave out where the content brings its own title; only the close button is shown then. */
  title?: React.ReactNode;
  /** Renders a close button; leave out where the dialog must not be dismissed. */
  onClose?: () => void;
  /**
   * Keeps the header in view while a long dialog scrolls. Assumes the default
   * padding of the `Dialog` atom, which the header reaches over to cover.
   */
  sticky?: boolean;
}

/** Title row shared by all dialogs and sheets, with an optional close button. */
export function DialogHeader(props: DialogHeaderProps) {
  const t = useTranslations("DialogHeader");

  return (
    <div
      className={`flex shrink-0 items-start justify-between gap-3 ${props.sticky ? "sticky -top-6 z-10 -mx-6 -mt-6 bg-white px-6 pt-6 pb-3 dark:bg-slate-900" : ""}`}
    >
      {props.title ? (
        <Heading
          slot="title"
          className="my-0 min-w-0 pt-1.5 text-xl leading-7 font-semibold text-slate-900 dark:text-white"
        >
          {props.title}
        </Heading>
      ) : (
        <span />
      )}
      {props.onClose && (
        <button
          type="button"
          aria-label={t("close")}
          onClick={props.onClose}
          className="-mr-2 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-green-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
