import React from "react";
import {
  ModalOverlay,
  ModalOverlayProps,
  Modal as RACModal,
} from "react-aria-components";
import { tv } from "tailwind-variants";
import { motion, HTMLMotionProps } from "motion/react";

const MotionModal = motion.create(RACModal);

export type ModalProps = HTMLMotionProps<"div"> &
  ModalOverlayProps & { placement?: "center" | "bottom" };

export function Modal(props: ModalProps) {
  const {
    placement = "center",
    className: modalClassName,
    children,
    ...overlayRest
  } = props;
  const isBottom = placement === "bottom";

  const overlayStyles = tv({
    base: "fixed top-0 left-0 w-full h-full isolate z-[50000] bg-slate-950/40 p-4 backdrop-blur-[2px]",
    variants: {
      isEntering: {
        true: "animate-in fade-in duration-200 ease-out",
      },
      isExiting: {
        true: "animate-out fade-out duration-200 ease-in",
      },
      isBottom: {
        true: "flex items-end justify-center",
        false: "flex items-center justify-center",
      },
    },
  });

  const modalStyles = tv({
    base: "flex flex-col w-full max-w-md max-h-full overflow-hidden h-fit rounded-2xl bg-white dark:bg-slate-900 forced-colors:bg-[Canvas] text-left align-middle text-slate-700 dark:text-slate-300 shadow-2xl ring-1 ring-black/5 dark:ring-white/10",
  });

  // Props, die speziell an das Modal weitergegeben werden (ModalProps von RACModal)
  // Du kannst hier noch explizit Props definieren, falls nötig, momentan einfach children als Beispiel
  const modalProps = {
    children,
    initial: props.initial,
    animate: props.animate,
    exit: props.exit,
    transition: props.transition,
  };

  return (
    <div onClick={(e) => e.stopPropagation()} className="hidden">
      <ModalOverlay
        {...overlayRest}
        className={(renderProps) => overlayStyles({ ...renderProps, isBottom })}
      >
        <MotionModal
          {...modalProps}
          className={[modalStyles(), modalClassName].filter(Boolean).join(" ")}
        />
      </ModalOverlay>
    </div>
  );
}
