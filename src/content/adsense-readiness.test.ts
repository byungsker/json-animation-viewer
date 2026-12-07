import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import ko from "../../messages/ko.json";
import { pulseSample, sampleSizeBytes } from "@/content/pulse-sample";
import { analyzeLottie } from "@/lib/lottie-analyzer";
import { isLottieJson } from "@/lib/lottie-file";

describe("AdSense content readiness copy", () => {
  it("keeps performance wording framed as static signals, not runtime prediction", () => {
    expect(en.analysis.performance.subtitle.toLowerCase()).not.toContain("predict");
    expect(ko.analysis.performance.subtitle).not.toContain("예측");
  });

  it.each([
    ["signal-pulse.json", 30, 90, 3, 0],
    ["signal-pulse-unmarked.json", 30, 90, 0, 0],
    ["signal-pulse-60fps.json", 60, 180, 3, 0],
    ["signal-pulse-masked.json", 30, 90, 3, 1],
  ])("reproduces the reported differences for %s", (name, fps, frames, markers, masks) => {
    const raw = readFileSync(new URL(`../../public/lottie-samples/${name}`, import.meta.url));
    const animation: unknown = JSON.parse(raw.toString("utf8"));
    if (!isLottieJson(animation)) throw new Error(`Invalid sample ${name}`);

    expect(sampleSizeBytes(animation)).toBe(raw.byteLength);
    const report = analyzeLottie(animation);
    expect(report.metadata).toMatchObject({
      frameRate: fps,
      totalFrames: frames,
      durationSeconds: 3,
      markerCount: markers,
      layerCount: 2,
      assetCount: 0,
    });
    expect(report.layers.layers[1]?.maskCount).toBe(masks);
    expect(report.suggestions.some(({ code }) => code === "MISSING_MARKERS")).toBe(markers === 0);

    const baseline = analyzeLottie(pulseSample.data);
    if (fps === 30 && masks === 0) {
      expect(report.performance.score).toBe(baseline.performance.score);
    } else {
      expect(report.performance.score).toBeLessThan(baseline.performance.score);
    }
  });
});
