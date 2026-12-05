import { createFollowinsOgImage, OG_IMAGE_SIZE } from "@/lib/ogImage";
import { OG_IMAGE_ALT } from "@/lib/seo";

export const alt = OG_IMAGE_ALT;
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return createFollowinsOgImage();
}
