import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/components/atoms/Link";
import { useRouter } from "@/i18n/navigation";

const linkClass =
  "!text-slate-600 hover:!text-slate-900 dark:!text-slate-300 dark:hover:!text-white";

export function Footer() {
  const t = useTranslations("Footer");
  const router = useRouter();

  const navigation = useMemo(() => {
    return [
      { name: t("termsOfService"), href: "/terms-of-service" },
      { name: t("privacyPolicy"), href: "/privacy-policy" },
      { name: t("imprint"), href: "/imprint" },
    ];
  }, [t]);

  return (
    <div className="border-t border-slate-200 bg-slate-50 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      <div className="mx-auto flex max-w-[80rem] flex-col gap-3 px-6 py-6 sm:flex-row-reverse sm:items-center sm:justify-between">
        <ul className="m-0 flex list-none flex-wrap items-center gap-x-5 gap-y-2 p-0">
          {navigation.map((item) => (
            <li key={item.name}>
              <Link variant="secondary" href={item.href} className={linkClass}>
                {item.name}
              </Link>
            </li>
          ))}
          <li>
            <Link
              variant="secondary"
              className={linkClass}
              onPress={() => router.push("/dialog/privacy")}
            >
              {t("privacySettings")}
            </Link>
          </li>
        </ul>
        <p className="my-0">
          © {new Date().getFullYear()}{" "}
          <Link
            variant="secondary"
            href="https://github.com/MuellerConstantin"
            className={linkClass}
          >
            Constantin Müller
          </Link>
          . {t("allRightsReserved")}
        </p>
      </div>
    </div>
  );
}
