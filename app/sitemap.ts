import type { MetadataRoute } from "next";

import { getGames } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

const PAGES = ["/", "/games", "/hall-of-fame", "/about"];

// Reads the catalog per request, so a newly published game appears by itself
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const games = await getGames();
  return [...PAGES, ...games.map((game) => `/game/${game.id}`)].map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}
