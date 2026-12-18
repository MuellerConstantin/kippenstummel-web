"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Navbar } from "@/components/organisms/Navbar";
import { useEnv } from "@/contexts/RuntimeConfigProvider";
import { MessageBannerCarousel } from "../organisms/MessageBannerCarousel";
import { useTranslations } from "next-intl";

export interface MapTemplateProps {
  /**
   * Lets the header float above a full-bleed map instead of stacking on top
   * of it. Its height is exposed as `--map-inset-top`, so map controls and
   * overlays can keep clear of it.
   */
  floatingHeader?: boolean;
  children: React.ReactNode;
}

export function MapTemplate({
  floatingHeader = false,
  children,
}: Readonly<MapTemplateProps>) {
  const t = useTranslations();
  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const isTestSystem = useEnv("NEXT_PUBLIC_IS_TEST_SYSTEM") === "true";

  const messages = useMemo(() => {
    const messages: {
      title: string;
      description: string;
      variant?: "default" | "success" | "error" | "info" | "warning";
    }[] = [];

    if (isTestSystem) {
      messages.push({
        title: t("MessageBannerCarousel.messages.testSystem.title"),
        description: t("MessageBannerCarousel.messages.testSystem.description"),
        variant: "warning",
      });
    }

    return messages;
  }, [isTestSystem, t]);

  // Written straight to the DOM: the banner carousel changes the header's
  // height while it cycles, and re-rendering the map for that is wasteful.
  useEffect(() => {
    const root = rootRef.current;
    const header = headerRef.current;
    if (!floatingHeader || !root || !header) return;

    const observer = new ResizeObserver(() => {
      root.style.setProperty("--map-inset-top", `${header.offsetHeight}px`);
    });
    observer.observe(header);

    return () => {
      observer.disconnect();
      root.style.removeProperty("--map-inset-top");
    };
  }, [floatingHeader]);

  if (floatingHeader) {
    return (
      <div ref={rootRef} className="relative h-[100dvh] overflow-hidden">
        <header
          ref={headerRef}
          className="pointer-events-none absolute inset-x-0 top-0 z-[45000] flex flex-col items-center gap-2 px-3 pt-3"
        >
          <div className="shadow-float pointer-events-auto w-full overflow-hidden rounded-2xl">
            <Navbar variant="floating" />
          </div>
          <div className="pointer-events-auto w-full md:w-fit md:max-w-3xl">
            <MessageBannerCarousel messages={messages} variant="floating" />
          </div>
        </header>
        <main className="flex h-full flex-col bg-white dark:bg-slate-800">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] flex-col">
      <header>
        <Navbar />
        <MessageBannerCarousel messages={messages} />
      </header>
      <main className="flex grow flex-col bg-white dark:bg-slate-800">
        {children}
      </main>
    </div>
  );
}
