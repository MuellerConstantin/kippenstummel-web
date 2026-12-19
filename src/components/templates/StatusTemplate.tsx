import React from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Centered status screen for pages that only report a state, such as being
 * offline, a missing page or an error. The actions go in as children.
 */
export function StatusTemplate({
  icon: Icon,
  title,
  description,
  children,
}: Readonly<{
  icon: LucideIcon;
  title: string;
  description: string;
  children?: React.ReactNode;
}>) {
  return (
    <div className="flex grow flex-col items-center justify-center bg-slate-50 px-6 py-16 dark:bg-slate-800">
      <div className="flex w-full max-w-md flex-col items-center gap-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="my-0 text-2xl font-semibold text-slate-900 dark:text-white">
          {title}
        </h1>
        <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {description}
        </p>
        {children && (
          <div className="mt-2 flex w-full flex-col items-center gap-3">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
