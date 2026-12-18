import React, { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/atoms/Button";
import { Link } from "@/components/atoms/Link";
import { TextField } from "@/components/atoms/TextField";
import { Spinner } from "@/components/atoms/Spinner";
import { useRouter } from "next/navigation";

interface ImportIdentDialogContentProps {
  onConfirm?: () => void;
  onCancel?: () => void;
}

export function ImportIdentDialogContent({
  onCancel,
  onConfirm,
}: ImportIdentDialogContentProps) {
  const t = useTranslations("ImportIdentDialog");
  const router = useRouter();

  const [loading, setLoading] = useState<boolean>(false);
  const [token, setToken] = useState<string>("");

  const onSubmit = useCallback(async () => {
    setLoading(true);
    router.push(`/transfer?token=${token}`);
    onConfirm?.();
  }, [router, token, onConfirm]);

  return (
    <div className="flex flex-col gap-5">
      <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {t("description")}
      </p>
      <TextField
        aria-label={t("tokenPlaceholder")}
        placeholder={t("tokenPlaceholder")}
        value={token}
        onChange={setToken}
        isDisabled={loading}
      />
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          onPress={onCancel}
          className="h-11 rounded-xl"
        >
          {t("cancel")}
        </Button>
        <Button
          onPress={() => onSubmit()}
          className="flex h-11 items-center justify-center rounded-xl"
          isDisabled={loading || token.length === 0}
        >
          {loading ? <Spinner /> : t("confirm")}
        </Button>
      </div>
      <p className="my-0 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {t.rich("disclaimer", {
          tos: (chunks) => <Link href="/terms-of-service">{chunks}</Link>,
          pp: (chunks) => <Link href="/privacy-policy">{chunks}</Link>,
        })}
      </p>
    </div>
  );
}
