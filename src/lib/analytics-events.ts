type FileInputMethod = "file_picker" | "drag_drop";
type PreviewFailureReason = "invalid_json" | "invalid_lottie" | "file_read" | "render_error";

type ViewerAnalyticsEventParameters = {
  lottie_file_opened: { input_method: FileInputMethod };
  preview_rendered: { input_method: FileInputMethod };
  preview_failed: { failure_reason: PreviewFailureReason; input_method: FileInputMethod };
};

export type ViewerAnalyticsEvent = keyof ViewerAnalyticsEventParameters;

const productionHostnames = new Set(["json-animation-viewer.com", "www.json-animation-viewer.com"]);

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackViewerAnalyticsEvent<EventName extends ViewerAnalyticsEvent>(
  eventName: EventName,
  parameters: ViewerAnalyticsEventParameters[EventName],
) {
  if (typeof window === "undefined" || !productionHostnames.has(window.location.hostname)) return;
  window.gtag?.("event", eventName, parameters);
}
