import pulseJson from "../../public/lottie-samples/signal-pulse.json";
import { isLottieJson } from "@/lib/lottie-file";

if (!isLottieJson(pulseJson)) {
  throw new Error("The bundled Signal Pulse sample must be a Lottie animation.");
}

export function sampleSizeBytes(data: object): number {
  return new TextEncoder().encode(JSON.stringify(data, null, 2) + "\n").length;
}

export const pulseSample = {
  data: pulseJson,
  fileName: "signal-pulse.json",
  fileSizeBytes: sampleSizeBytes(pulseJson),
};
