import { createContext, createElement, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import { useApp } from "@/lib/app-context";
import { getPageProgress, setPageProgress, subscribePageProgress } from "./motion";

// Registered at module scope (not inside an effect) so it runs before any section's
// useLayoutEffect creates a ScrollTrigger — gsap is SSR-safe and this call touches no DOM.
gsap.registerPlugin(ScrollTrigger);

type HomeMotionContextValue = {
  reduceMotion: boolean;
  scrollToId: (id: string) => void;
};

const HomeMotionContext = createContext<HomeMotionContextValue | null>(null);

export function HomeMotionProvider({ children }: { children: ReactNode }) {
  const { reduceMotion } = useApp();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!reduceMotion) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      lenisRef.current = lenis;
      rafCallback = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
      lenis.on("scroll", ScrollTrigger.update);
    }

    const master = ScrollTrigger.create({
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => setPageProgress(self.progress),
    });

    return () => {
      master.kill();
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
      lenisRef.current = null;
      setPageProgress(0);
    };
  }, [reduceMotion]);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: 0 });
    } else {
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  };

  return createElement(
    HomeMotionContext.Provider,
    { value: { reduceMotion, scrollToId } },
    children,
  );
}

export function useHomeMotion() {
  const ctx = useContext(HomeMotionContext);
  if (!ctx) throw new Error("useHomeMotion must be used inside HomeMotionProvider");
  return ctx;
}

/** Live scroll progress (0 -> 1) for components that must re-render, e.g. simple opacity swaps. */
export function useScrollProgressState() {
  const [progress, setProgress] = useState(getPageProgress());
  useEffect(() => subscribePageProgress(setProgress), []);
  return progress;
}
