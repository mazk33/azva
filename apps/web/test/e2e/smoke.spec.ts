import { expect, test } from "@playwright/test";

test("renders the PRIZM foundation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "PRIZM" })).toBeVisible();
});
