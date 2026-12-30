import type { Page } from "@playwright/test";

import { SITE_URL } from "@/lib/site";

import { expect, test } from "./fixtures";

const GAMES = ["asteroids", "tetris", "arkanoid", "snake", "frogger"];
const PUBLIC_PAGES = [
  "/",
  "/games",
  "/hall-of-fame",
  "/about",
  ...GAMES.map((id) => `/game/${id}`),
];

const content = (page: Page, selector: string) =>
  page.locator(selector).getAttribute("content");

for (const path of PUBLIC_PAGES) {
  test(`${path} has share metadata and an image`, async ({ page, request }) => {
    await page.goto(path);

    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    expect(new URL(canonical!).href).toBe(new URL(path, SITE_URL).href);
    expect(await content(page, 'meta[property="og:title"]')).toBe(
      await page.title(),
    );
    expect(await content(page, 'meta[property="og:description"]')).toBe(
      await content(page, 'meta[name="description"]'),
    );
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

    // The URL points to the public site; ask the server under test for the file
    const image = new URL(
      (await content(page, 'meta[property="og:image"]')) ?? "",
    );
    expect(image.origin).toBe(SITE_URL);
    expect(image.pathname).toBe(
      path.startsWith("/game/")
        ? `${path}/opengraph-image`
        : "/opengraph-image",
    );
    const response = await request.get(image.pathname + image.search);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
    // A PNG stores its width and height at bytes 16 and 20
    const png = await response.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
}

for (const path of [
  "/login",
  "/signup",
  "/forgot-password",
  "/player/tetris",
]) {
  test(`${path} stays out of search results`, async ({ page }) => {
    await page.goto(path);
    expect(await content(page, 'meta[name="robots"]')).toContain("noindex");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });
}

test("the sitemap lists only the public pages and published games", async ({
  request,
}) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  expect(urls.sort()).toEqual(
    PUBLIC_PAGES.map((path) => new URL(path, SITE_URL).href).sort(),
  );
});

test("robots.txt allows crawling and points to the sitemap", async ({
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).not.toContain("Disallow");
  expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
});
