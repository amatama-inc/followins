import type { Metadata } from "next";
import { OG_IMAGE_ALT, SITE_NAME, SITE_URL } from "@/lib/seo";

const title = "Syarat & Ketentuan (Terms & Conditions)";
const description =
  "Baca syarat dan ketentuan penggunaan layanan Followins, lisensi Premium, kebijakan refund, serta batasan tanggung jawab analitik Instagram client-side.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: `${title} | ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/terms`,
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

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
