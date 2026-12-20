import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import {
  Coins,
  RefreshCw,
  HeartHandshake,
  MonitorSmartphone,
  Trophy,
} from "lucide-react";
import { Link } from "@/components/atoms/Link";
import { FaqItem } from "@/components/molecules/FaqItem";
import { Leaderboard } from "@/components/organisms/Leaderboard";
import { HomeHero } from "@/components/molecules/HomeHero";
import { getTopRegionsGeoBalanced, REGIONS } from "@/lib/shared/regions";
import { BASE_URL } from "@/lib/server/seo";
import { DonateButton } from "@/components/molecules/DonateButton";
import { PhoneMockup } from "@/components/molecules/PhoneMockup";

interface FeatureItemProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

function FeatureItem({ title, description, icon: Icon }: FeatureItemProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-400">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="my-0 text-base font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}

interface SectionHeaderProps {
  title: string;
  eyebrow?: string;
  children?: React.ReactNode;
}

function SectionHeader({ title, eyebrow, children }: SectionHeaderProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      {eyebrow && (
        <p className="my-0 text-sm font-semibold text-green-700 dark:text-green-400">
          {eyebrow}
        </p>
      )}
      <h2 className="my-0 text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl dark:text-white">
        {title}
      </h2>
      {children && (
        <p className="my-0 leading-relaxed text-slate-600 dark:text-slate-300">
          {children}
        </p>
      )}
    </div>
  );
}

interface ShowcaseCardProps {
  title: string;
  description: string;
  screenshot: string;
}

/**
 * The stage is shorter than the phone, so the frame runs out at the bottom:
 * a full portrait phone per card would make the section several screens tall.
 */
function ShowcaseCard({ title, description, screenshot }: ShowcaseCardProps) {
  return (
    <div className="flex w-[80%] max-w-sm shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-slate-200 md:w-auto md:max-w-none dark:border-slate-700">
      <div
        aria-hidden="true"
        className="flex h-[20rem] justify-center overflow-hidden bg-green-50 px-6 pt-8 dark:bg-green-900/20"
      >
        <PhoneMockup
          lightSrc={`/images/mockup/${screenshot}-light.png`}
          darkSrc={`/images/mockup/${screenshot}-dark.png`}
          sizes="11rem"
          className="h-fit w-44 shrink-0"
        />
      </div>
      <div className="flex flex-col gap-2 p-6">
        <h3 className="my-0 text-lg font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>
        <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

const sectionInner = "mx-auto w-full max-w-[80rem] px-6 py-16 sm:py-20";

function HomeContent() {
  const t = useTranslations("HomePage");

  const features = useMemo(() => {
    return [
      {
        title: t("features.items.simple.title"),
        description: t("features.items.simple.description"),
        icon: Coins,
      },
      {
        title: t("features.items.current.title"),
        description: t("features.items.current.description"),
        icon: RefreshCw,
      },
      {
        title: t("features.items.community.title"),
        description: t("features.items.community.description"),
        icon: HeartHandshake,
      },
      {
        title: t("features.items.device.title"),
        description: t("features.items.device.description"),
        icon: MonitorSmartphone,
      },
    ];
  }, [t]);

  const showcase = useMemo(() => {
    return [
      {
        title: t("showcase.items.rate.title"),
        description: t("showcase.items.rate.description"),
        screenshot: "cvm",
      },
      {
        title: t("showcase.items.karma.title"),
        description: t("showcase.items.karma.description"),
        screenshot: "karma",
      },
      {
        title: t("showcase.items.identity.title"),
        description: t("showcase.items.identity.description"),
        screenshot: "identity",
      },
    ];
  }, [t]);

  const TOP_REGIONS = getTopRegionsGeoBalanced(REGIONS, 8);

  const faqItemsJsonLd = Array.from({ length: 11 }, (_, i) => {
    const key = `faq.items.${i + 1}.answer`;
    const text = t.markup(key, {
      br: () => "\n",
      link: (chunks) => chunks,
      link1: (chunks) => chunks,
      link2: (chunks) => chunks,
    });

    return {
      "@type": "Question",
      name: t(`faq.items.${i + 1}.question`),
      acceptedAnswer: {
        "@type": "Answer",
        text,
      },
    };
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Kippenstummel",
        url: BASE_URL,
        description: t("meta.description"),
        inLanguage: ["de", "en"],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqItemsJsonLd,
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HomeHero slogan={t("slogan")} description={t("heroDescription")} />
      <section>
        <div className={sectionInner}>
          <SectionHeader
            eyebrow={t("features.slogan")}
            title={t("features.title")}
          >
            {t("features.description")}
          </SectionHeader>
          <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <FeatureItem
                key={feature.title}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
              />
            ))}
          </div>
          <p className="mt-12 mb-0 border-t border-slate-200 pt-6 text-xs leading-relaxed text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {t.rich("banner.description", {
              link1: (chunks) => (
                <Link
                  target="_blank"
                  href="https://www.rauchfrei-info.de"
                  className="text-green-600 hover:underline dark:text-green-400"
                >
                  {chunks}
                </Link>
              ),
              link2: (chunks) => (
                <Link
                  target="_blank"
                  href="tel:08008313131"
                  className="text-green-600 hover:underline dark:text-green-400"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </div>
      </section>
      <section>
        <div className={`${sectionInner} pt-0 sm:pt-0`}>
          <SectionHeader
            eyebrow={t("showcase.slogan")}
            title={t("showcase.title")}
          >
            {t("showcase.description")}
          </SectionHeader>
          <div className="scrollbar-hide -mx-6 mt-12 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
            {showcase.map((item) => (
              <ShowcaseCard
                key={item.screenshot}
                title={item.title}
                description={item.description}
                screenshot={item.screenshot}
              />
            ))}
          </div>
        </div>
      </section>
      <section className="bg-slate-50 dark:bg-slate-900/50">
        <div
          className={`${sectionInner} grid items-start gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16`}
        >
          <div className="flex flex-col items-start gap-8">
            <SectionHeader title={t("leaderboard.title")}>
              {t("leaderboard.description")}
            </SectionHeader>
            <Link
              href="/leaderboard"
              className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium !text-slate-700 transition hover:bg-slate-50 hover:no-underline dark:border-slate-700 dark:bg-slate-900 dark:!text-slate-200 dark:hover:bg-slate-800"
            >
              <Trophy className="h-4 w-4" />
              {t("leaderboard.completeList")}
            </Link>
          </div>
          <Leaderboard />
        </div>
      </section>
      <section className="bg-[#5bc15c] dark:bg-[#267528]">
        <div className="mx-auto flex w-full max-w-[80rem] flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center">
          <p className="my-0 max-w-2xl text-lg leading-relaxed font-medium text-white">
            {t("support.description")}
          </p>
          <DonateButton />
        </div>
      </section>
      <section className="text-slate-800 dark:text-white">
        <div
          className={`${sectionInner} grid items-start gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16`}
        >
          <div>
            <SectionHeader title={t("faq.title")}>
              {t.rich("faq.description", {
                link: (chunks) => (
                  <Link href="mailto:info@mueller-constantin.de">{chunks}</Link>
                ),
              })}
            </SectionHeader>
          </div>
          <div className="flex flex-col gap-3">
            <FaqItem
              id="faq-1"
              question={t("faq.items.1.question")}
              answer={t("faq.items.1.answer")}
            />
            <FaqItem
              id="faq-2"
              question={t("faq.items.2.question")}
              answer={t("faq.items.2.answer")}
            />
            <FaqItem
              id="faq-3"
              question={t("faq.items.3.question")}
              answer={t("faq.items.3.answer")}
            />
            <FaqItem
              id="faq-4"
              question={t("faq.items.4.question")}
              answer={t("faq.items.4.answer")}
            />
            <FaqItem
              id="faq-5"
              question={t("faq.items.5.question")}
              answer={t("faq.items.5.answer")}
            />
            <FaqItem
              id="faq-6"
              question={t("faq.items.6.question")}
              answer={t.rich("faq.items.6.answer", {
                link1: (chunks) => (
                  <Link target="_blank" href="https://rauchfrei-info.de">
                    {chunks}
                  </Link>
                ),
                link2: (chunks) => (
                  <Link target="_blank" href="https://www.dhs.de/">
                    {chunks}
                  </Link>
                ),
              })}
            />
            <FaqItem
              id="faq-7"
              question={t("faq.items.7.question")}
              answer={t("faq.items.7.answer")}
            />
            <FaqItem
              id="faq-8"
              question={t("faq.items.8.question")}
              answer={t("faq.items.8.answer")}
            />
            <FaqItem
              id="faq-9"
              question={t("faq.items.9.question")}
              answer={t.rich("faq.items.9.answer", {
                link: (chunks) => (
                  <Link
                    target="_blank"
                    href="https://ko-fi.com/muellerconstantin/tip"
                  >
                    {chunks}
                  </Link>
                ),
                br: () => <br />,
              })}
            />
            <FaqItem
              id="faq-10"
              question={t("faq.items.10.question")}
              answer={t("faq.items.10.answer")}
            />
            <FaqItem
              id="faq-11"
              question={t("faq.items.11.question")}
              answer={t("faq.items.11.answer")}
            />
          </div>
        </div>
      </section>
      <section className="bg-slate-50 dark:bg-slate-900/50">
        <div className={sectionInner}>
          <SectionHeader title={t("regions.title")} />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {TOP_REGIONS.map((region) => (
              <Link
                key={region.slug}
                href={`/cvms/region/${region.slug}`}
                className="truncate rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-sm font-medium !text-slate-700 transition hover:border-green-600 hover:!text-green-700 hover:no-underline dark:border-slate-700 dark:bg-slate-900 dark:!text-slate-200 dark:hover:border-green-500 dark:hover:!text-green-400"
              >
                {region.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Without `setRequestLocale` next-intl resolves the locale from the request
 * headers, which opts the route out of static rendering. The content sits in
 * its own component because it uses hooks, which an async component cannot.
 */
export default async function Home({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  setRequestLocale(locale);

  return <HomeContent />;
}
