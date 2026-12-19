import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/components/atoms/Link";
import { LegalTemplate } from "@/components/templates/LegalTemplate";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function PrivacyPolicy({ params }: Props) {
  const { locale } = await params;

  setRequestLocale(locale);

  const t = await getTranslations("PrivacyPolicyPage");

  return (
    <LegalTemplate title={t("headline")} disclaimer={t("disclaimer")}>
      <section>
        <h2>{t("generic.title")}</h2>
        <h3>{t("generic.dataPrivacy.title")}</h3>
        <p>{t.rich("generic.dataPrivacy.description", { br: () => <br /> })}</p>
        <h3>{t("generic.responsible.title")}</h3>
        <p>
          {t.rich("generic.responsible.description", {
            br: () => <br />,
            link: (chunks) => (
              <Link href="mailto:info@mueller-constantin.de">{chunks}</Link>
            ),
          })}
        </p>
        <h3>{t("generic.duration.title")}</h3>
        <p>{t("generic.duration.description")}</p>
        <h3>{t("generic.generalInformation.title")}</h3>
        <p>{t("generic.generalInformation.description")}</p>
        <h3>{t("generic.recipient.title")}</h3>
        <p>{t("generic.recipient.description")}</p>
        <h3>{t("generic.revocation.title")}</h3>
        <p>{t("generic.revocation.description")}</p>
        <h3>{t("generic.rightOfObjection.title")}</h3>
        <p>
          {t.rich("generic.rightOfObjection.description", { br: () => <br /> })}
        </p>
        <h3>{t("generic.dataPortability.title")}</h3>
        <p>{t("generic.dataPortability.description")}</p>
        <h3>{t("generic.informationCorrectionDeletion.title")}</h3>
        <p>{t("generic.informationCorrectionDeletion.description")}</p>
        <h3>{t("generic.restrictionProcessing.title")}</h3>
        <div>
          {t.rich("generic.restrictionProcessing.description", {
            br: () => <br />,
            ul: (chunks) => <ul>{chunks}</ul>,
            li: (chunks) => <li>{chunks}</li>,
          })}
        </div>
        <h3>{t("generic.ssl.title")}</h3>
        <p>{t("generic.ssl.description")}</p>
      </section>
      <section>
        <h2>{t("hosting.title")}</h2>
        <p>{t("hosting.description")}</p>
        <h3>{t("hosting.hetzner.title")}</h3>
        <p>
          {t.rich("hosting.hetzner.description", {
            br: () => <br />,
            link: (chunks) => (
              <Link href="https://www.hetzner.com/de/legal/privacy-policy/">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </section>
      <section>
        <h2>{t("dataCollection.title")}</h2>
        <h3>{t("dataCollection.cookies.title")}</h3>
        <p>
          {t.rich("dataCollection.cookies.description", {
            br: () => <br />,
          })}
        </p>
        <h3>{t("dataCollection.localStorage.title")}</h3>
        <p>
          {t.rich("dataCollection.localStorage.description", {
            br: () => <br />,
          })}
        </p>
        <h3>{t("dataCollection.location.title")}</h3>
        <p>
          {t.rich("dataCollection.location.description", {
            br: () => <br />,
          })}
        </p>
        <h3>{t("dataCollection.logs.title")}</h3>
        <div>
          {t.rich("dataCollection.logs.description", {
            br: () => <br />,
            ul: (chunks) => <ul>{chunks}</ul>,
            li: (chunks) => <li>{chunks}</li>,
          })}
        </div>
        <h3>{t("dataCollection.tracking.title")}</h3>
        <div>
          {t.rich("dataCollection.tracking.description", {
            br: () => <br />,
          })}
        </div>
        <h3>{t("dataCollection.usageStatistics.title")}</h3>
        <div>
          {t.rich("dataCollection.usageStatistics.description", {
            br: () => <br />,
          })}
        </div>
        <h3>{t("dataCollection.contact.title")}</h3>
        <p>
          {t.rich("dataCollection.contact.description", {
            br: () => <br />,
          })}
        </p>
      </section>
      <section>
        <h2>{t("thirdParty.title")}</h2>
        <h3>{t("thirdParty.ofm.title")}</h3>
        <div>
          {t.rich("thirdParty.ofm.description", {
            link1: (chunks) => (
              <Link target="_blank" href="https://openfreemap.org">
                {chunks}
              </Link>
            ),
            link2: (chunks) => (
              <Link target="_blank" href="https://openfreemap.org/privacy">
                {chunks}
              </Link>
            ),
            br: () => <br />,
            ul: (chunks) => <ul>{chunks}</ul>,
            li: (chunks) => <li>{chunks}</li>,
          })}
        </div>
      </section>
    </LegalTemplate>
  );
}
