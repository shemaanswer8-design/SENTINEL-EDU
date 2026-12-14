import { useMemo } from "react";

import { buildNodeLinks, buildNodePositions } from "./network";
import { sceneOpacityForProgress } from "./motion";
import { useScrollProgressState } from "./useScrollOrchestration";

const NODE_COUNT = 56;

/** Lightweight CSS/SVG constellation used on mobile, low-end or reduced-motion — no canvas, no WebGL. */
export function SceneFallback({ animated = true }: { animated?: boolean }) {
  const progress = useScrollProgressState();
  const sceneOpacity = animated ? sceneOpacityForProgress(progress) : 1;

  const { nodes, links } = useMemo(() => {
    const positions = buildNodePositions(NODE_COUNT, 11);
    const linkPositions = buildNodeLinks(positions, NODE_COUNT, NODE_COUNT);
    const project = (x: number, y: number) => ({ x: 50 + x * 9, y: 50 + y * 11 });

    const nodes = Array.from({ length: NODE_COUNT }, (_, i) =>
      project(positions[i * 3] ?? 0, positions[i * 3 + 1] ?? 0),
    );
    const links: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let i = 0; i < linkPositions.length; i += 6) {
      const a = project(linkPositions[i] ?? 0, linkPositions[i + 1] ?? 0);
      const b = project(linkPositions[i + 3] ?? 0, linkPositions[i + 4] ?? 0);
      links.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
    return { nodes, links };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      <div className="grid-lines absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_50%_20%,black,transparent_75%)]" />
      <div style={{ opacity: sceneOpacity, transition: "opacity 0.5s ease-out" }}>
        <div
          className={`absolute top-[-20%] left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px] ${animated ? "animate-drift" : ""}`}
        />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          className={`absolute inset-0 h-full w-full opacity-70 ${animated ? "animate-drift" : ""}`}
          style={{ animationDuration: "40s" }}
        >
          <g className="text-violet" stroke="currentColor" strokeWidth="0.12" strokeOpacity="0.35">
            {links.map((l, i) => (
              <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
            ))}
          </g>
          <g className="text-primary" fill="currentColor">
            {nodes.map((n, i) => (
              <circle key={i} cx={n.x} cy={n.y} r={0.55} opacity={0.75} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
