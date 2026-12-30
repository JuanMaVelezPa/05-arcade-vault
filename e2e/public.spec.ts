import { expect, test } from "./fixtures";

const PAGES = [
  "/",
  "/games",
  "/hall-of-fame",
  "/about",
  "/login",
  "/signup",
] as const;

const GAMES = ["asteroids", "tetris", "arkanoid", "snake", "frogger"] as const;

for (const path of PAGES) {
  test(`${path} loads`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading").first()).toBeVisible();
  });
}

for (const game of GAMES) {
  test(`${game} starts and ends`, async ({ page }) => {
    const response = await page.goto(`/player/${game}`);
    expect(response?.status()).toBe(200);
    // Only real engines draw on a canvas; the fallback arena has none
    await expect(page.locator(".crt-screen canvas")).toBeVisible();

    await page.getByRole("button", { name: "END", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "GAME OVER" }),
    ).toBeVisible();
    // Signed out: the score cannot be saved
    await expect(page.getByText("SIGN IN TO SAVE YOUR SCORE")).toBeVisible();
    await expect(page.getByRole("button", { name: "SAVE SCORE" })).toBeHidden();
  });
}
