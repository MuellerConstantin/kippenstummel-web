import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { Radio, RadioGroup } from "react-aria-components";
import { Ban, Check, Lock, MapPinOff, PowerOff } from "lucide-react";
import { tv } from "tailwind-variants";
import { Dialog } from "@/components/atoms/Dialog";
import { Button } from "@/components/atoms/Button";
import { DialogHeader } from "@/components/molecules/DialogHeader";

type ReportType = "missing" | "spam" | "inactive" | "inaccessible";

const REASONS = [
  { type: "missing", icon: MapPinOff },
  { type: "inactive", icon: PowerOff },
  { type: "inaccessible", icon: Lock },
  { type: "spam", icon: Ban },
] as const satisfies readonly { type: ReportType; icon: unknown }[];

const reason = tv({
  slots: {
    root: "flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm leading-snug transition-colors outline-none",
    icon: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
    check:
      "ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
  },
  variants: {
    isSelected: {
      true: {
        root: "border-green-600 bg-green-50 text-slate-900 dark:border-green-600 dark:bg-green-950 dark:text-white",
        icon: "bg-green-700 text-white",
        check: "border-green-700 bg-green-700 text-white",
      },
      false: {
        root: "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800",
        icon: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
        check: "border-slate-300 dark:border-slate-600",
      },
    },
    isFocusVisible: {
      true: { root: "outline-2 outline-offset-2 outline-green-600" },
    },
  },
});

interface CvmReportDialogProps {
  onReport?: (type: ReportType) => void;
}

export function CvmReportDialog(props: CvmReportDialogProps) {
  const t = useTranslations("CvmReportDialog");
  const { onReport } = props;

  const [selected, setSelected] = useState<ReportType | null>(null);

  const onSubmit = useCallback(
    (close: () => void) => {
      if (!selected) return;
      onReport?.(selected);
      close();
    },
    [onReport, selected],
  );

  return (
    <Dialog>
      {({ close }) => (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <DialogHeader title={t("title")} onClose={close} />
            <p className="my-0 text-sm text-slate-500 dark:text-slate-400">
              {t("description")}
            </p>
          </div>
          <RadioGroup
            aria-label={t("description")}
            value={selected}
            onChange={(value) => setSelected(value as ReportType)}
            className="flex flex-col gap-2"
          >
            {REASONS.map(({ type, icon: Icon }) => (
              <Radio
                key={type}
                value={type}
                className={(renderProps) => reason(renderProps).root()}
              >
                {(renderProps) => {
                  const styles = reason(renderProps);

                  return (
                    <>
                      <span className={styles.icon()}>
                        <Icon className="h-4 w-4" />
                      </span>
                      {t(`reasons.${type}`)}
                      <span className={styles.check()}>
                        {renderProps.isSelected && (
                          <Check className="h-3 w-3" />
                        )}
                      </span>
                    </>
                  );
                }}
              </Radio>
            ))}
          </RadioGroup>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              onPress={close}
              className="h-11 rounded-xl"
            >
              {t("cancel")}
            </Button>
            <Button
              onPress={() => onSubmit(close)}
              className="h-11 rounded-xl"
              isDisabled={!selected}
            >
              {t("submit")}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
