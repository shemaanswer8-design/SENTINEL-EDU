import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import * as THREE from "three";

import { getPageProgress, sceneOpacityForProgress, subscribePageProgress } from "./motion";
import { buildNodeLinks, buildNodePositions } from "./network";
import { readCssVarColor } from "./readThemeColor";

const MAX_NODES = 240;
const HIGHLIGHT_COUNT = 14;

function Network({ nodeCount }: { nodeCount: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const highlightRef = useRef<THREE.Points>(null);
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(getPageProgress());

  const { positions, links, highlightPositions, colorPrimary, colorViolet } = useMemo(() => {
    const positions = buildNodePositions(nodeCount, 7);
    const links = buildNodeLinks(positions, nodeCount, Math.round(nodeCount * 1.6));
    const highlightPositions = new Float32Array(HIGHLIGHT_COUNT * 3);
    for (let i = 0; i < HIGHLIGHT_COUNT; i++) {
      const stride = Math.floor(nodeCount / HIGHLIGHT_COUNT);
      const idx = (i * stride) % nodeCount;
      highlightPositions[i * 3] = positions[idx * 3] ?? 0;
      highlightPositions[i * 3 + 1] = positions[idx * 3 + 1] ?? 0;
      highlightPositions[i * 3 + 2] = positions[idx * 3 + 2] ?? 0;
    }
    return {
      positions,
      links,
      highlightPositions,
      colorPrimary: readCssVarColor("--primary", 0x6ee7f0),
      colorViolet: readCssVarColor("--violet", 0xa78bfa),
    };
  }, [nodeCount]);

  useEffect(() => subscribePageProgress((p) => (progressRef.current = p)), []);

  useFrame((state, delta) => {
    const p = progressRef.current;
    const opacity = sceneOpacityForProgress(p);
    const fullness = 0.62 + p * 0.38;
    const t = state.clock.elapsedTime;

    if (pointsRef.current) {
      const mat = pointsRef.current.material as THREE.PointsMaterial;
      mat.opacity = opacity * 0.95;
      pointsRef.current.geometry.setDrawRange(0, Math.round(nodeCount * fullness));
    }
    if (linesRef.current) {
      const mat = linesRef.current.material as THREE.LineBasicMaterial;
      mat.opacity = opacity * 0.4;
      const segCount = Math.floor((links.length / 6) * fullness) * 2;
      linesRef.current.geometry.setDrawRange(0, segCount);
    }
    if (highlightRef.current) {
      const mat = highlightRef.current.material as THREE.PointsMaterial;
      const pulse = 0.6 + Math.sin(t * 1.6) * 0.4;
      mat.opacity = opacity * pulse;
      mat.size = 0.09 + Math.sin(t * 1.6) * 0.02;
    }
    if (groupRef.current) {
      const targetY = state.pointer.x * 0.22;
      const targetX = -state.pointer.y * 0.12;
      groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * 0.03;
      groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.03;
      groupRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <group ref={groupRef}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={colorPrimary}
          size={0.05}
          sizeAttenuation
          transparent
          opacity={0.95}
          depthWrite={false}
        />
      </points>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[links, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={colorViolet} transparent opacity={0.4} depthWrite={false} />
      </lineSegments>
      <points ref={highlightRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[highlightPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={colorPrimary}
          size={0.09}
          sizeAttenuation
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export function SceneCanvasInternal({
  nodeCount = MAX_NODES,
  reduceMotion = false,
}: {
  nodeCount?: number;
  reduceMotion?: boolean;
}) {
  const [visible, setVisible] = useState(
    typeof document === "undefined" ? true : document.visibilityState === "visible",
  );

  useEffect(() => {
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // reduceMotion: render once and go static. Otherwise: continuous while visible, paused when tabbed away.
  const frameloop = reduceMotion ? "demand" : visible ? "always" : "never";

  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 42 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={frameloop}
      style={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}
    >
      <AdaptiveDpr pixelated />
      <Network nodeCount={nodeCount} />
    </Canvas>
  );
}
