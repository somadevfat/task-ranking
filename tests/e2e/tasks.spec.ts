import { test, expect } from "@playwright/test";

test("has player stats and tasks", async ({ page }) => {
  await page.goto("/");

  // Expect title
  await expect(page.locator("h1")).toHaveText("Player Stats");

  // Verify seed data tasks are present
  await expect(page.getByText("バナナと鶏胸肉の買い出しに行く")).toBeVisible();
  await expect(
    page.getByText("コーヒーを淹れて25分間の集中作業"),
  ).toBeVisible();
  await expect(
    page.getByText("『たった一人の熱狂』を1章読み進める"),
  ).toBeVisible();

  // Test completing a task
  const taskRow = page
    .locator("li")
    .filter({ hasText: "バナナと鶏胸肉の買い出しに行く" });
  const completeButton = taskRow.getByRole("button", { name: "Complete" });

  // If the test has run multiple times, it might already be DONE.
  // We click only if it's available.
  if (await completeButton.isVisible()) {
    await completeButton.click();
    await expect(taskRow.getByText("DONE")).toBeVisible();
  } else {
    await expect(taskRow.getByText("DONE")).toBeVisible();
  }
});
