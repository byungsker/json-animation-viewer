import { describe, expect, it } from "vitest";
import {
  isAdSenseEligiblePath,
  normalizeContentPath,
} from "@/lib/adsense-policy";

describe("normalizeContentPath", () => {
  it.each([
    ["/", "/"],
    ["/en", "/"],
    ["/ko/", "/"],
    ["/ko/guide/", "/guide"],
    ["/blog/what-is-lottie", "/blog/what-is-lottie"],
  ])("normalizes %s to %s", (pathname, expected) => {
    expect(normalizeContentPath(pathname)).toBe(expected);
  });
});

describe("isAdSenseEligiblePath", () => {
  it.each([
    "/guide",
    "/methodology",
    "/ko/examples",
    "/ko/blog/lottie-vs-gif",
    "/ko/blog/lottie-frame-rate-case",
  ])("allows substantive content path %s", (pathname) => {
    expect(isAdSenseEligiblePath(pathname)).toBe(true);
  });

  it.each([
    "/",
    "/ko",
    "/about",
    "/ko/faq",
    "/en/blog",
    "/privacy",
    "/ko/terms",
    "/not-found",
    "/blog/missing-post",
    "/blog/how-to-create-lottie-animation",
    "/ko/blog/missing-post",
  ])("does not load advertising code on %s", (pathname) => {
    expect(isAdSenseEligiblePath(pathname)).toBe(false);
  });
});
