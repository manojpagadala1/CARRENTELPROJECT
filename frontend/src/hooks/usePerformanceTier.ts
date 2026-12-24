import { useEffect, useState } from "react";

export type PerformanceTier = "high" | "medium" | "low";

export function usePerformanceTier(): { tier: PerformanceTier; webglSupported: boolean } {
  const [state, setState] = useState<{ tier: PerformanceTier; webglSupported: boolean }>({
    tier: "high",
    webglSupported: true,
  });

  useEffect(() => {
    let webglSupported = false;
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      webglSupported = Boolean(gl);
    } catch {
      webglSupported = false;
    }

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const cores = navigator.hardwareConcurrency || 4;
    const memory = (navigator as any).deviceMemory || 8;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let tier: PerformanceTier = "high";
    if (!webglSupported || reduced || memory <= 2 || cores <= 2) {
      tier = "low";
    } else if (isMobile || memory <= 4 || cores <= 4) {
      tier = "medium";
    }

    setState({ tier, webglSupported });
  }, []);

  return state;
}
