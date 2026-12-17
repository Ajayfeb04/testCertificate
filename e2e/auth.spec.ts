import { expect, test } from "@playwright/test";

test.describe("Authentication & Protected Routes", () => {
  test("redirects unauthenticated visitors from /dashboard to /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: /Sign in to PulseDesk AI/i })).toBeVisible();
  });

  test("allows signing in with the Demo Account and displays dashboard KPIs", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /Sign in with Demo Account/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: /Welcome back/i })).toBeVisible();
    await expect(page.getByText("Active Queue")).toBeVisible();
    await expect(page.getByText("7-Day Ticket Volume")).toBeVisible();
  });
});
