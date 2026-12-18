import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { AxiosError, AxiosResponse } from "axios";
import { Button } from "@/components/atoms/Button";
import { Link } from "@/components/atoms/Link";
import { TextField } from "@/components/atoms/TextField";
import { Spinner } from "@/components/atoms/Spinner";
import useApi from "@/hooks/useApi";
import { RotateCcw } from "lucide-react";
import { useAppDispatch } from "@/store";
import identSlice from "@/store/slices/ident";

interface RequestIdentDialogContentProps {
  onConfirm?: () => void;
  onCancel?: () => void;
  onSignOut?: () => void;
  formerIdentityRejected?: boolean;
}

export function RequestIdentDialogContent({
  onCancel,
  onConfirm,
  onSignOut,
  formerIdentityRejected,
}: RequestIdentDialogContentProps) {
  const t = useTranslations("RequestIdentDialog");
  const dispatch = useAppDispatch();
  const api = useApi();

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [captcha, setCaptcha] = useState<
    { id: string; content: string } | undefined
  >(undefined);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [captchaSolution, setCaptchaSolution] = useState<string>("");

  const fetchCaptcha = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      const captchaRes = await api.get<
        unknown,
        AxiosResponse<{ id: string; content: string }>
      >("/captcha", { params: { scope: "registration" } });

      setCaptcha(captchaRes.data);
    } catch {
      setError(t("error"));
    } finally {
      setLoading(false);
    }
  }, [t, api]);

  const onSubmit = useCallback(async () => {
    setSubmitError(null);
    setSubmitting(true);

    try {
      const identityRes = await api.get<{ identity: string; secret: string }>(
        "/auth/register",
        {
          headers: {
            "x-captcha": `${captcha!.id}:${captchaSolution}`,
          },
        },
      );

      dispatch(
        identSlice.actions.setIdentity({
          identity: identityRes.data.identity,
          secret: identityRes.data.secret,
        }),
      );

      const tokenRes = await api.post<{ identity: string; token: string }>(
        "/auth/login",
        {
          identity: identityRes.data.identity,
          secret: identityRes.data.secret,
        },
      );

      dispatch(identSlice.actions.setToken(tokenRes.data.token));

      onConfirm?.();
    } catch (err) {
      if (err instanceof AxiosError) {
        if (
          err.response?.status === 403 &&
          err.response.data.code === "INVALID_CAPTCHA_STAMP_ERROR"
        ) {
          setSubmitError(t("wrongSolution"));
        } else {
          setSubmitError(t("error"));
        }
      } else {
        setSubmitError(t("error"));
      }

      dispatch(identSlice.actions.clearIdentity());
    } finally {
      setSubmitting(false);
    }
  }, [captchaSolution, captcha, t, api, dispatch, onConfirm]);

  useEffect(() => {
    fetchCaptcha();
  }, [fetchCaptcha]);

  return (
    <div className="flex flex-col gap-5">
      {formerIdentityRejected && (
        <div className="flex flex-col items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm leading-snug text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          <span>{t("formerIdentityRejected")}</span>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="cursor-pointer font-semibold underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-green-600"
            >
              {t("signOut")}
            </button>
          )}
        </div>
      )}
      <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {t("description")}
      </p>
      <div className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
        {loading ? (
          <div className="h-full w-full animate-pulse bg-slate-200 dark:bg-slate-700" />
        ) : error ? (
          <span className="px-4 text-center text-sm text-red-600 dark:text-red-400">
            {error}
          </span>
        ) : (
          captcha && (
            <Image
              src={captcha.content}
              alt="Captcha"
              fill
              className="object-contain p-2"
            />
          )
        )}
        <button
          type="button"
          aria-label={t("reload")}
          onClick={fetchCaptcha}
          disabled={loading || submitting}
          className="absolute top-2 right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-green-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
      <div className="flex flex-col gap-2">
        <TextField
          aria-label={t("captchaPlaceholder")}
          placeholder={t("captchaPlaceholder")}
          value={captchaSolution}
          onChange={setCaptchaSolution}
          isDisabled={loading || submitting}
        />
        {submitError && (
          <span className="text-sm text-red-600 dark:text-red-400">
            {submitError}
          </span>
        )}
      </div>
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
          isDisabled={loading || submitting || captchaSolution.length === 0}
        >
          {submitting ? <Spinner /> : t("confirm")}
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
