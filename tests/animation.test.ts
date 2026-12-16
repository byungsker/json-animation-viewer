import { test, expect } from "@playwright/test";
import path from "path";

const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

test("loads and analyzes a valid Lottie JSON file", async ({ page }) => {
  await page.goto(baseUrl);
  const filePath = path.join(__dirname, "/sample.json");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Select File" }).click();
  await (await chooser).setFiles(filePath);

  await expect(page.locator(".animation-size")).toContainText("1000 x 1000");
  await expect(
    page.getByRole("heading", { name: "Performance Score" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Platform Compatibility" }),
  ).toBeVisible();
});

test("initial English and Korean results are visible with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    for (const [route, details, labTitle, metadataTitle, firstVariant] of [
      ["/", "Download the sample and see four comparisons", "Explore and analyze each animation", "Animation Metadata", "Baseline"],
      ["/ko", "샘플 다운로드와 비교 실험 4가지", "애니메이션을 직접 재생하고 분석하기", "애니메이션 메타데이터", "기준 파일"],
    ]) {
      await page.goto(new URL(route, baseUrl).href);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator(".animation-size")).toContainText("360 x 240");
      await expect(page.locator('img[src*="signal-pulse-poster.png"]')).toBeVisible();
      await expect(page.locator("#analysis-metadata")).toBeVisible();
      await expect(page.locator("#analysis-metadata")).toContainText("30 fps");
      await expect(page.locator("#analysis-layers")).toContainText("Pulse Ring");
      await page.getByRole("link", { name: details }).click();
      await expect(page.getByRole("heading", { name: labTitle })).toBeVisible();
      await expect(page.getByRole("heading", { name: metadataTitle })).toBeVisible();
      await expect(page.getByRole("tab", { name: firstVariant })).toHaveAttribute("aria-selected", "true");
      const resultsTable = page.locator('section[aria-labelledby="results"]').getByRole("table");
      await expect(resultsTable).toBeVisible();
      await expect(resultsTable.getByRole("row")).toHaveCount(6);
      const sampleLink = page.locator('a[download="signal-pulse-masked.json"]');
      const fileHref = await sampleLink.getAttribute("href");
      expect(fileHref).toBe("/lottie-samples/signal-pulse-masked.json");
      const asset = await page.request.get(new URL(fileHref ?? "", baseUrl).href);
      expect(asset.ok()).toBeTruthy();
      expect((await asset.json()).layers[1].hasMask).toBeTruthy();
    }
  } finally {
    await context.close();
  }
});

test("the examples lab previews and analyzes the selected JSON variant", async ({ page }) => {
  await page.goto(new URL("/examples", baseUrl).href);

  const maskedTab = page.getByRole("tab", { name: "Ring mask" });
  await maskedTab.click();
  await expect(maskedTab).toHaveAttribute("aria-selected", "true");
  const selectedPanel = page.getByRole("tabpanel");
  await expect(selectedPanel.getByText("signal-pulse-masked.json", { exact: true })).toBeVisible();
  const pulseRing = page.locator("#analysis-layers").getByRole("row").filter({ hasText: "Pulse Ring" });
  await expect(pulseRing.getByRole("cell").nth(7)).toHaveText("1");

  const frameSlider = page.getByRole("slider", { name: "Frame" });
  await expect(frameSlider).toBeEnabled();
  const play = page.getByRole("button", { name: "Play" });
  await expect(play).toBeEnabled();
  await play.click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(frameSlider).not.toHaveValue("0");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL("/examples", baseUrl).href);
  await page.getByRole("tab", { name: "Ring mask" }).click();
  await expect(page.getByRole("tabpanel").getByRole("img", { name: "Ring mask: signal-pulse-masked.json" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("reproduces the frame-rate regression and keeps the old article URL redirected", async ({ page }) => {
  await page.goto(new URL("/examples", baseUrl).href);

  const mismatchTab = page.getByRole("tab", { name: "60 fps, timing mismatch" });
  await mismatchTab.click();
  await expect(mismatchTab).toHaveAttribute("aria-selected", "true");
  const selectedPanel = page.getByRole("tabpanel");
  await expect(selectedPanel.getByText("signal-pulse-60fps-mismatch.json", { exact: true })).toBeVisible();
  await expect(selectedPanel.locator("#analysis-metadata")).toContainText("1.50s");

  const mismatchDownload = page.locator('section[aria-labelledby="results"] a[download="signal-pulse-60fps-mismatch.json"]');
  const mismatchHref = await mismatchDownload.getAttribute("href");
  expect(mismatchHref).toBe("/lottie-samples/signal-pulse-60fps-mismatch.json");
  const mismatchResponse = await page.request.get(new URL(mismatchHref ?? "", baseUrl).href);
  expect(mismatchResponse.ok()).toBeTruthy();
  expect(await mismatchResponse.json()).toMatchObject({ fr: 60, ip: 0, op: 90 });

  await page.getByRole("link", { name: "Read the full frame-rate case study" }).click();
  await expect(page.locator("main h1")).toContainText("frame-rate bug");

  await page.goto(new URL("/ko/blog/how-to-create-lottie-animation", baseUrl).href);
  await expect(page).toHaveURL(/\/ko\/blog\/json-animation-tutorial$/);
  await expect(page.locator("main h1")).toContainText("워크플로우");
});

test("plays the sample, accepts a masked file, and restores the sample on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(new URL("/ko", baseUrl).href);
  const play = page.getByRole("button", { name: "샘플 재생" });
  const scrubber = page.getByRole("slider", { name: "프레임 스크럽" });
  await expect(play).toBeEnabled();
  await expect(scrubber).toHaveValue("0");
  await play.press("Space");
  await expect(scrubber).not.toHaveValue("0");
  await page.getByRole("button", { name: "샘플 일시정지" }).click();
  await expect(play).toBeVisible();

  const upload = page.getByRole("button", { name: "파일 선택" });
  const selectMask = async () => {
    const chooser = page.waitForEvent("filechooser");
    await upload.click();
    await (await chooser).setFiles(path.join(__dirname, "../public/lottie-samples/signal-pulse-masked.json"));
    await expect(page.getByText("signal-pulse-masked.json", { exact: true })).toBeVisible();
    await expect(page.locator('[role="img"] svg defs clipPath path')).toHaveCount(1);
  };
  await selectMask();
  const ringRow = page.getByRole("row").filter({ has: page.getByRole("cell", { name: "Pulse Ring", exact: true }) });
  await expect(ringRow.getByRole("cell").last()).toHaveText("1");
  await page.getByRole("button", { name: "샘플 열기" }).click();
  await expect(play).toBeEnabled();
  await expect(scrubber).toHaveValue("0");
  await expect(page.locator('[role="img"] svg defs clipPath path')).toHaveCount(0);
  await selectMask();
});
