import { flushSync } from "react-dom";
import {
  Button,
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as AriaToastContent,
  UNSTABLE_ToastQueue as AriaToastQueue,
  UNSTABLE_ToastRegion as AriaToastRegion,
  QueuedToast,
} from "react-aria-components";
import { motion, useMotionValue } from "motion/react";
import { tv } from "tailwind-variants";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";

export interface ToastAction {
  label: string;
  /** Runs before the toast closes. */
  onPress: () => void;
}

export interface Toast {
  title: string;
  description?: React.ReactNode;
  variant?: "default" | "success" | "error" | "info" | "warning";
  action?: ToastAction;
}

type ToastQueueOptions = ConstructorParameters<typeof AriaToastQueue<Toast>>[0];

/**
 * Lets the browser animate toasts in and out, and the remaining ones into
 * their new place. React Aria unmounts a closed toast right away, so an exit
 * animation is only possible through a view transition.
 */
function withViewTransition(update: () => void) {
  if (!("startViewTransition" in document)) {
    update();
    return;
  }

  const transition = document.startViewTransition(() => flushSync(update));

  // A toast arriving mid-animation skips the running transition; the update
  // itself still applies, so only the skipped animation is ignored here.
  transition.ready.catch((error: unknown) => {
    if (error instanceof DOMException && error.name === "AbortError") return;
    throw error;
  });
}

export class ToastQueue extends AriaToastQueue<Toast> {
  constructor(options?: ToastQueueOptions) {
    super({ wrapUpdate: withViewTransition, ...options });
  }
}

const VARIANT_ICONS = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
  warning: TriangleAlert,
} as const;

const toast = tv({
  slots: {
    base: "shadow-float pointer-events-auto flex w-full items-start gap-3 rounded-2xl bg-white py-3 pr-3 pl-4 text-slate-900 dark:bg-slate-900 dark:text-white",
    icon: "mt-px h-5 w-5 shrink-0",
    title: "text-sm font-semibold",
    description:
      "max-h-32 overflow-y-auto text-sm text-slate-600 dark:text-slate-300 [&_a]:font-medium [&_a]:text-slate-900 [&_a]:underline dark:[&_a]:text-white",
    action:
      "mt-1.5 cursor-pointer self-start rounded-md text-sm font-semibold text-green-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 dark:text-green-400",
    close:
      "-mt-0.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-green-600 dark:hover:bg-slate-800 dark:hover:text-slate-200",
  },
  variants: {
    variant: {
      default: {},
      success: { icon: "text-green-600 dark:text-green-500" },
      error: { icon: "text-[#c4473d] dark:text-[#e0675d]" },
      info: { icon: "text-slate-500 dark:text-slate-400" },
      warning: { icon: "text-amber-500 dark:text-amber-400" },
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

interface ToastRegionProps {
  queue: AriaToastQueue<Toast>;
}

function Toast({
  toast: t,
  queue,
}: {
  toast: QueuedToast<Toast>;
  queue: AriaToastQueue<Toast>;
}) {
  const x = useMotionValue(0);
  const close = () => queue.close(t.key);
  const styles = toast({ variant: t.content.variant });
  const Icon =
    t.content.variant && t.content.variant !== "default"
      ? VARIANT_ICONS[t.content.variant]
      : null;

  return (
    <motion.div
      drag="x"
      style={{ x, viewTransitionName: t.key }}
      className="toast w-full"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 100 || Math.abs(info.velocity.x) > 1000) {
          close();
        }
      }}
    >
      <AriaToast toast={t} className={styles.base()}>
        {Icon && <Icon className={styles.icon()} aria-hidden />}
        <AriaToastContent className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Text slot="title" className={styles.title()}>
            {t.content.title}
          </Text>
          {t.content.description && (
            <Text slot="description" className={styles.description()}>
              {t.content.description}
            </Text>
          )}
          {t.content.action && (
            <Button
              className={styles.action()}
              onPress={() => {
                t.content.action?.onPress();
                close();
              }}
            >
              {t.content.action.label}
            </Button>
          )}
        </AriaToastContent>
        <Button slot="close" className={styles.close()}>
          <X className="h-4 w-4" />
        </Button>
      </AriaToast>
    </motion.div>
  );
}

/**
 * Sits below the navbar, full width on phones and top right from `sm` up. On
 * the map the floating header publishes its height as `--map-inset-top`;
 * everywhere else the fallback matches the content navbar.
 */
export function ToastRegion({ queue }: ToastRegionProps) {
  return (
    <AriaToastRegion
      queue={queue}
      className="pointer-events-none fixed inset-x-0 top-[var(--map-inset-top,3.25rem)] z-[150000] flex flex-col items-center gap-2 px-3 pt-3 outline-none sm:left-auto sm:w-[25rem] sm:items-end"
    >
      {({ toast: t }) => <Toast key={t.key} toast={t} queue={queue} />}
    </AriaToastRegion>
  );
}
