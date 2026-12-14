/**
 * Tiny external store for whole-page scroll progress (0 -> 1), written by
 * HomeMotionProvider's master ScrollTrigger and read by Scene.tsx. Kept outside
 * React state so the WebGL render loop can read it every frame without re-rendering.
 */
type Listener = (progress: number) => void;

const listeners = new Set<Listener>();
let current = 0;

export function setPageProgress(value: number) {
  current = value;
  for (const listener of listeners) listener(value);
}

export function getPageProgress() {
  return current;
}

export function subscribePageProgress(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Shared visibility envelope for the scene (WebGL and CSS fallback alike): prominent through
 * the hero (progress ~0), fades low while the product sections carry the story, and returns
 * for the final section.
 */
export function sceneOpacityForProgress(p: number) {
  if (p < 0.16) return 1;
  if (p < 0.26) return lerp(1, 0.08, (p - 0.16) / 0.1);
  if (p < 0.86) return 0.08;
  if (p < 0.96) return lerp(0.08, 1, (p - 0.86) / 0.1);
  return 1;
}
