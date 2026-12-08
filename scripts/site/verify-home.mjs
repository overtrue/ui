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

  // The block showcase switches live blocks.
  const showcase = page.locator(".hx-showcase");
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
