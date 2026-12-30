import { expect, test } from "./fixtures";

test("a signed-in player saves a score and appears on the leaderboard", async ({
  page,
}) => {
  const { E2E_EMAIL, E2E_PASSWORD, E2E_USERNAME } = process.env;
  const username = E2E_USERNAME!;

  // Not on the leaderboard yet
  await page.goto("/game/tetris");
  const leaderboard = page.locator(".leaderboard");
  await expect(leaderboard).toBeVisible();
  await expect(leaderboard).not.toContainText(username);

  await page.goto("/login?next=/player/tetris");
  await page.getByLabel("Email").fill(E2E_EMAIL!);
  await page.getByLabel("Password").fill(E2E_PASSWORD!);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/player/tetris");

  await page.getByRole("button", { name: "END", exact: true }).click();
  await expect(page.getByText(`SAVING AS ${username}`)).toBeVisible();
  await page.getByRole("button", { name: "SAVE SCORE" }).click();
  await expect(page.getByText("SCORE SAVED_")).toBeVisible();

  await page.goto("/game/tetris");
  await expect(leaderboard).toContainText(username);
});
