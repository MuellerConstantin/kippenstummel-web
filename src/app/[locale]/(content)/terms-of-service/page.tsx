import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalTemplate } from "@/components/templates/LegalTemplate";
import { Link } from "@/components/atoms/Link";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function TermsOfService({ params }: Props) {
  const { locale } = await params;

  setRequestLocale(locale);

  const t = await getTranslations("TermsOfServicePage");

  return (
    <LegalTemplate title={t("headline")} disclaimer={t("disclaimer")}>
      <section>
        <h2>{t("scope.title")}</h2>
        <p>
          {t.rich("scope.description", {
            br: () => <br />,
            link: (chunks) => (
              <Link href="mailto:info@mueller-constantin.de">{chunks}</Link>
            ),
          })}
        </p>
      </section>
      <section>
        <h2>{t("requirements.title")}</h2>
        <p>{t("requirements.description")}</p>
      </section>
      <section>
        <h2>{t("content.title")}</h2>
        <p>{t("content.description")}</p>
      </section>
      <section>
        <h2>{t("userDuties.title")}</h2>
        <div>
          {t.rich("userDuties.description", {
            br: () => <br />,
            ul: (chunks) => <ul>{chunks}</ul>,
            li: (chunks) => <li>{chunks}</li>,
          })}
        </div>
      </section>
      <section>
        <h2>{t("userContent.title")}</h2>
        <div>
          {t.rich("userContent.description", {
            br: () => <br />,
          })}
        </div>
      </section>
      <section>
        <h2>{t("dataRights.title")}</h2>
        <div>
          {t.rich("dataRights.description", {
            br: () => <br />,
            b: (chunks) => <b className="font-semibold">{chunks}</b>,
            "agpl-link": (chunks) => (
              <Link
                href="https://www.gnu.org/licenses/agpl-3.0.en.html"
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
          })}
        </div>
      </section>
      <section>
        <h2>{t("facilitation.title")}</h2>
        <div>
          {t.rich("facilitation.description", {
            br: () => <br />,
          })}
        </div>
      </section>
      <section>
        <h2>{t("liability.title")}</h2>
        <div>
          {t.rich("liability.description", {
            br: () => <br />,
          })}
        </div>
      </section>
      <section>
        <h2>{t("hint.title")}</h2>
        <div>
          {t.rich("hint.description", {
            br: () => <br />,
          })}
        </div>
      </section>
      <section>
        <h2>{t("availability.title")}</h2>
        <div>
          {t.rich("availability.description", {
            br: () => <br />,
          })}
        </div>
      </section>
      <section>
        <h2>{t("identity.title")}</h2>
        <div>
          {t.rich("identity.description", {
            br: () => <br />,
          })}
        </div>
      </section>
      <section>
        <h2>{t("api.title")}</h2>
        <div>
          {t.rich("api.description", {
            br: () => <br />,
          })}
        </div>
      </section>
      <section>
        <h2>{t("alteration.title")}</h2>
        <div>
          {t.rich("alteration.description", {
            br: () => <br />,
          })}
        </div>
      </section>
      <section>
        <h2>{t("closingProvisions.title")}</h2>
        <div>
          {t.rich("closingProvisions.description", {
            br: () => <br />,
          })}
        </div>
      </section>
    </LegalTemplate>
  );
}
