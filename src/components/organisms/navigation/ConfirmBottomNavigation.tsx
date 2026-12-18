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
    <div className="shadow-float flex h-16 cursor-default gap-2 rounded-2xl bg-white p-2 text-sm font-medium dark:bg-slate-900">
      <button
        type="button"
        onClick={() => onCancel?.()}
        className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl px-4 text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-green-600 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <X className="h-5 w-5" />
        {t("cancel")}
      </button>
      <button
        type="button"
        onClick={() => onConfirm?.()}
        className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-green-600 px-5 text-nowrap text-white hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
      >
        <Check className="h-5 w-5" />
        {confirmLabel}
      </button>
    </div>
  );
}
