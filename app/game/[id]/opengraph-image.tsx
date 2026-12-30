import { notFound } from "next/navigation";

import { getGame } from "@/lib/catalog";
import { SHARE_IMAGE_SIZE, shareImage } from "@/lib/share-image";
import { SITE_NAME } from "@/lib/site";

export const alt = "Arcade Vault game title card";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const game = await getGame(id);
  if (!game) notFound();
  return shareImage({
    kicker: SITE_NAME.toUpperCase(),
    title: game.title,
    tagline: game.short,
    color: game.color,
  });
}
