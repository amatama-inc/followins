import type { Metadata } from "next";
import { OG_IMAGE_ALT, SITE_NAME, SITE_URL } from "@/lib/seo";

const title = "Kebijakan Privasi (Privacy Policy)";
const description =
  "Pelajari bagaimana Followins melindungi data Instagram Anda dengan pemrosesan 100% client-side di browser tanpa pernah mengirim file ZIP ke server.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: `${title} | ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/privacy`,
    siteName: SITE_NAME,
    locale: "id_ID",
    alternateLocale: ["en_US"],
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: OG_IMAGE_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [
      {
        url: "/twitter-image",
        width: 1200,
        height: 630,
        alt: OG_IMAGE_ALT,
      },
    ],
  },
};

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
