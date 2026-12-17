import { expect, test } from "@playwright/test";

test.describe("Tickets CRUD, AI Triage & Copilot Workflows", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /Sign in with Demo Account/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("creates a new ticket, filters it, runs AI Triage, and deletes it", async ({ page }) => {
    const uniqueTitle = `E2E Invoice Webhook Bug ${Date.now()}`;

    await page.getByRole("link", { name: "Tickets", exact: true }).click();
    await expect(page).toHaveURL(/\/tickets/);

    await page.getByRole("button", { name: /New Ticket/i }).click();
    await page.getByLabel("Subject").fill(uniqueTitle);
    await page.getByLabel("Customer Name").fill("Test Evaluator");
    await page.getByLabel("Customer Email").fill("evaluator@example.com");
    await page
      .getByLabel("Description")
      .fill("Customer reports broken webhook signature on billing invoice events.");
    await page.getByRole("button", { name: /Create Ticket/i }).click();

    await expect(page.getByRole("link", { name: uniqueTitle })).toBeVisible();

    await page.getByRole("link", { name: uniqueTitle }).click();
    await expect(page.getByRole("heading", { name: uniqueTitle })).toBeVisible();

    await page.getByRole("button", { name: /Run AI Triage/i }).click();
    await expect(page.locator("#ai-draft-reply")).not.toHaveValue("", { timeout: 15_000 });

    await page.getByRole("link", { name: /Back to Tickets/i }).click();
    await page.getByLabel("Search tickets").fill(uniqueTitle);
    await expect(page.getByText(/Showing 1 of 1 tickets/i)).toBeVisible();
    await expect(page.getByRole("link", { name: uniqueTitle })).toBeVisible();

    await page.getByRole("button", { name: `Delete ${uniqueTitle}` }).click();
    await expect(page.getByText("No matching tickets found")).toBeVisible();
  });

  test("streams an AI Copilot response on /ai-copilot", async ({ page }) => {
    await page.getByRole("link", { name: "AI Copilot", exact: true }).click();
    await expect(page).toHaveURL(/\/ai-copilot/);

    const promptInput = page.getByLabel("Message AI Copilot");
    await promptInput.fill("Give me a quick sentiment summary");
    await page.getByRole("button", { name: /Send/i }).click();

    await expect(page.getByText("Workspace Support Pulse").first()).toBeVisible({ timeout: 15_000 });
  });
});
