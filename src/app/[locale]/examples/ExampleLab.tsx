"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LottiePlayer } from "lottie-web";
import { AnalysisResult } from "@/components/analysis/AnalysisResult";
import {
  LottiePlayerStage,
  type LottiePlayerHandle,
} from "@/components/player/LottiePlayerStage";
import type { PlayerState } from "@/components/player/types";
import type { LottieJson } from "@/lib/lottie-analyzer";

export interface ExampleVariant {
  id: string;
  label: string;
  fileName: string;
  data: LottieJson;
  fileSizeBytes: number;
}

interface ExampleLabProps {
  title: string;
  playLabel: string;
  pauseLabel: string;
  frameLabel: string;
  downloadLabel: string;
  variants: ExampleVariant[];
}

const PLAYER_STATE: PlayerState = {
  speed: 1,
  direction: 1,
  loopMode: "loop",
  segment: null,
  background: { kind: "transparent" },
};

export default function ExampleLab({
  title,
  playLabel,
  pauseLabel,
  frameLabel,
  downloadLabel,
  variants,
}: ExampleLabProps) {
  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? "");
  const selected = variants.find((variant) => variant.id === selectedId) ?? variants[0];
  const [lottie, setLottie] = useState<LottiePlayer | null>(null);
  const [frameCount, setFrameCount] = useState<number | null>(null);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const playerHandleRef = useRef<LottiePlayerHandle | null>(null);

  useEffect(() => {
    let mounted = true;
    void import("lottie-web")
      .then((module) => {
        if (mounted) setLottie(module.default);
      })
      .catch((error) => console.error("Failed to load lottie-web:", error));

    return () => {
      mounted = false;
    };
  }, []);

  const handleFrame = useCallback((frame: number) => {
    setCurrentFrame(frame);
  }, []);

  const handleReady = useCallback((total: number) => {
    setFrameCount(total);
  }, []);

  const handlePlayStateChange = useCallback((playing: boolean) => {
    setIsPlaying(playing);
  }, []);

  const selectVariant = (id: string) => {
    setSelectedId(id);
    setFrameCount(null);
    setCurrentFrame(0);
    setIsPlaying(false);
  };

  if (!selected) return null;

  return (
    <section aria-labelledby="example-lab-title" className="mt-10 rounded-xl border border-gray-700 bg-gray-800/40 p-5 sm:p-7">
      <h2 id="example-lab-title" className="mb-2 text-2xl font-semibold text-white">
        {title}
      </h2>
      <div role="tablist" aria-label={title} className="mb-5 flex flex-wrap gap-2">
        {variants.map((variant) => (
          <button
            key={variant.id}
            id={`example-tab-${variant.id}`}
            type="button"
            role="tab"
            aria-selected={selected.id === variant.id}
            aria-controls="example-lab-panel"
            onClick={() => selectVariant(variant.id)}
            className={`rounded-md border px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
              selected.id === variant.id
                ? "border-blue-400 bg-blue-950/60 text-blue-100"
                : "border-gray-700 text-gray-300 hover:bg-gray-800"
            }`}
          >
            {variant.label}
          </button>
        ))}
      </div>

      <div
        id="example-lab-panel"
        role="tabpanel"
        aria-labelledby={`example-tab-${selected.id}`}
        className="grid min-w-0 gap-6"
      >
        <div className="min-w-0">
          <LottiePlayerStage
            key={selected.id}
            lottie={lottie}
            data={selected.data}
            label={`${selected.label}: ${selected.fileName}`}
            autoplay={false}
            state={PLAYER_STATE}
            onFrame={handleFrame}
            onReady={handleReady}
            onPlayStateChange={handlePlayStateChange}
            handleRef={playerHandleRef}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                if (isPlaying) playerHandleRef.current?.pause();
                else playerHandleRef.current?.play();
              }}
              disabled={frameCount === null}
              className="rounded-md border border-gray-600 bg-gray-900/70 px-4 py-2 text-sm text-white hover:bg-gray-800 disabled:cursor-wait disabled:opacity-50"
            >
              {isPlaying ? pauseLabel : playLabel}
            </button>
            <a
              href={`/lottie-samples/${selected.fileName}`}
              download={selected.fileName}
              className="text-sm text-blue-300 underline underline-offset-4 hover:text-blue-200"
            >
              {downloadLabel}
            </a>
          </div>
          <label className="mt-4 block text-sm text-gray-300">
            <span className="flex items-center justify-between gap-3">
              <span>{frameLabel}</span>
              <span className="font-mono tabular-nums">
                {Math.round(currentFrame)} / {frameCount ?? "—"}
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={frameCount && frameCount > 0 ? frameCount : 1}
              step={1}
              value={Math.round(currentFrame)}
              disabled={frameCount === null}
              onChange={(event) => playerHandleRef.current?.goToFrame(Number(event.target.value))}
              className="mt-2 w-full accent-sky-500 disabled:opacity-50"
              aria-label={frameLabel}
            />
          </label>
        </div>

        <div className="min-w-0">
          <p className="mb-4 break-all text-sm text-gray-400">{selected.fileName}</p>
          <AnalysisResult
            key={selected.fileName}
            data={selected.data}
            fileSizeBytes={selected.fileSizeBytes}
            fileName={selected.fileName}
          />
        </div>
      </div>
    </section>
  );
}
