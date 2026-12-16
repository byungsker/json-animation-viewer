import { setRequestLocale } from "next-intl/server";
import BlogArticle, {
  buildBlogMetadata,
} from "../_components/BlogArticle";

const SLUG = "lottie-frame-rate-case";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildBlogMetadata(locale, SLUG);
}

export default async function LottieFrameRateCasePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <BlogArticle locale={locale} slug={SLUG} />;
}
