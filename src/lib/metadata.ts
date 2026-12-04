import type { Metadata } from "next";
import { siteConfig } from "@/data/siteConfig";

type PageMetaInput = {
  /** Page title without the business name; the layout template appends " | True Star Contracting LLC". */
  title: string;
  description: string;
  /** Path of this page, e.g. "/gallery". Used for the canonical URL and og:url. */
  path: string;
  /** Use the title as-is (no template suffix), e.g. for the homepage. */
  absolute?: boolean;
  images?: NonNullable<Metadata["openGraph"]>["images"];
  robots?: Metadata["robots"];
};

/** Title, description, canonical and Open Graph tags that all point at this page's own URL. */
export function pageMetadata({ title, description, path, absolute, images, robots }: PageMetaInput): Metadata {
  const fullTitle = absolute ? title : `${title} | ${siteConfig.name}`;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: siteConfig.name,
      url: path,
      title: fullTitle,
      description,
      ...(images ? { images } : {}),
    },
    ...(robots ? { robots } : {}),
  };
}
