import HomeClient from "@/components/landing/HomeClient";
import { HomeJsonLd } from "@/components/seo/JsonLd";

export default function HomePage() {
  return (
    <>
      <HomeJsonLd />
      <HomeClient />
    </>
  );
}
