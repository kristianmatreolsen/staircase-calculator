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
  await expect(page.getByRole("heading", { name: "Staircase Calculator" })).toBeVisible();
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
  await expect(page.getByRole("heading", { name: "Trappekalkulator" })).toBeVisible();
  await page.getByRole("group", { name: "Enheter" }).getByRole("button", { name: "in" }).click();
  await expect(page.getByLabel("Etasjehøyde")).toHaveValue("106.3");
});
