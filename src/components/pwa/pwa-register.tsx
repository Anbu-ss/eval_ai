"use client";

import { useEffect } from "react";

/**
 * Registers the EvalAI PWA service worker in supporting browsers.
 * Active in production builds (and localhost HTTPS/dev testing).
 */
export function PwaRegister() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production"
    ) {
      return;
    }

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => {
        console.error("Failed to register EvalAI service worker:", error);
      });
  }, []);

  return null;
}
