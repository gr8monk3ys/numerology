import { expect, test, type Page } from "@playwright/test";

const dial = (page: Page) => page.getByRole("img", { name: /^Dial/ }).first();

test("the home page loads with the dial and the reading form", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: /Dial set to/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /reading/i }).first()).toBeVisible();
});

test("the dial follows a name as it is typed, then shows its six numbers and sums", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Set the dial" })).toBeEnabled();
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
  await expect(page.getByRole("button", { name: "Set the dial" })).toBeEnabled();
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

// The forms carry their own checks (noValidate), so each one has to hold the 1900 to 2099 bounds itself.
const OUT_OF_RANGE = "Please enter a birth year between 1900 and 2099.";

for (const { path, label, name, button, result } of [
  { path: "/", label: "Date of birth", name: "Full name at birth", button: "Set the dial", result: "Open your full reading" },
  { path: "/reading", label: "Date of birth", name: "Full birth name", button: "Cast reading", result: "Core numbers" },
  { path: "/forecast", label: "Your date of birth", name: null, button: "Reveal cycles", result: "Personal cycles" },
]) {
  test(`${path} refuses a birth year out of range`, async ({ page }) => {
    await page.goto(path);
    if (name) await page.getByLabel(name).fill("Thomas John Hancock");
    const date = page.getByLabel(label);
    for (const outside of ["0019-05-15", "1850-05-15"]) {
      await date.fill(outside);
      await page.getByRole("button", { name: button }).click();
      await expect(date).toBeFocused();
      await expect(date).toHaveAttribute("aria-invalid", "true");
      await expect(date).toHaveAccessibleDescription(OUT_OF_RANGE);
      await expect(page.getByText(result, { exact: true })).toHaveCount(0);
    }
  });
}

test("/compatibility says which date is out of range, and which is missing", async ({ page }) => {
  await page.goto("/compatibility");
  const [first, second] = [page.getByLabel("Date of birth").first(), page.getByLabel("Date of birth").last()];
  const submit = page.getByRole("button", { name: "Reveal compatibility" });
  await first.fill("1990-05-15");
  await second.fill("1899-05-15");
  await submit.click();
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute("aria-invalid", "true");
  await expect(second).toHaveAccessibleDescription(OUT_OF_RANGE);
  await expect(first).not.toHaveAttribute("aria-invalid");
  await expect(page.getByText(/^Harmony between/)).toHaveCount(0);

  await second.fill("");
  await submit.click();
  await expect(second).toHaveAccessibleDescription("Please enter both birth dates.");
  await expect(first).not.toHaveAttribute("aria-invalid");
});

test("the forecast page is served with the current year on its wheel", async ({ request }) => {
  const html = (await (await request.get("/forecast")).text()).replaceAll("<!-- -->", "");
  expect(html.match(/the nine years around (\d+)/)?.[1]).toBe(String(new Date().getFullYear()));
});

test("the bell button names what each ring is made of", async ({ page }) => {
  await page.goto("/");
  const rings = page.getByRole("group", { name: "Turn the clock to a number" });
  for (const [ring, sounds] of [
    ["Life Path", "this date"],
    ["Expression", "this name"],
    ["Soul Urge", "these vowels"],
    ["Personality", "these consonants"],
    ["Birthday", "this day"],
    ["Maturity", "these two numbers"],
  ]) {
    await rings.getByRole("button", { name: ring }).click();
    await expect(page.getByRole("button", { name: `Hear ${sounds}` })).toBeVisible();
  }
});

// A slow phone shows the form well before the page's script has arrived.
test.describe("before the script arrives", () => {
  const arriving = async (page: Page, path: string) => {
    let arrive = () => {};
    const script = new Promise<void>((resolve) => (arrive = resolve));
    await page.route(/_next\/static\/.*\.js/, async (route) => {
      await script;
      await route.continue();
    });
    await page.goto(path, { waitUntil: "commit" });
    return arrive;
  };

  for (const { path, fields, button, result } of [
    { path: "/", fields: { fullName: "Thomas John Hancock", birthDate: "1990-05-15" }, button: "Set the dial", result: "Open your full reading" },
    { path: "/reading", fields: { fullName: "Thomas John Hancock", birthDate: "1990-05-15" }, button: "Cast reading", result: "Core numbers" },
    { path: "/compatibility", fields: { "a-date": "1990-05-15", "b-date": "1988-11-28" }, button: "Reveal compatibility", result: "Harmony between" },
    { path: "/forecast", fields: { birthDate: "1990-05-15" }, button: "Reveal cycles", result: "Personal cycles" },
  ]) {
    test(`${path} sends nothing and keeps what was typed`, async ({ page }) => {
      const sent: string[] = [];
      page.on("request", (r) => sent.push(decodeURIComponent(r.url()) + (r.postData() ?? "")));
      const arrive = await arriving(page, path);
      for (const [field, value] of Object.entries(fields)) await page.locator(`[name="${field}"]`).fill(value);
      await page.keyboard.press("Enter");
      const submit = page.getByRole("button", { name: button });
      await submit.click({ force: true });
      arrive();
      // The button wakes with the script, and one press answers with what was typed before it.
      await submit.click();
      await expect(page.getByText(result).first()).toBeVisible();
      expect(sent.filter((s) => /hancock|1990|1988/i.test(s))).toEqual([]);
    });
  }

  // Editing one field renders the form again, which must not wipe what the others held.
  for (const { path, early, later } of [
    { path: "/", early: { fullName: "Ada Byron" }, later: "birthDate" },
    { path: "/", early: { birthDate: "1990-05-15" }, later: "fullName" },
    { path: "/reading", early: { fullName: "Ada Byron" }, later: "birthDate" },
    { path: "/reading", early: { birthDate: "1990-05-15" }, later: "fullName" },
    { path: "/compatibility", early: { "a-date": "1990-05-15", "a-name": "Ada", "b-name": "Tom" }, later: "b-date" },
    { path: "/compatibility", early: { "a-date": "1990-05-15", "b-date": "1988-11-28" }, later: "a-name" },
  ]) {
    test(`${path} keeps the early ${Object.keys(early).join(", ")} when ${later} is edited`, async ({ page }) => {
      const arrive = await arriving(page, path);
      for (const [field, value] of Object.entries(early)) await page.locator(`[name="${field}"]`).fill(value);
      arrive();
      await expect(page.locator("main form button[type=submit]")).toBeEnabled();
      await page.locator(`[name="${later}"]`).fill(/date/i.test(later) ? "1988-11-28" : "Tom");
      await page.waitForTimeout(200);
      for (const [field, value] of Object.entries(early)) await expect(page.locator(`[name="${field}"]`)).toHaveValue(value);
    });
  }

  test("a ticked Y and a word on the Method page count too", async ({ page }) => {
    let arrive = await arriving(page, "/reading");
    await page.getByLabel(/Treat Y as a vowel/).check();
    arrive();
    await expect(page.getByRole("button", { name: "Cast reading" })).toBeEnabled();
    await page.getByLabel("Full birth name").fill("Mary");
    await expect(page.getByLabel(/Treat Y as a vowel/)).toBeChecked();

    arrive = await arriving(page, "/about");
    await page.getByLabel("Try any word").fill("Ada");
    arrive();
    await expect(page.locator(".working").first()).toContainText("ADA");
  });
});
