import * as THREE from "three";

/** Resolves any CSS color string (oklch included) to a THREE.Color via a 1x1 canvas sample. */
function sampleColor(cssValue: string, fallbackHex: number) {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return new THREE.Color(fallbackHex);
    ctx.fillStyle = cssValue;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return new THREE.Color((r ?? 0) / 255, (g ?? 0) / 255, (b ?? 0) / 255);
  } catch {
    return new THREE.Color(fallbackHex);
  }
}

/** Reads a design-token CSS variable (e.g. "--primary") so the scene matches the live theme. */
export function readCssVarColor(varName: string, fallbackHex: number) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return new THREE.Color(fallbackHex);
  }
  const value = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  if (!value) return new THREE.Color(fallbackHex);
  return sampleColor(value, fallbackHex);
}
