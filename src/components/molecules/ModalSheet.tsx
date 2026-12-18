"use client";

import {
  AnimatePresence,
  motion,
  animate,
  useMotionTemplate,
  useMotionValue,
  useTransform,
  useMotionValueEvent,
  cubicBezier,
} from "motion/react";
import { useEffect, useRef } from "react";
import { Dialog, ModalOverlay, Modal } from "react-aria-components";
import { DialogHeader } from "./DialogHeader";

const MotionModal = motion.create(Modal);
const MotionModalOverlay = motion.create(ModalOverlay);

const inertiaTransition = {
  type: "inertia" as const,
  bounceStiffness: 500,
  bounceDamping: 45,
  timeConstant: 220,
};

const staticTransition = {
  duration: 0.5,
  ease: cubicBezier(0.32, 0.72, 0, 1),
};

const SHEET_MARGIN = 34;
const SHEET_RADIUS = 12;

export interface ModalSheetProps {
  children: React.ReactNode;
  /** Shown in the sheet's header; leave out where the content brings its own. */
  title?: React.ReactNode;
  isOpen: boolean;
  onIsOpenChange?: (isOpen: boolean) => void;
}

export function ModalSheet({
  children,
  title,
  isOpen,
  onIsOpenChange,
}: ModalSheetProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  const h = window.innerHeight - SHEET_MARGIN;
  const y = useMotionValue(h);
  const bgOpacity = useTransform(y, [0, h], [0.4, 0]);
  const bg = useMotionTemplate`rgba(0, 0, 0, ${bgOpacity})`;

  useEffect(() => {
    rootRef.current = document.querySelector(
      "body > div:first-of-type",
    ) as HTMLElement | null;
  }, []);

  const bodyScale = useTransform(
    y,
    [0, h],
    [(window.innerWidth - SHEET_MARGIN) / window.innerWidth, 1],
  );

  const bodyTranslate = useTransform(
    y,
    [0, h],
    [SHEET_MARGIN - SHEET_RADIUS, 0],
  );

  const bodyBorderRadius = useTransform(y, [0, h], [SHEET_RADIUS, 0]);

  useMotionValueEvent(bodyScale, "change", (v) => {
    const root = rootRef.current;
    if (root) root.style.scale = `${v}`;
  });

  useMotionValueEvent(bodyTranslate, "change", (v) => {
    const root = rootRef.current;
    if (root) root.style.translate = `0 ${v}px`;
  });

  useMotionValueEvent(bodyBorderRadius, "change", (v) => {
    const root = rootRef.current;
    if (root) root.style.borderRadius = `${v}px`;
  });

  return (
    <AnimatePresence>
      <MotionModalOverlay
        isOpen={isOpen}
        onOpenChange={onIsOpenChange}
        className="fixed inset-0 z-[50000]"
        style={{ backgroundColor: bg }}
      >
        <MotionModal
          ref={sheetRef}
          className="absolute bottom-0 w-full rounded-t-2xl bg-white font-sans text-slate-700 shadow-2xl will-change-transform dark:bg-slate-900 dark:text-slate-300"
          initial={{ y: h }}
          animate={{ y: 0 }}
          exit={{ y: h }}
          transition={staticTransition}
          style={{
            y,
            maxHeight: `calc(100vh - ${SHEET_MARGIN}px)`,
          }}
          drag="y"
          dragElastic={{ top: 0, bottom: 0.2 }}
          dragConstraints={{ top: 0 }}
          onDragEnd={(e, { offset, velocity }) => {
            const sheetHeight =
              sheetRef.current?.getBoundingClientRect().height ?? h;

            const CLOSE_DISTANCE = Math.min(sheetHeight * 0.33, 180);
            const CLOSE_VELOCITY = 900;

            if (offset.y > CLOSE_DISTANCE || velocity.y > CLOSE_VELOCITY) {
              onIsOpenChange?.(false);
            } else {
              animate(y, 0, { ...inertiaTransition, min: 0, max: 0 });
            }
          }}
        >
          <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
          <Dialog className="relative flex max-h-[90dvh] flex-col gap-4 px-5 pt-3 pb-6 outline-hidden outline-0">
            <DialogHeader
              title={title}
              onClose={() => onIsOpenChange?.(false)}
            />
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {children}
            </div>
          </Dialog>
        </MotionModal>
      </MotionModalOverlay>
    </AnimatePresence>
  );
}
