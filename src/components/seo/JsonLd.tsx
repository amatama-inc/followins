import { dictionaries } from "@/i18n/dictionaries";
import {
  DEFAULT_DESCRIPTION,
  ORGANIZATION_NAME,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function SiteJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: ORGANIZATION_NAME,
        alternateName: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/logo.png`,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        inLanguage: ["id-ID", "en-US"],
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}

export function HomeJsonLd() {
  const idDict = dictionaries.id;
  const faqPairs = [
    { q: idDict.q1, a: idDict.a1 },
    { q: idDict.q2, a: idDict.a2 },
    { q: idDict.q3, a: idDict.a3 },
    { q: idDict.q4, a: idDict.a4 },
    { q: idDict.q5, a: idDict.a5 },
    { q: idDict.q6, a: idDict.a6 },
    { q: idDict.q7, a: idDict.a7 },
    { q: idDict.q8, a: idDict.a8 },
    { q: idDict.q9, a: idDict.a9 },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${SITE_URL}/#app`,
        name: SITE_NAME,
        url: SITE_URL,
        description: DEFAULT_DESCRIPTION,
        applicationCategory: "UtilitiesApplication",
        applicationSubCategory: "Social Media Analytics",
        operatingSystem: "Web Browser (Windows, macOS, Android, iOS)",
        browserRequirements: "Requires JavaScript. 100% client-side processing.",
        inLanguage: ["id-ID", "en-US"],
        isAccessibleForFree: true,
        image: `${SITE_URL}/opengraph-image`,
        screenshot: `${SITE_URL}/opengraph-image`,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        featureList: [
          "100% Client-Side ZIP data processing in browser",
          "No Instagram login or password required",
          "Unfollowers, Fans, Mutuals, and New Unfollowers detection",
          "Interactive follower growth and cohort analytics charts",
          "Offline local analysis history and multi-account switcher",
          "Client-side PDF analytics report export",
        ],
        offers: [
          {
            "@type": "Offer",
            name: "Basic (Free)",
            price: "0",
            priceCurrency: "IDR",
            availability: "https://schema.org/InStock",
          },
          {
            "@type": "Offer",
            name: "Premium (Personal)",
            price: "25000",
            priceCurrency: "IDR",
            availability: "https://schema.org/InStock",
          },
          {
            "@type": "Offer",
            name: "Premium+ (Pro)",
            price: "50000",
            priceCurrency: "IDR",
            availability: "https://schema.org/InStock",
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: faqPairs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
    />
  );
}
