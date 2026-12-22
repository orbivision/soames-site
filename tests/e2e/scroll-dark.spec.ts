import { test, expect } from "@playwright/test";

for (const width of [390, 1280]) {
  test(`navbar follows main scroll and returns to the top at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const main = page.locator(".global-wrapper > main");
    const nav = page.locator(".soames-menu nav.navbar-fixed-top").first();
    await expect(nav).toBeVisible();
    await expect(nav).not.toHaveClass(/navbar-short/);
    await main.evaluate(el => {
      // Keep this independent of the current homepage length.
      el.insertAdjacentHTML("beforeend", '<div style="height:200vh"></div>');
      el.scrollTop = 240;
    });
    await expect(nav).toHaveClass(/navbar-short/);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await main.evaluate(el => { el.scrollTop = 0; });
    await expect(nav).not.toHaveClass(/navbar-short/);
    if (width === 390) {
      await nav.locator(".navbar-toggler").click();
      await expect(nav.locator(".navbar-collapse")).toHaveClass(/\bshow\b/);
    }
  });
}

test("dark page code and legacy list copy use the theme palette", async ({ page }) => {
  await page.goto("/");
  await page.locator("main").evaluate(el => el.insertAdjacentHTML("beforeend", `
    <div id="palette">
      <pre>plain</pre><pre class="wp-block-code"><code>block</code></pre>
      <section class="soames-list article pb-0">
        <div class="soames-text counter-container"><p>legacy</p><ul><li>item</li></ul></div>
      </section>
      <pre class="wp-block-code has-background has-text-color" style="background:#fff;color:#123456">custom</pre>
    </div>`));
  const area = page.locator("#palette");
  await expect(area.locator("pre").first()).toHaveCSS("background-color", "rgb(244, 244, 244)");
  await expect(area.locator("p")).toHaveCSS("color", "rgb(118, 118, 118)");
  await page.evaluate(() => { document.documentElement.dataset.bsTheme = "dark"; });
  for (const pre of await area.locator("pre:not(.has-background)").all()) {
    await expect(pre).toHaveCSS("background-color", "rgb(52, 58, 64)");
    await expect(pre).toHaveCSS("color", "rgb(222, 226, 230)");
  }
  await expect(area.locator("code")).toHaveCSS("color", "rgb(222, 226, 230)");
  await expect(area.locator("p")).toHaveCSS("color", "rgb(173, 181, 189)");
  await expect(area.locator("li")).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(area.locator(".has-text-color")).toHaveCSS("color", "rgb(18, 52, 86)");
  await expect(area.locator(".has-background")).toHaveCSS("background-color", "rgb(255, 255, 255)");
});
