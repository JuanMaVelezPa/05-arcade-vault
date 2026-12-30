import GamesBrowser from "@/components/GamesBrowser";
import { getGames } from "@/lib/catalog";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Games",
  description:
    "Browse every game in the vault by category and start playing in seconds, with nothing to install.",
  path: "/games",
  siteImage: true,
});

export default async function GamesPage() {
  const games = await getGames();
  return <GamesBrowser games={games} />;
}
