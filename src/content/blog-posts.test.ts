import { describe, expect, it } from "vitest";
import { BLOG_SLUGS, getBlogPost } from "@/content/blog-posts";

describe("localized blog content", () => {
  it("has valid related links and publication dates for every listed article", () => {
    for (const slug of BLOG_SLUGS) {
      for (const locale of ["en", "ko"] as const) {
        const post = getBlogPost(slug, locale);

        expect(post.datePublished).toMatch(/^2026-/);
        expect(post.dateModified).toMatch(/^2026-/);
        expect(post.related.every((relatedSlug) => BLOG_SLUGS.includes(relatedSlug))).toBe(true);
      }
    }
  });

  it("lists one consolidated production workflow and the reproducible timing case", () => {
    expect(BLOG_SLUGS).toContain("json-animation-tutorial");
    expect(BLOG_SLUGS).toContain("lottie-frame-rate-case");
    expect(BLOG_SLUGS).not.toContain("how-to-create-lottie-animation");
    expect(getBlogPost("lottie-frame-rate-case", "ko").sections).toHaveLength(4);
  });
});
