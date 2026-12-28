import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = createRequire(
  require.resolve("@playwright/cli/package.json"),
)("playwright");
const origin = process.env.SITE_URL ?? "http://127.0.0.1:4175";
const output = "output/playwright/home";
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const errors = [],
  checks = [];

const nextFrame = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );

try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    colorScheme: "light",
    viewport: { width: 1440, height: 1000 },
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto(origin);
  await page.locator('.hx-stage [data-slot="agent-timeline"]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => scrollY), 0, "no initial scroll");
  assert.equal(await page.locator("h1").count(), 1, "one page heading");
  assert.equal(await page.locator(".hx-bento .hx-tile").count(), 7);

  for (const width of [2560, 1920, 1440, 1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const theme of ["light", "dark"]) {
      if (
        (await page.locator("html.dark").count()) !== Number(theme === "dark")
      )
        await page
          .getByRole("button", { name: `Switch to ${theme} theme` })
          .click();
      await nextFrame(page);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `${width}px ${theme}: no page overflow`,
      );
      const stage = page.locator(".hx-stage-body");
      assert.ok(
        await stage.evaluate((node) => node.scrollHeight <= node.clientHeight + 1),
        `${width}px ${theme}: the live run and its actions are not cropped`,
      );
      assert.ok(
        await stage.locator('[data-slot="context-window-footer"]').evaluate((footer) => {
          const label = footer.querySelector("span").getBoundingClientRect();
          const action = footer.querySelector("button").getBoundingClientRect();
          return label.right <= action.left || label.bottom <= action.top;
        }),
        `${width}px ${theme}: the compaction threshold and action do not overlap`,
      );
      assert.ok(
        await page
          .locator('.hx-showcase-bar [role="radio"] span, .hx-command code')
          .evaluateAll((nodes) => nodes.every((node) => node.scrollWidth <= node.clientWidth + 1)),
        `${width}px ${theme}: block options and install command are legible`,
      );
      // Every section shares the header's content edges.
      const edges = await page.evaluate(() => {
        const inner = document
          .querySelector(".site-header-inner")
          .getBoundingClientRect();
        const padding = parseFloat(
          getComputedStyle(document.querySelector(".site-header-inner"))
            .paddingLeft,
        );
        const content = { left: inner.left + padding, right: inner.right - padding };
        const sections = [
          ".hx-stage-wrap",
          ".hx-proof > [data-slot='stat-row']",
          ".hx-bento",
          ".hx-showcase",
          ".hx-theme",
          ".hx-install",
          ".hx-faq",
          ".hx-closing",
          ".site-footer",
        ].map((selector) => {
          const rect = document.querySelector(selector).getBoundingClientRect();
          return { selector, left: rect.left, right: rect.right };
        });
        return { content, sections };
      });
      for (const section of edges.sections)
        assert.ok(
          Math.abs(section.left - edges.content.left) <= 1.5 &&
            Math.abs(section.right - edges.content.right) <= 1.5,
          `${width}px ${theme}: ${section.selector} aligns with the header (${section.left}–${section.right} vs ${edges.content.left}–${edges.content.right})`,
        );
      const wordmark = await page
        .locator(".site-footer .footer-signature")
        .evaluate((node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return {
            text: node.textContent,
            text_: range.getBoundingClientRect().toJSON(),
            box: node.getBoundingClientRect().toJSON(),
          };
        });
      assert.equal(wordmark.text, "overtrue/ui");
      assert.ok(
        wordmark.text_.left >= wordmark.box.left - 1 &&
          wordmark.text_.right <= wordmark.box.right + 1,
        `${width}px ${theme}: the footer wordmark fits its container`,
      );
      await page.screenshot({
        path: `${output}/home-${width}-${theme}.png`,
        animations: "disabled",
      });
      checks.push(`${width}px ${theme}: no overflow; sections align with the header`);
    }
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole("button", { name: "Switch to light theme" }).click();

  // The accent picker in the bento recolours the page.
  const primary = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
    );
  const before = await primary();
  await page.locator(".hx-accents").getByRole("button", { name: "Jade accent" }).click();
  assert.notEqual(await primary(), before, "accent changes the theme");
  await page.locator(".hx-accents").getByRole("button", { name: "Ultramarine accent" }).click();

  // A touch swipe scrolls the timeline without seeking to the contact point.
  await page.setViewportSize({ width: 320, height: 1000 });
  const run = page.locator(".hx-stage");
  const playhead = run.getByRole("slider", { name: "Playhead" });
  const timeline = run.locator('[data-slot="agent-timeline-scroll"]');
  await timeline.scrollIntoViewIfNeeded();
  const box = await timeline.boundingBox();
  const initialTime = await playhead.getAttribute("aria-valuenow");
  const session = await page.context().newCDPSession(page);
  const touch = (type, offset) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: offset == null ? [] : [{ x: box.x + box.width - offset, y: box.y + 6 }],
    });
  await touch("touchStart", 25);
  await touch("touchMove", 65);
  await touch("touchMove", 115);
  await touch("touchEnd");
  await session.detach();
  await nextFrame(page);
  assert.ok(await timeline.evaluate((node) => node.scrollLeft > 0), "timeline pans");
  assert.equal(await playhead.getAttribute("aria-valuenow"), initialTime, "panning does not seek");

  // The block showcase switches live blocks.
  const showcase = page.locator(".hx-showcase");
  const blockPicker = showcase.getByRole("radiogroup", { name: "Choose a block" });
  for (const [key, label] of [["End", "Help center"], ["Home", "Finance"]]) {
    await blockPicker.getByRole("radio", { checked: true }).press(key);
    const selected = blockPicker.getByRole("radio", { checked: true });
    assert.equal(await selected.textContent(), label);
    assert.ok(
      await selected.evaluate((node) => {
        const track = node.parentElement.getBoundingClientRect();
        const item = node.getBoundingClientRect();
        return item.left >= track.left && item.right <= track.right;
      }),
      `${key} brings the entire option into view`,
    );
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await showcase.getByRole("radio", { name: "Budgets" }).click();
  await showcase.locator('[data-slot="budget-tracker"]').waitFor();
  await showcase.getByRole("radio", { name: "Finance" }).click();
  await showcase.locator('[data-slot="finance-overview"]').waitFor();

  // Radius in the theme section updates the token.
  await page
    .locator(".hx-theme-controls")
    .getByRole("radio", { name: "Round" })
    .click();
  assert.equal(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--radius").trim(),
    ),
    "1rem",
  );
  await page
    .locator(".hx-theme-controls")
    .getByRole("radio", { name: "Default" })
    .click();

  // FAQ disclosures.
  const faq = page.locator(".hx-faq-item button");
  assert.equal(await faq.count(), 5);
  await faq.nth(1).click();
  assert.equal(await faq.nth(1).getAttribute("aria-expanded"), "true");
  assert.equal(await faq.nth(0).getAttribute("aria-expanded"), "false");

  // The hero install command uses a full registry URL that works without a namespace.
  assert.match(
    (await page.locator(".hx-command code").textContent()) ?? "",
    /^npx shadcn@latest add https?:\/\/.+\/r\/agent-run\.json$/,
  );

  const speed = run.getByRole("radiogroup", { name: "Playback speed" });
  await speed.getByRole("radio", { checked: true }).press("ArrowRight");
  assert.equal(await speed.getByRole("radio", { checked: true }).textContent(), "2×");
  await run.getByRole("button", { name: "Replay" }).click();
  await run.getByRole("button", { name: /Read diff #4821/ }).press("Enter");
  await run.getByRole("button", { name: "Play", exact: true }).waitFor();
  assert.equal(await playhead.getAttribute("aria-valuenow"), "7.4");
  await playhead.press("ArrowLeft");
  assert.equal(await playhead.getAttribute("aria-valuenow"), "6.4");

  const outputCount = await run
    .locator('[data-slot="inference-stats-stat"]')
    .filter({ hasText: "Output" })
    .locator("dd")
    .innerText();
  const outputKey = run.locator('[data-slot="inference-stats-legend"] li').filter({ hasText: "Output" });
  await outputKey.focus();
  assert.ok((await outputKey.innerText()).includes(`${outputCount} tokens`), "output matches the breakdown");

  const tile = page.locator('.hx-tile [data-slot="run-steps"]');
  for (const [action, result] of [["Deny", "Fix denied"], ["Approve", "Fix approved"]]) {
    await tile.getByRole("button", { name: action }).press("Enter");
    assert.equal(await tile.getByRole("status").innerText(), result);
    const undo = tile.getByRole("button", { name: "Undo" });
    assert.ok(await undo.evaluate((button) => button === document.activeElement));
    await undo.press("Enter");
  }

  // A denied clipboard must never confirm success or move the action bar.
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async () => { throw new Error("Clipboard denied"); } },
    });
  });
  await page.locator(".hx-command").click();
  await page.locator(".hx-command").getByText("Copy failed").waitFor();
  const actions = run.locator('[data-slot="agent-run-actions"]');
  const barWidth = await actions.evaluate((node) => node.offsetWidth);
  await actions.getByRole("button", { name: "Share" }).click();
  await actions.getByText("Copy failed").waitFor();
  assert.equal(await actions.evaluate((node) => node.offsetWidth), barWidth);
  checks.push("touch panning, keyboard playback, token counts, reversible decisions and failed clipboard feedback");

  await page.locator(".hx-tile").filter({ hasText: "Paired bar chart" }).getByRole("link").click();
  await page.waitForURL("**/components/paired-bar-chart");
  checks.push(
    "live agent run stage, seven bento tiles, accent and radius controls, block showcase, FAQ, install command, component links",
  );
  assert.deepEqual(errors, []);
  writeFileSync(
    `${output}/verification.json`,
    JSON.stringify({ checks, errors }, null, 2),
  );
  console.log(JSON.stringify({ checks, errors }, null, 2));
} finally {
  await browser.close();
}
