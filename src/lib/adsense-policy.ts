export const ADSENSE_CLIENT = "ca-pub-2826132306659672";

const ADSENSE_CONTENT_PATHS = new Set([
  "/guide",
  "/examples",
  "/methodology",
  "/blog/what-is-lottie",
  "/blog/json-animation-tutorial",
  "/blog/lottie-vs-gif",
  "/blog/best-lottie-resources",
  "/blog/how-to-create-lottie-animation",
]);

export function normalizeContentPath(pathname: string): string {
  const withoutLocale = pathname.replace(/^\/(?:en|ko)(?=\/|$)/, "");
  if (withoutLocale === "" || withoutLocale === "/") {
    return "/";
  }

  return withoutLocale.replace(/\/+$/, "");
}

export function isAdSenseEligiblePath(pathname: string): boolean {
  return ADSENSE_CONTENT_PATHS.has(normalizeContentPath(pathname));
}
