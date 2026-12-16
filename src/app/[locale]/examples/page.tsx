import { getTranslations, setRequestLocale } from "next-intl/server";
import Breadcrumb from "@/components/Breadcrumb";
import { pulseSample, sampleSizeBytes } from "@/content/pulse-sample";
import { Link } from "@/i18n/navigation";
import { analyzeLottie } from "@/lib/lottie-analyzer";
import { isLottieJson } from "@/lib/lottie-file";
import ExampleLab, { type ExampleVariant } from "./ExampleLab";
import unmarked from "../../../../public/lottie-samples/signal-pulse-unmarked.json";
import highFrameRate from "../../../../public/lottie-samples/signal-pulse-60fps.json";
import frameRateMismatch from "../../../../public/lottie-samples/signal-pulse-60fps-mismatch.json";
import masked from "../../../../public/lottie-samples/signal-pulse-masked.json";

const variants = [
  { id: "baseline", fileName: pulseSample.fileName, data: pulseSample.data },
  { id: "markers", fileName: "signal-pulse-unmarked.json", data: unmarked },
  { id: "frameRate", fileName: "signal-pulse-60fps.json", data: highFrameRate },
  { id: "frameRateMismatch", fileName: "signal-pulse-60fps-mismatch.json", data: frameRateMismatch },
  { id: "masks", fileName: "signal-pulse-masked.json", data: masked },
] as const;

const columns = ["fps", "frames", "seconds", "markers", "masks", "score", "bytes"] as const;

const results = variants.map(({ id, fileName, data }) => {
  if (!isLottieJson(data)) throw new Error(`Invalid example: ${fileName}`);

  const bytes = sampleSizeBytes(data);
  const { metadata, performance, layers } = analyzeLottie(data, { fileSizeBytes: bytes });

  return {
    id,
    fileName,
    data,
    fileSizeBytes: bytes,
    values: {
      fps: metadata.frameRate,
      frames: metadata.totalFrames,
      seconds: metadata.durationSeconds,
      markers: metadata.markerCount,
      masks: layers.layers.reduce((count, layer) => count + layer.maskCount, 0),
      score: performance.score,
      bytes,
    },
  };
});

type ExamplesPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: ExamplesPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "examples" });
  return {
    title: `${t("title")} - JSON Animation Viewer`,
    description: t("description"),
    alternates: {
      canonical: locale === "ko" ? "/ko/examples" : "/examples",
      languages: { en: "/examples", ko: "/ko/examples" },
    },
  };
}

export default async function ExamplesPage({ params }: ExamplesPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("examples");
  const nav = await getTranslations("nav");
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const interactiveVariants: ExampleVariant[] = results.map((row) => ({
    id: row.id,
    label: t(`variants.${row.id}`),
    fileName: row.fileName,
    data: row.data,
    fileSizeBytes: row.fileSizeBytes,
  }));

  return (
    <article className="mx-auto max-w-4xl px-6 py-12 text-gray-300 sm:py-16">
      <Breadcrumb locale={locale} items={[
        { name: nav("home"), href: "/" },
        { name: nav("examples"), href: "/examples" },
      ]} />
      <h1 className="mb-4 text-3xl font-bold text-white sm:text-4xl">{t("title")}</h1>
      <p className="mb-3 text-sm text-gray-400">
        byungskerlab · <time dateTime="2026-12-17">{t("publishedDate")}</time>
      </p>
      <p className="max-w-3xl text-lg leading-relaxed">{t("description")}</p>

      <ExampleLab
        title={t("labTitle")}
        playLabel={t("play")}
        pauseLabel={t("pause")}
        frameLabel={t("frame")}
        downloadLabel={t("downloadSelected")}
        variants={interactiveVariants}
      />

      <section aria-labelledby="results" className="mt-10">
        <h2 id="results" className="mb-3 text-2xl font-semibold text-white">{t("resultsTitle")}</h2>
        <p className="mb-4 leading-relaxed">{t("resultsIntro")}</p>
        <div
          className="overflow-x-auto rounded-lg border border-gray-700 focus-visible:outline-2 focus-visible:outline-blue-400"
          role="region"
          aria-labelledby="results"
          tabIndex={0}
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th scope="col" className="px-3 py-3">{t("columns.file")}</th>
                {columns.map((column) => (
                  <th key={column} scope="col" className="px-3 py-3">{t(`columns.${column}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((row) => (
                <tr key={row.id} className="border-t border-gray-700">
                  <th scope="row" className="px-3 py-3 font-medium">
                    <a href={`/lottie-samples/${row.fileName}`} download={row.fileName}
                      className="text-blue-300 underline underline-offset-4 hover:text-blue-200">
                      {t(`variants.${row.id}`)} <span className="sr-only">{row.fileName}</span>
                    </a>
                  </th>
                  {columns.map((column) => (
                    <td key={column} className="whitespace-nowrap px-3 py-3 tabular-nums">
                      {row.values[column] === null ? "—" : format.format(row.values[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-gray-400">{t("resultsScope")}</p>
      </section>

      {(["markers", "frameRate", "frameRateMismatch", "masks"] as const).map((id) => (
        <section key={id} id={id} className="mt-10 scroll-mt-6 border-t border-gray-800 pt-7">
          <h2 className="mb-3 text-xl font-semibold text-white">{t(`cases.${id}.title`)}</h2>
          <p className="max-w-3xl leading-relaxed">{t(`cases.${id}.steps`)}</p>
          <p className="mt-3 max-w-3xl leading-relaxed">{t(`cases.${id}.takeaway`)}</p>
          {id === "frameRateMismatch" ? (
            <Link href="/blog/lottie-frame-rate-case" className="mt-3 inline-block text-sm text-blue-300 underline underline-offset-4 hover:text-blue-200">
              {t("cases.frameRateMismatch.readCase")}
            </Link>
          ) : null}
        </section>
      ))}

      <nav aria-label={t("resources")} className="mt-9 flex flex-wrap gap-x-5 gap-y-3 text-sm">
        <Link href="/" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">{t("openViewer")}</Link>
        <Link href="/methodology" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">{nav("methodology")}</Link>
      </nav>
    </article>
  );
}
