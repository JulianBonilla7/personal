import { test, expect } from "@playwright/test";

test.describe("Smoke tests", () => {
  test("home page renders", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Julian Bonilla");
    await expect(page.getByText("Welcome to my page!")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Get in touch!" })
    ).toBeVisible();
  });

  test("/about route renders", async ({ page }) => {
    await page.goto("/about");
    await expect(
      page.getByRole("heading", { name: "More about me" })
    ).toBeVisible();
  });

  test("/contact route renders", async ({ page }) => {
    await page.goto("/contact");
    await expect(
      page.getByRole("heading", { name: "Let's talk" })
    ).toBeVisible();
  });

  test("/nonexistent shows 404 page", async ({ page }) => {
    await page.goto("/nonexistent");
    await expect(
      page.getByText("These aren't the bits you're looking for")
    ).toBeVisible();
  });

  test("locale switch EN → ES → PT and back to EN", async ({ page }) => {
    await page.goto("/");

    // The locale switcher is always visible in the navbar-end on desktop.
    // Use the stable id rather than the translated label text.
    const select = page.locator("#language-select");

    // Switch to ES
    await select.selectOption("es");
    await expect(page.getByText("¡Bienvenidos a mi página!")).toBeVisible();

    // Switch to PT
    await select.selectOption("pt");
    await expect(page.getByText("Bem-vindos à minha página!")).toBeVisible();

    // Switch back to EN
    await select.selectOption("en");
    await expect(page.getByText("Welcome to my page!")).toBeVisible();
  });

  test("collapsible section on About expands and collapses", async ({
    page,
  }) => {
    await page.goto("/about");

    const toggle = page.getByRole("button", { name: /show more/i });
    await expect(toggle).toBeVisible();

    // Expand
    await toggle.click();
    await expect(
      page.getByRole("button", { name: /show less/i })
    ).toBeVisible();

    // Collapse
    await page.getByRole("button", { name: /show less/i }).click();
    await expect(
      page.getByRole("button", { name: /show more/i })
    ).toBeVisible();
  });

  test("contact form advances through all 4 steps", async ({ page }) => {
    await page.goto("/contact");

    const currentInput = () => page.locator("li.current input");

    // Step 1 — subject
    await expect(page.getByText("What can I help you with?")).toBeVisible();
    await currentInput().fill("Test subject");
    await page.locator("button.next").click();

    // Step 2 — details
    await expect(page.getByText("Add more details...")).toBeVisible();
    await currentInput().fill("Test details");
    await page.locator("button.next").click();

    // Step 3 — name
    await expect(page.getByText("Your name")).toBeVisible();
    await currentInput().fill("Test User");
    await page.locator("button.next").click();

    // Step 4 — email (do not submit — would hit live Formspree endpoint)
    await expect(page.getByText("Your email")).toBeVisible();
    await currentInput().fill("test@example.com");
  });
});
