"use client";

import { useEffect, useState } from "react";
import { WifiOff, Wifi } from "lucide-react";

export function OfflineBanner() {
  const [online, setOnline] = useState(true);
  const [showRestored, setShowRestored] = useState(false);

  useEffect(() => {
    // Set initial state
    setOnline(navigator.onLine);

    function handleOffline() {
      setOnline(false);
      setShowRestored(false);
    }

    function handleOnline() {
      setOnline(true);
      setShowRestored(true);
      // Hide the "restored" message after 3 seconds
      setTimeout(() => setShowRestored(false), 3000);
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (online && !showRestored) return null;

  if (!online) {
    return (
      <div
        role="alert"
        className="fixed top-0 left-0 right-0 z-[9999] flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
        style={{ background: "#b91c1c" }}
      >
        <WifiOff className="w-4 h-4 shrink-0" />
        <span>
          You are offline. Grades and certificates are available from cache.
          <strong className="ml-1">Submissions are disabled</strong> until you reconnect.
        </span>
      </div>
    );
  }

  // Connection restored banner
  return (
    <div
      role="status"
      className="fixed top-0 left-0 right-0 z-[9999] flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-opacity"
      style={{ background: "oklch(0.52 0.14 148)" }}
    >
      <Wifi className="w-4 h-4 shrink-0" />
      <span>Connection restored — you're back online.</span>
    </div>
  );
}
