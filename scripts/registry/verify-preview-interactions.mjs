import assert from "node:assert/strict";

export async function verifyPreviewInteractions(browser, origin) {
  const page = await browser.newPage({
    viewport: { width: 320, height: 860 },
    hasTouch: true,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const inStrip = (element) => {
    const bounds = element.getBoundingClientRect();
    const strip = element.parentElement.getBoundingClientRect();
    return bounds.left >= strip.left - 1 && bounds.right <= strip.right + 1;
  };

  await page.goto(origin + "/components");
  const filters = page.getByRole("group", { name: "Filter components" });
  const last = filters.getByRole("button").last();
  await filters.getByRole("button").first().press("End");
  await filters.locator('button:last-child[aria-pressed="true"]').waitFor();
  assert.ok(await last.evaluate(inStrip), "keyboard selection must be visible");
  await last.press("Home");
  await filters.locator('button:first-of-type[aria-pressed="true"]').waitFor();
  assert.ok(await filters.getByRole("button").first().evaluate(inStrip));

  await page.goto(origin + "/components/period-tabs");
  const periods = page.getByRole("tablist", { name: "Traffic period" });
  const year = periods.getByRole("tab", { name: "Year" });
  await year.click();
  await page.getByText("214,500", { exact: true }).first().waitFor();
  await year.press("Home");
  await periods.getByRole("tab", { name: "Week", selected: true }).waitFor();
  await page.getByText("4,280", { exact: true }).first().waitFor();

  await page.goto(origin + "/components/range-slider");
  const preview = page.locator(".detail-preview");
  const price = preview.getByRole("region", { name: "Price", exact: true });
  const track = price.locator('[data-slot="range-slider-control"]').first();
  const thumb = price.getByRole("slider").first();
  const value = () => thumb.getAttribute("aria-valuenow");
  await price.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await track.scrollIntoViewIfNeeded();
  const initial = await value();
  const { x, y, width, height } = await track.boundingBox();
  const session = await page.context().newCDPSession(page);
  const touch = (type, position) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: position
        ? [{ x: x + width * position, y: y + height / 2 }]
        : [],
    });
  await touch("touchStart", 0.14);
  assert.equal(await value(), initial, "touching the track does not seek yet");
  await touch("touchMove", 0.05);
  assert.notEqual(await value(), initial);
  await touch("touchCancel");
  assert.equal(await value(), initial, "cancelled drags restore the thumb");
  await touch("touchStart", 0.1);
  await touch("touchEnd");
  const selected = await value();
  assert.notEqual(selected, initial, "a tap still seeks");
  await button("Source").click();
  assert.ok(await preview.isHidden());
  await button("Preview").click();
  assert.equal(await value(), selected, "source inspection preserves input");

  await page.goto(origin + "/blocks/HighOrderPage-sparkline-card-5");
  const card = page.frameLocator(".card-live-preview iframe");
  const sales = card.getByRole("radiogroup", { name: "Sales period" });
  const threeDays = sales.getByRole("radio", { name: "3 days" });
  await threeDays.click();
  const amount = card.locator('[data-slot="number-ticker"] .sr-only').first();
  assert.equal(await amount.innerText(), "229", "sum of the last three days");
  await button("Source").click();
  await button("Preview").click();
  await button("Switch to dark theme").click();
  await card.locator("html.dark").waitFor();
  assert.equal(await threeDays.getAttribute("aria-checked"), "true");
  assert.equal(await amount.innerText(), "229");

  await page.goto(origin + "/blocks/people-pending-invitations-2");
  const row = card.locator(".cp-rows > li").first();
  assert.equal(
    await row.evaluate((el) => getComputedStyle(el).display),
    "flex",
    "nested styles survive registry extraction",
  );
  assert.ok(await row.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));

  await page.goto(origin + "/blocks/finance-overview");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  const transaction = preview
    .locator('[data-slot="finance-overview-transaction"]')
    .first();
  await transaction.getByRole("button").click();
  await page.getByRole("menuitem", { name: "Copy reference" }).click();
  await transaction.getByText("Copy failed", { exact: true }).waitFor();

  await page.goto(origin + "/blocks/spending-analysis");
  const summary = preview
    .locator('[data-slot="spending-analysis-summary"]')
    .first();
  await summary.locator("dd").first().waitFor();
  assert.ok(
    await summary.evaluate((el) =>
      [...el.querySelectorAll("dt, dd")].every(
        (cell) => cell.scrollWidth <= cell.clientWidth + 1,
      ),
    ),
    "spending totals and labels must fit at 320px",
  );

  await page.goto(origin + "/workspace/#/recurring");
  const current = page.locator('.scene-page-tabs > [aria-current="page"]');
  assert.ok(
    await current.evaluate(inStrip),
    "deep links reveal the current page",
  );
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    "Verified narrow filters, touch cancellation, preview state, card styles, copy failure, and deep links.",
  );
}
