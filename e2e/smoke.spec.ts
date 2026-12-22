import { expect, test, type Page } from "@playwright/test";

const dial = (page: Page) => page.getByRole("img", { name: /^Dial/ }).first();

test("the home page loads with the dial and the reading form", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: /Dial set to/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /reading/i }).first()).toBeVisible();
});

test("the dial follows a name as it is typed, then shows its six numbers and sums", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Full name at birth").fill("Thomas John Hancock");
  await expect(dial(page)).toHaveAccessibleName("Dial tracing a name. Its letters sum to 70 so far.");
  await page.getByLabel("Date of birth").fill("1990-05-15");
  await page.keyboard.press("Enter");
  await expect(dial(page)).toHaveAccessibleName(/Life Path 3, Expression 7, Soul Urge 2, Personality 5, Birthday 6, Maturity 1/);
  await expect(page.locator(".sums")).toContainText("= 70 → 7");
  await expect(page.locator(".sums")).toContainText("5 + 6 + 1 = 12 → 3");
});

test("a reading set on the home page opens in full, and its name and date go nowhere", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (r) => sent.push(decodeURIComponent(r.url()) + (r.postData() ?? "")));
  await page.goto("/");
  await page.getByLabel("Full name at birth").fill("Thomas John Hancock");
  await page.getByLabel("Date of birth").fill("1990-05-15");
  await page.keyboard.press("Enter");
  await page.getByRole("link", { name: "Open your full reading" }).click();
  await expect(page).toHaveURL("/reading");
  await expect(page.getByRole("heading", { name: "The Communicator" }).first()).toBeInViewport();
  for (const part of ["Core numbers", "Karmic signature", "Chaldean name vibration", "Tarot birth card", "Your forecast"]) {
    await expect(page.getByRole("heading", { name: part, exact: true })).toBeVisible();
  }
  expect(sent.filter((s) => /hancock|1990/i.test(s))).toEqual([]);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("the home form is reachable without scrolling", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Set the dial" })).toBeInViewport({ ratio: 1 });
  });

  test("every calculator brings its answer into view", async ({ page }) => {
    await page.goto("/reading");
    await page.getByLabel("Full birth name").fill("Thomas John Hancock");
    await page.getByLabel("Date of birth").fill("1990-05-15");
    await page.getByRole("button", { name: "Cast reading" }).tap();
    await expect(page.getByRole("heading", { name: "The Communicator" }).first()).toBeInViewport();

    await page.goto("/compatibility");
    await page.getByLabel("Date of birth").first().fill("1990-05-15");
    await page.getByLabel("Date of birth").last().fill("1988-11-28");
    await page.getByRole("button", { name: "Reveal compatibility" }).tap();
    await expect(page.getByText(/^Harmony between/)).toBeInViewport();

    await page.goto("/forecast");
    await page.getByLabel("Your date of birth").fill("1990-05-15");
    await page.getByRole("button", { name: "Reveal cycles" }).tap();
    await expect(page.getByRole("heading", { name: "Personal cycles" })).toBeInViewport();

    await page.goto("/angel-numbers");
    await page.getByRole("button", { name: "444", exact: true }).tap();
    await expect(page).toHaveURL(/n=444/);
    await expect(page.getByRole("heading", { name: "Angelic Protection & Foundation" }).first()).toBeInViewport();
  });

  test("Escape closes the menu and gives focus back to its button", async ({ page }) => {
    await page.goto("/numbers/7");
    const toggle = page.getByRole("button", { name: "Toggle menu" });
    await toggle.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
  });

  test("no page is wider than the screen", async ({ page }) => {
    for (const path of ["/", "/reading", "/compatibility", "/forecast", "/angel-numbers?n=1234", "/numbers", "/numbers/22", "/about"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
    }
  });
});

test("a missing birth date is named, focused and announced", async ({ page }) => {
  await page.goto("/reading");
  await page.getByLabel("Full birth name").fill("Ada Byron");
  await page.getByRole("button", { name: "Cast reading" }).click();
  await expect(page.getByLabel("Date of birth")).toBeFocused();
  await expect(page.getByLabel("Date of birth")).toHaveAccessibleDescription("Please enter your date of birth.");
});
