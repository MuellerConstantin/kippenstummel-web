"use client";

import React, { useEffect, useRef } from "react";
import { Navbar } from "@/components/organisms/Navbar";

export interface MapTemplateProps {
  /**
   * Lets the header float above a full-bleed map instead of stacking on top
   * of it. Its height is exposed as `--map-inset-top` on the document, so map
   * controls, overlays and toasts can keep clear of it.
   */
  floatingHeader?: boolean;
  children: React.ReactNode;
}

export function MapTemplate({
  floatingHeader = false,
  children,
}: Readonly<MapTemplateProps>) {
  const headerRef = useRef<HTMLElement>(null);

  // Written straight to the DOM: re-rendering the map whenever the header's
  // height changes would be wasteful.
  useEffect(() => {
    const root = document.documentElement;
    const header = headerRef.current;
    if (!floatingHeader || !header) return;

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
      <div className="relative h-[100dvh] overflow-hidden">
        <header
          ref={headerRef}
          className="pointer-events-none absolute inset-x-0 top-0 z-[45000] flex flex-col items-center gap-2 px-3 pt-3"
        >
          <div className="shadow-float pointer-events-auto w-full overflow-hidden rounded-2xl">
            <Navbar variant="floating" />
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
      </header>
      <main className="flex grow flex-col bg-white dark:bg-slate-800">
        {children}
      </main>
    </div>
  );
}
