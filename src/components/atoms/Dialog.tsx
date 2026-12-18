import React from "react";
import { DialogProps, Dialog as RACDialog } from "react-aria-components";
import { twMerge } from "tailwind-merge";

export function Dialog(props: DialogProps) {
  return (
    <RACDialog
      {...props}
      className={twMerge(
        "relative max-h-[inherit] min-h-0 overflow-auto p-6 outline-0 [[data-placement]>&]:p-4",
        props.className,
      )}
    />
  );
}
