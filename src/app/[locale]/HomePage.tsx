"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { LottiePlayer } from "lottie-web";
import { AnalysisResult } from "@/components/analysis/AnalysisResult";
import { BackgroundSection } from "@/components/player/BackgroundSection";
import {
  LottiePlayerStage,
  type LottiePlayerHandle,
} from "@/components/player/LottiePlayerStage";
import { PlayerControlsSection } from "@/components/player/PlayerControlsSection";
import type { PlayerState } from "@/components/player/types";
import type { LottieJson } from "@/lib/lottie-analyzer";
import { trackViewerAnalyticsEvent } from "@/lib/analytics-events";
import { isLottieJson } from "@/lib/lottie-file";
import { pulseSample } from "@/content/pulse-sample";

const DEFAULT_PLAYER_STATE: PlayerState = {
  speed: 1,
  direction: 1,
  loopMode: "loop",
  segment: null,
  background: { kind: "transparent" },
};

type AnimationFile = {
  data: LottieJson;
  fileName: string;
  fileSizeBytes: number;
};

type FileInputMethod = "file_picker" | "drag_drop";
type FileSource = FileInputMethod | "sample";

export default function Home() {
  const t = useTranslations("home");
  const [lottie, setLottie] = useState<LottiePlayer | null>(null);
  const [file, setFile] = useState<AnimationFile>(pulseSample);
  const { data, fileName, fileSizeBytes } = file;
  const isSample = file === pulseSample;
  const [fileError, setFileError] = useState<string | null>(null);
  const [playerState, setPlayerState] =
    useState<PlayerState>(DEFAULT_PLAYER_STATE);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [frameCount, setFrameCount] = useState<number | null>(null);
  const totalFrames = frameCount ?? (data.op ?? 0) - (data.ip ?? 0);
  const frameRate = data.fr ?? 0;
  const [isPlaying, setIsPlaying] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileReaderRef = useRef<FileReader | null>(null);
  const playerHandleRef = useRef<LottiePlayerHandle | null>(null);
  const fileSourceRef = useRef<FileSource>("sample");
  const previewRenderedTrackedRef = useRef(false);
  const previewFailedTrackedRef = useRef(false);

  useEffect(() => {
    const loadLottie = async () => {
      try {
        const lottieModule = await import("lottie-web");
        setLottie(lottieModule.default);
      } catch (error) {
        console.error("Failed to load lottie-web:", error);
      }
    };

    void loadLottie();
    return () => fileReaderRef.current?.abort();
  }, []);

  const openFile = (selected: AnimationFile, source: FileSource = "sample") => {
    fileSourceRef.current = source;
    previewRenderedTrackedRef.current = false;
    previewFailedTrackedRef.current = false;
    setFile(selected);
    setPlayerState(DEFAULT_PLAYER_STATE);
    setCurrentFrame(0);
    setFrameCount(null);
    setIsPlaying(false);
    if (source !== "sample") {
      trackViewerAnalyticsEvent("lottie_file_opened", { input_method: source });
    }
  };

  const loadFile = (file: File, source: FileInputMethod) => {
    setFileError(null);
    fileReaderRef.current?.abort();
    const reader = new FileReader();
    fileReaderRef.current = reader;
    reader.onload = () => {
      let parsedData: unknown;
      try {
        parsedData = JSON.parse(String(reader.result));
      } catch {
        trackViewerAnalyticsEvent("preview_failed", { failure_reason: "invalid_json", input_method: source });
        setFileError(t("invalidFile"));
        return;
      }
      if (!isLottieJson(parsedData)) {
        trackViewerAnalyticsEvent("preview_failed", { failure_reason: "invalid_lottie", input_method: source });
        setFileError(t("invalidFile"));
        return;
      }
      openFile({ data: parsedData, fileName: file.name, fileSizeBytes: file.size }, source);
    };
    reader.onerror = () => {
      trackViewerAnalyticsEvent("preview_failed", { failure_reason: "file_read", input_method: source });
      setFileError(t("readError"));
    };
    reader.onerror = () => setFileError(t("readError"));
    reader.onloadend = () => {
      if (fileReaderRef.current === reader) fileReaderRef.current = null;
    };
    reader.readAsText(file);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) loadFile(file, "file_picker");
    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) loadFile(file, "drag_drop");
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleSampleClick = () => {
    if (!isSample) {
      fileReaderRef.current?.abort();
      setFileError(null);
      openFile(pulseSample, "sample");
    } else if (isPlaying) {
      playerHandleRef.current?.pause();
    } else {
      playerHandleRef.current?.play();
    }
  };

  const handlePlayerReady = useCallback((total: number) => {
    setFrameCount(total);
    if (fileSourceRef.current !== "sample" && !previewRenderedTrackedRef.current) {
      previewRenderedTrackedRef.current = true;
      trackViewerAnalyticsEvent("preview_rendered", { input_method: fileSourceRef.current });
    }
  }, []);

  const handlePreviewFailure = useCallback(() => {
    if (fileSourceRef.current === "sample" || previewFailedTrackedRef.current) return;
    previewFailedTrackedRef.current = true;
    trackViewerAnalyticsEvent("preview_failed", {
      failure_reason: "render_error",
      input_method: fileSourceRef.current,
    });
  }, []);

  const updatePlayerState = (partial: Partial<PlayerState>) => {
    setPlayerState((prev) => ({ ...prev, ...partial }));
  };

  return (
    <div className="flex flex-col items-center bg-gray-900">
      <section className="flex w-full flex-col items-center px-6 py-10 sm:py-14">
        <h1 className="mb-2 text-center text-4xl font-extrabold text-white sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mb-2 text-center text-gray-300 sm:text-lg">
          {t("subtitle")}
        </p>
        <p className="mb-6 text-center text-sm text-gray-400">
          {t("privacyNote")}
        </p>
        <input
          type="file"
          accept=".json"
          onChange={handleFileUpload}
          className="hidden"
          ref={fileInputRef}
        />
        <div className="mb-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="cursor-pointer rounded-lg border border-blue-300/30 bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            onClick={() => fileInputRef.current?.click()}
          >
            {t("selectFile")}
          </button>
          <button
            type="button"
            className="cursor-pointer rounded-lg border border-gray-700 px-6 py-3 text-gray-200 transition-colors hover:border-gray-500 hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-wait disabled:opacity-60"
            onClick={handleSampleClick}
            disabled={isSample && frameCount === null}
          >
            {isSample ? t(isPlaying ? "pauseSample" : "playSample") : t("openSample")}
          </button>
        </div>
        {fileError ? (
          <p
            className="mb-4 max-w-md rounded-md border border-red-500/40 bg-red-950/40 px-4 py-3 text-center text-sm text-red-200"
            role="alert"
          >
            {fileError}
          </p>
        ) : null}

        <div
          className="relative w-full max-w-md"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          aria-label={t("dropHere")}
          role="region"
        >
          <LottiePlayerStage
            lottie={lottie}
            data={data}
            label={t("previewLabel", { fileName })}
            autoplay={!isSample}
            state={playerState}
            onFrame={setCurrentFrame}
            onReady={handlePlayerReady}
            onFailure={handlePreviewFailure}
            onPlayStateChange={setIsPlaying}
            handleRef={playerHandleRef}
          />
          {isSample && frameCount === null && (
            <Image
              src="/lottie-samples/signal-pulse-poster.png"
              alt=""
              fill
              sizes="(max-width: 496px) 90vw, 448px"
              unoptimized
              className="pointer-events-none object-contain"
            />
          )}
        </div>

        <div className="mt-3 w-full max-w-md text-center">
          <p className="break-all text-sm font-medium text-gray-200">{fileName}</p>
          <p className="animation-size mt-1 text-sm text-gray-400">
            {t("animationSize")} {data.w} x {data.h}
          </p>
          {isSample && (
            <p className="mt-3 text-sm">
              <Link href="/examples" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">
                {t("sampleDetails")}
              </Link>
            </p>
          )}
        </div>
      </section>

      <section className="w-full max-w-5xl mx-auto px-6 pb-16">
        <h2 className="mb-5 text-2xl font-semibold text-white">{t("analysisTitle")}</h2>
        <div className="flex flex-col gap-4">
          <PlayerControlsSection
            state={playerState}
            onChange={updatePlayerState}
            playerHandle={playerHandleRef}
            currentFrame={currentFrame}
            totalFrames={totalFrames}
            frameRate={frameRate}
            isPlaying={isPlaying}
          />
          <BackgroundSection
            value={playerState.background}
            onChange={(background) => updatePlayerState({ background })}
          />
        </div>
        <div className="mt-4">
          <AnalysisResult
            key={fileName}
            data={data}
            fileSizeBytes={fileSizeBytes}
            fileName={fileName}
          />
        </div>
      </section>

      <section className="w-full max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          {t("howItWorks")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-500/10 rounded-full flex items-center justify-center">
              <span className="text-3xl">1</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">{t("step1Title")}</h3>
            <p className="text-gray-400">
              {t("step1Desc")}
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-500/10 rounded-full flex items-center justify-center">
              <span className="text-3xl">2</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">{t("step2Title")}</h3>
            <p className="text-gray-400">
              {t("step2Desc")}
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-500/10 rounded-full flex items-center justify-center">
              <span className="text-3xl">3</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">{t("step3Title")}</h3>
            <p className="text-gray-400">
              {t("step3Desc")}
            </p>
          </div>
        </div>
      </section>

      <section className="w-full max-w-5xl mx-auto px-6 py-16 border-t border-gray-800">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          {t("whyChoose")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-3">{t("privacyTitle")}</h3>
            <p className="text-gray-400 leading-relaxed">
              {t("privacyDesc")}
            </p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-3">{t("fastTitle")}</h3>
            <p className="text-gray-400 leading-relaxed">
              {t("fastDesc")}
            </p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-3">{t("everywhereTitle")}</h3>
            <p className="text-gray-400 leading-relaxed">
              {t("everywhereDesc")}
            </p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-3">{t("devFriendlyTitle")}</h3>
            <p className="text-gray-400 leading-relaxed">
              {t("devFriendlyDesc")}
            </p>
          </div>
        </div>
      </section>

      <section className="w-full max-w-3xl mx-auto px-6 py-16 border-t border-gray-800">
        <h2 className="text-3xl font-bold text-white text-center mb-6">
          {t("whatAreLottie")}
        </h2>
        <div className="text-gray-400 leading-relaxed space-y-4">
          <p>{t("lottieDesc1")}</p>
          <p>{t("lottieDesc2")}</p>
          <p>{t("lottieDesc3")}</p>
        </div>
      </section>

      <section className="w-full max-w-5xl mx-auto px-6 py-16 border-t border-gray-800">
        <h2 className="text-3xl font-bold text-white text-center mb-8">
          {t("learnMore")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            href="/guide"
            className="block bg-gray-800/50 rounded-lg p-6 border border-gray-700 hover:border-blue-500/50 transition-colors"
          >
            <h3 className="text-lg font-semibold text-white mb-2">{t("learnGuideTitle")}</h3>
            <p className="text-gray-400 text-sm">
              {t("learnGuideDesc")}
            </p>
          </Link>
          <Link
            href="/methodology"
            className="block bg-gray-800/50 rounded-lg p-6 border border-gray-700 hover:border-blue-500/50 transition-colors"
          >
            <h3 className="text-lg font-semibold text-white mb-2">{t("learnMethodologyTitle")}</h3>
            <p className="text-gray-400 text-sm">
              {t("learnMethodologyDesc")}
            </p>
          </Link>
          <Link
            href="/blog"
            className="block bg-gray-800/50 rounded-lg p-6 border border-gray-700 hover:border-blue-500/50 transition-colors"
          >
            <h3 className="text-lg font-semibold text-white mb-2">{t("learnBlogTitle")}</h3>
            <p className="text-gray-400 text-sm">
              {t("learnBlogDesc")}
            </p>
          </Link>
          <Link
            href="/about"
            className="block bg-gray-800/50 rounded-lg p-6 border border-gray-700 hover:border-blue-500/50 transition-colors"
          >
            <h3 className="text-lg font-semibold text-white mb-2">{t("learnAboutTitle")}</h3>
            <p className="text-gray-400 text-sm">
              {t("learnAboutDesc")}
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
