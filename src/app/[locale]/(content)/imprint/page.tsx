import { Link } from "@/components/atoms/Link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalTemplate } from "@/components/templates/LegalTemplate";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function Imprint({ params }: Props) {
  const { locale } = await params;

  setRequestLocale(locale);

  const t = await getTranslations("ImprintPage");

  return (
    <LegalTemplate title={t("headline")} disclaimer={t("disclaimer")}>
      <div className="grid gap-4 pb-8 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-xl border border-slate-200 p-5 dark:border-slate-700">
          <h2 className="!text-base !font-semibold">{t("declaration")}</h2>
          <address className="not-italic">
            Constantin Müller
            <br />
            Agathenstraße 46
            <br />
            76189 Karlsruhe, Deutschland
          </address>
        </div>
        <div className="flex flex-col gap-2 rounded-xl border border-slate-200 p-5 dark:border-slate-700">
          <h2 className="!text-base !font-semibold">{t("contact")}</h2>
          <p>
            Email:{" "}
            <Link href="mailto:info@mueller-constantin.de">
              info@mueller-constantin.de
            </Link>
          </p>
        </div>
      </div>
      <section>
        <h2>{t("copyright.title")}</h2>
        <p>{t("copyright.description")}</p>
      </section>
      <section>
        <h2>{t("links.title")}</h2>
        <p>{t("links.description")}</p>
      </section>
    </LegalTemplate>
  );
}
