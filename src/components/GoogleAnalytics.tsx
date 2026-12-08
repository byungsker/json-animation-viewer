"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

const measurementId = "G-R4W1QHN9NR";

function getPageReferrer(previousPathname: string | null) {
  if (previousPathname) {
    return `${window.location.origin}${previousPathname}`;
  }
  if (!document.referrer) {
    return undefined;
  }

  const referrer = new URL(document.referrer);
  return `${referrer.origin}${referrer.pathname}`;
}

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const [scriptReady, setScriptReady] = useState(false);
  const previousPathname = useRef<string | null>(null);

  useEffect(() => {
    if (!scriptReady || !window.gtag || previousPathname.current === pathname) {
      return;
    }

    const pageLocation = `${window.location.origin}${pathname}`;
    const pageReferrer = getPageReferrer(previousPathname.current);
    previousPathname.current = pathname;
    window.gtag("config", measurementId, {
      update: true,
      send_page_view: false,
      page_title: document.title,
      page_location: pageLocation,
      page_path: pathname,
      page_referrer: pageReferrer,
    });
    window.gtag("event", "page_view", {
      page_title: document.title,
      page_location: pageLocation,
      page_path: pathname,
      page_referrer: pageReferrer,
    });
  }, [pathname, scriptReady]);

  return (
    <>
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function gtag(){window.dataLayer.push(arguments);};
window.gtag('js', new Date());
window.gtag('config', '${measurementId}', {
  send_page_view: false,
  page_title: document.title,
  page_location: window.location.origin + window.location.pathname,
  page_path: window.location.pathname,
  page_referrer: document.referrer
    ? new URL(document.referrer).origin + new URL(document.referrer).pathname
    : undefined,
  allow_google_signals: false,
  allow_ad_personalization_signals: false
});`}
      </Script>
      <Script
        id="google-analytics"
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
    </>
  );
}
