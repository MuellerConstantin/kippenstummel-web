"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/components/atoms/Link";

import manifest from "@/../public/manifest.de.json";
import { useEnv } from "@/contexts/RuntimeConfigProvider";
import Image from "next/image";

export function AboutDialogContent() {
  const t = useTranslations("AboutDialog");

  const isPreRelease = useEnv("NEXT_PUBLIC_IS_PRE_RELEASE") === "true";

  return (
    <div className="flex flex-col gap-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
      <div className="flex items-center gap-4 rounded-xl bg-[#5bc15c] p-4 dark:bg-[#267528]">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-slate-900">
          <div className="relative h-8 w-10 -rotate-15">
            <Image
              src="/images/logo.svg"
              alt=""
              fill
              className="object-contain"
            />
          </div>
        </div>
        <div className="flex min-w-0 flex-col text-white">
          <span className="text-base font-semibold">Kippenstummel</span>
          <span className="flex flex-wrap items-center gap-2 text-sm text-white/85">
            Version {manifest.version}
            {isPreRelease && (
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium text-white">
                Pre-Release
              </span>
            )}
          </span>
          <span className="text-xs text-white/85">
            &copy; {new Date().getFullYear()}{" "}
            <Link
              href="https://github.com/MuellerConstantin"
              className="!text-white underline underline-offset-2"
            >
              Constantin Müller
            </Link>
          </span>
        </div>
      </div>
      <div>
        {t.rich("description", {
          br: () => <br />,
          ul: (chunks) => <ul className="my-1 list-disc pl-5">{chunks}</ul>,
          li: (chunks) => <li>{chunks}</li>,
          "license-link": (chunks) => (
            <Link href="https://www.gnu.org/licenses/agpl-3.0.en.html">
              {chunks}
            </Link>
          ),
          "web-code-link": (chunks) => (
            <Link href="https://github.com/MuellerConstantin/kippenstummel-web">
              {chunks}
            </Link>
          ),
          "api-code-link": (chunks) => (
            <Link href="https://github.com/MuellerConstantin/kippenstummel-api">
              {chunks}
            </Link>
          ),
          "kmc-code-link": (chunks) => (
            <Link href="https://github.com/MuellerConstantin/kippenstummel-kmc">
              {chunks}
            </Link>
          ),
          "privacy-link": (chunks) => (
            <Link href="/privacy-policy">{chunks}</Link>
          ),
          "terms-link": (chunks) => (
            <Link href="/terms-of-service">{chunks}</Link>
          ),
        })}
      </div>
      <section className="flex flex-col gap-2">
        <h3 className="my-0 text-sm font-semibold text-slate-900 dark:text-white">
          {t("dataLicense.title")}
        </h3>
        <div>
          {t.rich("dataLicense.description", {
            br: () => <br />,
            "osm-link": (chunks) => (
              <Link
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
              >
                {chunks}
              </Link>
            ),
            "odbl-link": (chunks) => (
              <Link
                href="https://opendatacommons.org/licenses/odbl/1-0/"
                target="_blank"
              >
                {chunks}
              </Link>
            ),
            "imprint-link": (chunks) => <Link href="/imprint">{chunks}</Link>,
            "terms-link": (chunks) => (
              <Link href="/terms-of-service">{chunks}</Link>
            ),
          })}
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="my-0 text-sm font-semibold text-slate-900 dark:text-white">
          {t("thirdParty.title")}
        </h3>
        <div>{t("thirdParty.description")}</div>
        <div className="mt-1 flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg">
              <Image
                src="/images/third-party/openstreetmap.png"
                alt="OpenStreetMap"
                fill
                className="object-contain"
              />
            </div>
            <div className="flex min-w-0 grow flex-col">
              <h4 className="my-0 text-sm font-semibold text-slate-900 dark:text-white">
                OpenStreetMap
              </h4>
              <Link href="https://www.openstreetmap.org" target="_blank">
                https://www.openstreetmap.org
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg">
              <Image
                src="/images/third-party/openfreemap.jpg"
                alt="OpenFreeMap"
                fill
                className="object-contain"
              />
            </div>
            <div className="flex min-w-0 grow flex-col">
              <h4 className="my-0 text-sm font-semibold text-slate-900 dark:text-white">
                OpenFreeMap
              </h4>
              <Link href="https://openfreemap.org" target="_blank">
                https://openfreemap.org
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
