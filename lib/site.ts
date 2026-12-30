import type { Metadata } from "next";

// The one public address of the site; canonical and share URLs always use it
export const SITE_URL = "https://arcade-vault.jotaeme.dev";
export const SITE_NAME = "Arcade Vault";
export const SITE_DESCRIPTION =
  "Play retro arcade games free in your browser and compete for the top score on each leaderboard.";

// app/opengraph-image.tsx
export const SITE_IMAGE = {
  url: "/opengraph-image",
  width: 1200, // the size that social networks and chat apps expect
  height: 630,
  type: "image/png",
  alt: `${SITE_NAME}: retro games in your browser`,
};

// Metadata of an indexable page. Next.js replaces the whole `openGraph` object
// of the layout when a page sets its own, so every field is repeated here.
// Twitter copies the title, description and image from Open Graph.
export function pageMetadata({
  title,
  description,
  path,
  siteImage = false,
}: {
  title?: string; // omit it on the home page
  description: string;
  path: string;
  siteImage?: boolean; // for pages without their own opengraph-image file
}): Metadata {
  const fullTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      title: fullTitle,
      description,
      url: path,
      ...(siteImage && { images: [SITE_IMAGE] }),
    },
  };
}

// Pages that must stay out of search results. They are not blocked in
// robots.txt, because a crawler has to open the page to read this.
export const NO_INDEX: Metadata["robots"] = { index: false, follow: true };
