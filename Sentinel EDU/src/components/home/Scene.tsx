import { lazy, Suspense, useEffect, useState } from "react";

import { useApp } from "@/lib/app-context";
import { SceneFallback } from "./SceneFallback";

const SceneCanvasInternal = lazy(() =>
  import("./SceneCanvasInternal").then((m) => ({ default: m.SceneCanvasInternal })),
);

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

/**
 * The WebGL scene is decorative, so it only loads when the device can clearly afford it.
 * Anything doubtful gets the lightweight SVG fallback: coarse pointers (phones/tablets),
 * narrow screens, Data Saver, slow connections, low memory/CPU, reduced-motion, no WebGL.
 */
function detectCapability() {
  const nav = navigator as NavigatorHints;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.innerWidth < 820;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = nav.connection?.saveData === true;
  const slowNetwork = /(^|-)2g$/.test(nav.connection?.effectiveType ?? "");
  const lowMemory = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
  const lowCpu = typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4;
  if (coarsePointer || narrow || prefersReducedMotion || saveData || slowNetwork) return false;
  if (lowMemory || lowCpu) return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The persistent, single-instance visual centerpiece. Renders the real WebGL scene only on
 * capable desktop hardware; everything else (mobile, coarse pointer, no WebGL, first paint
 * before hydration) gets the cheap CSS/SVG fallback so the hero never waits on a 3D bundle.
 */
export function Scene() {
  const { reduceMotion, resolvedTheme } = useApp();
  const [capable, setCapable] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setCapable(detectCapability());
  }, []);

  if (!mounted || !capable || reduceMotion) {
    return <SceneFallback animated={mounted && !reduceMotion} />;
  }

  return (
    <Suspense fallback={<SceneFallback animated={false} />}>
      {/* key: remount on theme change so the scene re-reads the live colour tokens */}
      <SceneCanvasInternal key={resolvedTheme} nodeCount={240} reduceMotion={reduceMotion} />
    </Suspense>
  );
}
