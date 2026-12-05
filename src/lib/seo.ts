export const SITE_NAME = "Followins";
export const ORGANIZATION_NAME = "Amatama.inc";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  "https://followins.amatama-inc.workers.dev";

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export const DEFAULT_TITLE =
  "Followins: Cek Unfollower Instagram Tanpa Login & Aman";

export const DEFAULT_DESCRIPTION =
  "Lacak siapa yang unfollow Instagram Anda tanpa login dan tanpa password. 100% client-side, aman dari banned, lengkap dengan grafik dan ekspor PDF.";

export const OG_IMAGE_ALT =
  "Followins: Privacy-First Instagram Unfollower Tracker (100% Client-Side, Tanpa Login)";

export const SEO_KEYWORDS = [
  "cek unfollower Instagram",
  "unfollowers Instagram tanpa login",
  "Instagram unfollower tracker",
  "lacak unfollow IG aman",
  "privacy-first Instagram analytics",
  "client-side Instagram tracker",
  "cek yang tidak follback IG",
  "who unfollowed me on Instagram",
  "track Instagram followers without password",
  "safe Instagram unfollower checker",
  "Instagram mutuals and fans tracker",
  "Instagram ZIP data analyzer",
  "ekspor PDF unfollower Instagram",
  "Followins",
];
