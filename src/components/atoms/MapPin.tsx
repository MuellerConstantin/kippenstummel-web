import React from "react";
import { tv } from "tailwind-variants";

const pin = tv({
  slots: {
    root: "relative drop-shadow-[0_1px_2px_rgb(0_0_0/0.18)]",
    shape: "block h-full w-full stroke-white",
    content:
      "absolute top-[38.75%] left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white",
  },
  variants: {
    size: {
      md: { root: "h-[38px] w-[30px]", content: "h-4 w-4" },
      lg: { root: "h-[50px] w-[40px]", content: "h-5 w-5" },
    },
    tone: {
      default: { shape: "fill-green-600 dark:fill-green-700" },
      selected: { shape: "fill-[#c4473d] dark:fill-[#a63a32]" },
    },
  },
  defaultVariants: { size: "md", tone: "default" },
});

interface MapPinProps {
  size?: "md" | "lg";
  tone?: "default" | "selected";
  children?: React.ReactNode;
}

/**
 * Teardrop pin used for every CVM marker on the map. Its tip sits at the
 * bottom centre, so markers rendering it must be anchored at "bottom".
 */
export function MapPin({ size, tone, children }: MapPinProps) {
  const styles = pin({ size, tone });

  return (
    <div className={styles.root()}>
      <svg viewBox="0 0 32 40" aria-hidden="true" className={styles.shape()}>
        <path
          strokeWidth={1.25}
          d="M16 38.5C16 38.5 3 25.5 3 15.5a13 13 0 0 1 26 0c0 10-13 23-13 23Z"
        />
      </svg>
      {children && <div className={styles.content()}>{children}</div>}
    </div>
  );
}
