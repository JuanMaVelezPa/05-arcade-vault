import { SHARE_IMAGE_SIZE, shareImage } from "@/lib/share-image";
import { SITE_IMAGE, SITE_NAME } from "@/lib/site";

export const alt = SITE_IMAGE.alt;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareImage({
    kicker: "INSERT COIN",
    title: SITE_NAME.toUpperCase(),
    tagline: "Free retro games in your browser.",
    color: "cyan",
  });
}
