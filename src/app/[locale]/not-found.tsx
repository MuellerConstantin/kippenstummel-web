import { StackTemplate } from "@/components/templates/StackTemplate";
import { StatusTemplate } from "@/components/templates/StatusTemplate";
import { SearchX as SearchXIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Metadata } from "next";
import { Link } from "@/components/atoms/Link";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "NotFoundPage" });

  return {
    title: t("meta.title"),
  };
}

export default async function NotFound() {
  const t = await getTranslations("NotFoundPage");

  return (
    <StackTemplate>
      <StatusTemplate
        icon={SearchXIcon}
        title={t("headline")}
        description={t("description")}
      >
        <Link
          href="/"
          className="flex h-11 items-center justify-center rounded-xl bg-green-600 px-5 text-sm !text-white transition-colors hover:bg-green-700 hover:no-underline"
        >
          {t("backToHomepage")}
        </Link>
      </StatusTemplate>
    </StackTemplate>
  );
}
