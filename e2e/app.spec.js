// Browser tests: the app loads, every stair type renders, and the main features work.
import { test, expect } from "@playwright/test";

let errors;

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("./");
  await page.evaluate(() => localStorage.clear());
  await page.goto("./");
});

test.afterEach(() => {
  expect(errors, "no uncaught errors in the page").toEqual([]);
});

const family = (page, name) => page.locator(".type-btn", { hasText: name }).click();
const button = (page, name) => page.getByRole("button", { name, exact: true });

test("default straight stair meets TEK17", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1, name: "Staircase Calculator" })).toBeVisible();
  await expect(page.locator(".results-col .status.ok")).toContainText("Meets the selected code");
  await expect(page.locator(".stage svg.bp")).toBeVisible();
});

test("every stair type and variant draws an elevation and a plan", async ({ page }) => {
  const cases = [
    ["Straight", null], ["Straight", "Mid-landing"],
    ["L-shaped", "With landing"], ["L-shaped", "Winders"],
    ["U-shaped", "With landing"], ["U-shaped", "Winders"],
    ["Spiral", null],
  ];
  for (const [fam, variant] of cases) {
    await family(page, fam);
    if (variant) await button(page, variant).click();
    for (const view of [0, 1]) {
      await page.locator(".toolbar .seg").nth(1).getByRole("button").nth(view).click();
      await expect(page.locator(".stage svg.bp :is(polygon, path, rect).solid").first()).toBeVisible();
    }
    await expect(page.locator(".results-col .status")).toBeVisible();
  }
});

test("invalid input shows a field error and no result", async ({ page }) => {
  await page.getByLabel("Total rise").fill("");
  await expect(page.locator(".field-error").first()).toHaveText("Required");
  await expect(page.locator(".results-col .empty")).toBeVisible();
});

test("a failing design explains what to change", async ({ page }) => {
  await page.getByLabel("Total going").fill("2000");
  await expect(page.locator(".results-col .status.fail")).toBeVisible();
  await expect(page.locator(".callout.recs li").first()).toContainText("risers of");
});

test("the share link restores the design", async ({ page, context }) => {
  await family(page, "L-shaped");
  await button(page, "Winders").click();
  await button(page, "Turns left").click();
  await page.getByLabel("Building code").selectOption("NO_UU");
  const url = page.url();
  expect(url).toContain("#d=");
  const other = await context.newPage();
  await other.goto(url);
  await expect(other.getByLabel("Building code")).toHaveValue("NO_UU");
  await expect(button(other, "Winders")).toHaveAttribute("aria-pressed", "true");
  await expect(button(other, "Turns left")).toHaveAttribute("aria-pressed", "true");
});

test("build sheet lists the cut list and winder templates", async ({ page }) => {
  await family(page, "L-shaped");
  await button(page, "Winders").click();
  await button(page, "Build sheet").click();
  await expect(page.getByRole("heading", { name: "Build sheet" })).toBeVisible();
  await expect(page.locator(".bs-table").first()).toContainText("Tread");
  expect(await page.locator(".tpl-card").count()).toBeGreaterThan(0);
});

test("3D model loads on demand and renders", async ({ page }) => {
  await button(page, "3D model").click();
  await expect(page.locator(".model3d canvas")).toBeVisible({ timeout: 15_000 });
});

test("exports a DXF of the drawing", async ({ page }) => {
  await page.getByRole("button", { name: "Export" }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name: "DXF for CAD" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/\.dxf$/);
  const text = await (await download.createReadStream()).toArray().then(chunks => Buffer.concat(chunks).toString());
  expect(text).toContain("AC1009");
  expect(text).toContain("ENTITIES");
});

test("switches to Norwegian and inches", async ({ page }) => {
  await page.getByRole("group", { name: "Language" }).getByRole("button", { name: "NO" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Trappekalkulator" })).toBeVisible();
  await page.getByRole("group", { name: "Enheter" }).getByRole("button", { name: "in" }).click();
  await expect(page.getByLabel("Etasjehøyde")).toHaveValue("106.3");
});

test("language pages start with their own language, code and guide", async ({ page }) => {
  const cases = [
    ["no/", "nb", "NO_DWELLING", "Trappekalkulator"],
    ["sv/", "sv", "SE", "Trappräknare"],
    ["da/", "da", "DK", "Trappeberegner"],
    ["de/", "de", "DE", "Treppenrechner"],
  ];
  for (const [path, lang, code, heading] of cases) {
    await page.goto(path);
    await page.evaluate(() => localStorage.clear());
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.locator("#code-select")).toHaveValue(code);
    await expect(page.locator("#guide")).toBeAttached();
    // the app must not change the page language of sv/da/de pages to English
    expect(await page.evaluate(() => document.documentElement.lang)).toBe(lang);
  }
});

test("the language links in the guide open the other language pages", async ({ page }) => {
  const expected = { Norsk: /Trappekalkulator/, Svenska: /Trappräknare/, Dansk: /Trappeberegner/, Deutsch: /Treppenrechner/, English: /Staircase Calculator/ };
  for (const [link, title] of Object.entries(expected)) {
    await page.getByRole("button", { name: /^(About|Om|Info)$/ }).click();
    await page.locator(".about-view .seo-langs").getByRole("link", { name: link, exact: true }).click();
    await expect(page).toHaveTitle(title);
    await expect(page.locator("#guide")).toBeAttached(); // a real page, not a 404
  }
});

test("the About tab shows the guide and FAQ, and it is hidden elsewhere", async ({ page }) => {
  await expect(page.locator("#guide")).toBeHidden();
  await button(page, "About").click();
  await expect(page.getByRole("heading", { name: "About the Staircase Calculator" })).toBeVisible();
  await expect(page.locator(".about-view #guide")).toBeVisible();
  await expect(page.locator("#guide").getByRole("heading", { name: "FAQ" })).toBeVisible();
  await button(page, "Drawing").click();
  await expect(page.locator("#guide")).toBeHidden();
  await expect(page.locator("#guide")).toBeAttached(); // still in the page for search engines
});

test("the About page follows the chosen interface language", async ({ page }) => {
  await page.getByRole("group", { name: "Language" }).getByRole("button", { name: "DE" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Treppenrechner");
  await button(page, "Info").click();
  await expect(page.getByRole("heading", { name: "Über den Treppenrechner" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Kostenloser Treppenrechner" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("de");
  await page.getByRole("group", { name: "Sprache" }).getByRole("button", { name: "SV" }).click();
  await expect(page.getByRole("heading", { name: "Gratis trappräknare" })).toBeVisible();
  await page.getByRole("group", { name: "Språk" }).getByRole("button", { name: "EN" }).click();
  await expect(page.locator(".about-view #guide")).toBeVisible(); // back to the page language: the indexed guide
});
