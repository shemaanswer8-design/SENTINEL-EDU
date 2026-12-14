import { useEffect, useLayoutEffect } from "react";

/** Avoids React's SSR warning for useLayoutEffect on this TanStack Start (SSR) app. */
export const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;
