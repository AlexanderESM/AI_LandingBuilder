import { expect, test } from "@playwright/test";

test("generates a landing and exports HTML", async ({ page }) => {
  await page.goto("/");

  const promptField = page.getByLabel(/business description/i);
  await promptField.fill(
    "Landing page for a neighborhood coffee shop in Amsterdam with mobile ordering and cozy branding."
  );

  await page.getByRole("button", { name: /generate landing/i }).click();

  await expect(page.getByRole("heading", { name: "Hero" })).toBeVisible();
  await expect(page.getByTitle(/landing preview/i)).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /export html/i }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toContain("ai-generated-landing.html");
});
