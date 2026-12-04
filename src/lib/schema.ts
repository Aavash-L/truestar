import { siteConfig } from "@/data/siteConfig";
import { towns } from "@/data/towns";
import type { Service, SubService } from "@/data/services";
import type { Town } from "@/data/towns";
import { newYork } from "@/data/newYork";

const BUSINESS_ID = `${siteConfig.url}/#business`;

/** NJ counties come from the town pages we actually serve; NY counties join only once the NY page is published. */
const NJ_COUNTIES = [...new Set(towns.map((t) => t.county))];
export function businessAreaServed() {
  return [
    ...NJ_COUNTIES.map((c) => ({ "@type": "AdministrativeArea", name: `${c} County, New Jersey` })),
    ...(newYork.published ? newYork.counties.map((c) => ({ "@type": "AdministrativeArea", name: `${c.name} County, New York` })) : []),
  ];
}
const providerRef = { "@type": "LocalBusiness", "@id": BUSINESS_ID, name: siteConfig.name, url: siteConfig.url };

export function buildLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: siteConfig.name,
    url: siteConfig.url,
    telephone: siteConfig.phone.raw,
    email: siteConfig.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.state,
      postalCode: siteConfig.address.zip,
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.geo.lat,
      longitude: siteConfig.geo.lng,
    },
    openingHoursSpecification: siteConfig.hours.schema.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.day,
      opens: h.open,
      closes: h.close,
    })),
    priceRange: siteConfig.priceRange,
    // No aggregateRating: the 5.0 / 48 figure comes from Google reviews, and Google doesn't allow a
    // business to mark up reviews collected on another site. The rating stays visible on the page.
    areaServed: businessAreaServed(),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Contracting Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Demolition",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Asbestos Removal & Abatement",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Mold Remediation",
          },
        },
      ],
    },
  };
}

export function buildServiceSchema(service: Service, town?: Town) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.name,
    provider: providerRef,
    areaServed: town
      ? {
          "@type": "Place",
          name: `${town.name}, NJ`,
          geo: {
            "@type": "GeoCoordinates",
            latitude: town.lat,
            longitude: town.lng,
          },
          ...(town.zipCodes.length > 0 && {
            postalCode: town.zipCodes.join(", "),
          }),
        }
      : businessAreaServed(),
    description: service.shortDescription,
    url: town
      ? `${siteConfig.url}/service-areas/${town.slug}/${service.slug}`
      : `${siteConfig.url}/services/${service.slug}`,
  };
}

export function buildFaqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildSubServiceSchema(sub: SubService) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: sub.name,
    serviceType: sub.name,
    provider: providerRef,
    description: sub.longDescription,
    areaServed: towns.map((t) => ({
      "@type": "Place",
      name: `${t.name}, NJ`,
    })),
    url: `${siteConfig.url}/services/${sub.parentSlug}/${sub.slug}`,
  };
}

export function buildBreadcrumbSchema(
  crumbs: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: `${siteConfig.url}${crumb.url}`,
    })),
  };
}
