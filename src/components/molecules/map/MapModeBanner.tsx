import React from "react";

interface MapModeBannerProps {
  icon: React.ElementType;
  title: string;
  hint: string;
}

export function MapModeBanner({ icon: Icon, title, hint }: MapModeBannerProps) {
  return (
    <div className="shadow-float flex w-full max-w-sm items-start gap-3 rounded-2xl bg-white p-3 text-slate-900 dark:bg-slate-900 dark:text-white">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400">
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs leading-snug text-slate-500 dark:text-slate-400">
          {hint}
        </span>
      </div>
    </div>
  );
}
