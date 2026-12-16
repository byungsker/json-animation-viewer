import { permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

export default async function LegacyLottieCreationArticlePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  permanentRedirect(
    locale === "ko"
      ? "/ko/blog/json-animation-tutorial"
      : "/blog/json-animation-tutorial"
  );
}
