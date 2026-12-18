import { Link } from "@/components/atoms/Link";
import { RegionCvmList } from "@/components/organisms/cvm/RegionCvmList";
import { RegionMapPreview } from "@/components/organisms/cvm/RegionMapPreview";
import { getRegionCenter, REGIONS } from "@/lib/shared/regions";
import { fetchFromApi } from "@/lib/server/api/client";
import { BASE_URL, buildPageMetadata } from "@/lib/server/seo";
import { Cvm } from "@/lib/shared/types/cvm";
import { Page } from "@/lib/shared/types/pagination";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Map as MapIcon } from "lucide-react";

type Props = {
  params: Promise<{ locale: string; region: string }>;
  searchParams: Promise<{ page: string }>;
};

function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { locale, region: regionSlug } = await params;
  const { page } = await searchParams;

  const region = REGIONS.find((r) => r.slug === decodeSlug(regionSlug));

  if (!region) notFound();

  const isPaginated = Number(page ?? "1") > 1;

  return buildPageMetadata({
    locale,
    namespace: "CvmRegionPage",
    path: `/cvms/region/${encodeURIComponent(region.slug)}`,
    values: { region: region.name },
    withDescription: true,
    robots: {
      index: !isPaginated,
      follow: true,
    },
  });
}

export const dynamic = "force-dynamic";

export default async function CvmRegionPage({ params }: Props) {
  const { region: regionSlug, locale } = await params;

  setRequestLocale(locale);

  const t = await getTranslations("CvmRegionPage");

  const region = REGIONS.find(
    (region) => region.slug === decodeSlug(regionSlug),
  );

  if (!region) {
    notFound();
  }

  const center = getRegionCenter(region);
  const mapHref = `/map?lat=${center.latitude.toFixed(5)}&lng=${center.longitude.toFixed(5)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("meta.title", { region: region.name }),
    url: `${BASE_URL}/${locale}/cvms/region/${encodeURIComponent(region.slug)}`,
    inLanguage: locale,
    about: {
      "@type": "Place",
      name: `Region ${region.name}`,
    },
  };

  const data = await fetchFromApi<Page<Cvm>>("cvms", {
    searchParams: new URLSearchParams({
      page: "0",
      filter: `bbox=="${region.bbox.bottomLeft},${region.bbox.topRight}"`,
    }),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <section className="mx-auto grid w-full max-w-[80rem] items-center gap-10 px-6 py-12 sm:py-16 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <div className="flex flex-col items-start gap-6">
          <h1 className="my-0 text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl dark:text-white">
            {t("headline", { region: region.name })}
          </h1>
          <p className="my-0 leading-relaxed text-slate-600 dark:text-slate-300">
            {t.rich("description", {
              region: region.name,
              amount: data.info.totalElements,
              br: () => <br />,
            })}
          </p>
          <Link
            href={mapHref}
            className="flex w-fit items-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-semibold !text-white transition-colors hover:bg-green-700 hover:no-underline"
          >
            <MapIcon className="h-5 w-5" aria-hidden="true" />
            {t("openMap")}
          </Link>
        </div>
        <RegionMapPreview region={region} href={mapHref} />
      </section>
      <section className="bg-slate-50 dark:bg-slate-900/50">
        <div className="mx-auto w-full max-w-[80rem] px-6 py-12 sm:py-16">
          {/* Reads the page from the query string, which opts it out of
              prerendering. Isolated so the headline, the count and the
              structured data above still render on the server. */}
          <Suspense>
            <RegionCvmList region={region} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
