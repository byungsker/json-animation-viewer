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
    for (const [route, details] of [
      ["/", "Download the sample and see three comparisons"],
      ["/ko", "샘플 다운로드와 비교 실험 3가지"],
    ]) {
      await page.goto(new URL(route, baseUrl).href);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator(".animation-size")).toContainText("360 x 240");
      await expect(page.locator('img[src*="signal-pulse-poster.png"]')).toBeVisible();
      await expect(page.locator("#analysis-metadata")).toBeVisible();
      await expect(page.locator("#analysis-metadata")).toContainText("30 fps");
      await expect(page.locator("#analysis-layers")).toContainText("Pulse Ring");
      await page.getByRole("link", { name: details }).click();
      await expect(page.getByRole("table")).toBeVisible();
      await expect(page.getByRole("table").getByRole("row")).toHaveCount(5);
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
