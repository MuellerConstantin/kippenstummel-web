"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/store";
import { Button } from "@/components/atoms/Button";
import { Link } from "@/components/atoms/Link";
import useApi from "@/hooks/useApi";
import { decryptWithPassword } from "@/lib/client/encrypt";
import { AxiosError } from "axios";
import { TextField } from "@/components/atoms/TextField";
import { Formik } from "formik";
import * as yup from "yup";
import { Form } from "@/components/atoms/Form";
import { Spinner } from "@/components/atoms/Spinner";
import identSlice from "@/store/slices/ident";
import { useNotifications } from "@/contexts/NotificationProvider";

const alertClass =
  "my-0 rounded-xl border border-red-200 bg-red-50/60 px-3 py-2.5 text-sm leading-snug text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300";

export function TransferView() {
  const api = useApi();
  const t = useTranslations("TransferPage");
  const validationT = useTranslations("Validation");
  const notificationsT = useTranslations("Notifications");
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { enqueue } = useNotifications();

  const schema = yup.object().shape({
    password: yup.string().required(validationT("required")),
  });

  const transferToken = searchParams.get("token");

  const hasFetched = useRef(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [identity, setIdentity] = useState<{
    identity: string;
    encryptedSecret: string;
  } | null>(null);
  const [isWrongPassword, setIsWrongPassword] = useState(false);

  const hasIdentity = useAppSelector((state) => !!state.ident.identity);

  const importInfo = useCallback(
    (token: string) => {
      setIsLoading(true);
      setError(null);

      api
        .get<{
          identity: string;
          encryptedSecret: string;
        }>(`/ident/transfer/${token}`)
        .then((res) => setIdentity(res.data))
        .catch((err) => {
          if (err instanceof AxiosError) {
            if (err.response?.status === 404) {
              setError(t("invalidToken"));
              return;
            } else if (
              err.response?.status === 409 &&
              err.response?.data?.code === "TRANSFER_TOKEN_ALREADY_USED_ERROR"
            ) {
              setError(t("alreadyUsed"));
              return;
            }
          }

          setError(t("error"));
        })
        .finally(() => setIsLoading(false));
    },
    [api, t],
  );

  const onTransfer = useCallback(
    async ({ password }: { password: string }) => {
      setIsWrongPassword(false);

      try {
        const secret = await decryptWithPassword(
          identity!.encryptedSecret,
          password,
        );

        dispatch(
          identSlice.actions.setIdentity({
            identity: identity!.identity,
            secret,
          }),
        );

        enqueue({
          title: notificationsT("identityTransfered.title"),
          description: notificationsT("identityTransfered.description"),
          variant: "success",
        });

        router.replace("/");
      } catch {
        setIsWrongPassword(true);
      }
    },
    [identity, dispatch, router, enqueue, notificationsT],
  );

  useEffect(() => {
    if (!transferToken) {
      router.push("/not-found");
    } else if (!hasFetched.current) {
      hasFetched.current = true;
      importInfo(transferToken);
    }
  }, [transferToken, router, importInfo]);

  return (
    <div className="flex grow flex-col items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-800">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700 shadow-sm sm:p-8 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
        <div className="flex items-center gap-3">
          <Image
            src="/images/logo.svg"
            width={32}
            height={32}
            alt=""
            className="h-7 w-7 shrink-0"
          />
          <h1 className="my-0 text-xl font-semibold text-slate-900 dark:text-white">
            {t("headline")}
          </h1>
        </div>
        {/* The description asks to go on, which a dead link no longer allows. */}
        {!error && (
          <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {hasIdentity
              ? t.rich("descriptionExisting", {
                  link: (chunks) => <Link href="/">{chunks}</Link>,
                  highlight: (chunks) => (
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      {chunks}
                    </span>
                  ),
                  br: () => <br />,
                })
              : t.rich("descriptionEmpty", {
                  link: (chunks) => <Link href="/">{chunks}</Link>,
                  br: () => <br />,
                })}
          </p>
        )}
        {error ? (
          <>
            <p role="alert" className={alertClass}>
              {error}
            </p>
            <Button
              variant="secondary"
              onPress={() => router.push("/")}
              className="h-11 rounded-xl"
            >
              {t("form.cancel")}
            </Button>
          </>
        ) : (
          <Formik<{ password: string }>
            initialValues={{ password: "" }}
            validationSchema={schema}
            onSubmit={(values) => onTransfer(values)}
          >
            {(props) => (
              <Form
                onSubmit={props.handleSubmit}
                validationBehavior="aria"
                className="flex flex-col gap-4"
              >
                <TextField
                  label={t("form.transportPassword")}
                  isDisabled={isLoading}
                  name="password"
                  type="password"
                  value={props.values.password}
                  onBlur={props.handleBlur}
                  onChange={(value) => props.setFieldValue("password", value)}
                  isInvalid={
                    !!props.touched.password && !!props.errors.password
                  }
                  errorMessage={props.errors.password}
                />
                {isWrongPassword && (
                  <p role="alert" className={alertClass}>
                    {t("wrongPassword")}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="secondary"
                    onPress={() => router.push("/")}
                    className="h-11 rounded-xl"
                  >
                    {t("form.cancel")}
                  </Button>
                  <Button
                    type="submit"
                    isDisabled={!(props.isValid && props.dirty) || isLoading}
                    className="flex h-11 items-center justify-center rounded-xl"
                  >
                    {isLoading ? <Spinner /> : t("form.submit")}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </div>
    </div>
  );
}
