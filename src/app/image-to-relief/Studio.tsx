"use client";
import Script from "next/script";
import { createElement } from "react";

export default function Studio() {
  return <>
    <Script src="/studio/studio.js" strategy="afterInteractive" />
    {createElement("relief-studio", null, "Opening the local workspace…")}
    <noscript>Enable JavaScript to run the relief converter on your device.</noscript>
  </>;
}
