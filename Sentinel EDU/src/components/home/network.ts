/** Procedural geometry for the "intelligence network" scene — abstract nodes and their nearest-neighbour links. */

export function buildNodePositions(count: number, seed = 1) {
  const positions = new Float32Array(count * 3);
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = 2.1 + rand() * 2.4;
    positions[i3] = Math.sin(phi) * Math.cos(theta) * r * 1.6;
    positions[i3 + 1] = Math.sin(phi) * Math.sin(theta) * r * 0.95;
    positions[i3 + 2] = Math.cos(phi) * r * 0.85 - 0.6;
  }
  return positions;
}

/** Connects each node to its two nearest neighbours within maxDist, capped at maxLinks segments. */
export function buildNodeLinks(
  positions: Float32Array,
  count: number,
  maxLinks: number,
  maxDist = 2.15,
) {
  const links: number[] = [];
  const maxDistSq = maxDist * maxDist;

  for (let i = 0; i < count && links.length / 6 < maxLinks; i++) {
    const ix = positions[i * 3] ?? 0;
    const iy = positions[i * 3 + 1] ?? 0;
    const iz = positions[i * 3 + 2] ?? 0;
    let bestJ = -1;
    let bestD = Infinity;
    let secondJ = -1;
    let secondD = Infinity;

    for (let j = 0; j < count; j++) {
      if (j === i) continue;
      const dx = (positions[j * 3] ?? 0) - ix;
      const dy = (positions[j * 3 + 1] ?? 0) - iy;
      const dz = (positions[j * 3 + 2] ?? 0) - iz;
      const d = dx * dx + dy * dy + dz * dz;
      if (d < bestD) {
        secondD = bestD;
        secondJ = bestJ;
        bestD = d;
        bestJ = j;
      } else if (d < secondD) {
        secondD = d;
        secondJ = j;
      }
    }

    if (bestJ >= 0 && bestD < maxDistSq) {
      links.push(
        ix,
        iy,
        iz,
        positions[bestJ * 3] ?? 0,
        positions[bestJ * 3 + 1] ?? 0,
        positions[bestJ * 3 + 2] ?? 0,
      );
    }
    if (secondJ >= 0 && secondD < maxDistSq && links.length / 6 < maxLinks) {
      links.push(
        ix,
        iy,
        iz,
        positions[secondJ * 3] ?? 0,
        positions[secondJ * 3 + 1] ?? 0,
        positions[secondJ * 3 + 2] ?? 0,
      );
    }
  }

  return new Float32Array(links);
}
