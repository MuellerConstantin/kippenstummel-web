import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";

interface ConfirmBottomNavigationProps {
  confirmLabel: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export function ConfirmBottomNavigation(props: ConfirmBottomNavigationProps) {
  const { confirmLabel, onConfirm, onCancel } = props;
  const t = useTranslations("ConfirmBottomNavigation");

  return (
    <div className="h-16 w-full cursor-default">
      <div className="shadow-float mx-auto grid h-full max-w-fit grid-cols-2 rounded-2xl bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
        <button
          type="button"
          aria-label={t("cancel")}
          title={t("cancel")}
          onClick={() => onCancel?.()}
          className="group inline-flex cursor-pointer flex-col items-center justify-center rounded-l-2xl px-5 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-green-600 dark:hover:bg-slate-800"
        >
          <X className="h-6 w-6 text-red-600" />
        </button>
        <button
          type="button"
          aria-label={confirmLabel}
          title={confirmLabel}
          onClick={() => onConfirm?.()}
          className="group inline-flex cursor-pointer flex-col items-center justify-center rounded-r-2xl px-5 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-green-600 dark:hover:bg-slate-800"
        >
          <Check className="h-6 w-6 text-green-600" />
        </button>
      </div>
    </div>
  );
}
