"use client";

import { useEffect } from "react";

// Registers the PWA service worker (passthrough — no caching, see public/sw.js).
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);
  return null;
}
