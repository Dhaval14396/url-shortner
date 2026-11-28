"use client";

import { useEffect, useState } from "react";

// Flags slow network requests after a delay while loading is active
export function useSlowNetwork(loading, delayMs = 15000) {
  const [slowNetwork, setSlowNetwork] = useState(false);

  useEffect(() => {
    if (!loading) return;

    const timer = setTimeout(() => {
      setSlowNetwork(true);
    }, delayMs);

    return () => {
      clearTimeout(timer);
      setSlowNetwork(false);
    };
  }, [loading, delayMs]);

  return slowNetwork;
}
