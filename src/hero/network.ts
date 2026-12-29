/** A point in 3D space. */
export type Point = [x: number, y: number, z: number];

/** Nodes and the links between them. */
export interface Network {
  nodes: Point[];
  links: [from: number, to: number][];
  neighbors: number[][]; // For each node, the nodes it links to
}

const CANDIDATES = 12; // Spots tried for each node. The one furthest from the others wins

/** The straight-line distance between two points. */
export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * Spreads nodes evenly through a box, without a visible grid.
 * @param count - How many nodes
 * @param size - Width, height and depth of the box
 * @param random - Returns numbers from 0 up to 1
 * @returns The nodes, centered on 0
 */
function placeNodes(count: number, size: Point, random: () => number): Point[] {
  const nodes: Point[] = [];
  const randomPoint = () => size.map((length) => (random() - 0.5) * length) as Point;
  while (nodes.length < count) {
    let best = randomPoint();
    let bestGap = -1;
    for (let i = 0; i < CANDIDATES; i++) {
      const candidate = randomPoint();
      const gap = Math.min(...nodes.map((node) => distance(node, candidate)));
      if (gap > bestGap) [best, bestGap] = [candidate, gap];
    }
    nodes.push(best);
  }
  return nodes;
}

/**
 * Counts the hops from one node to every other, like a traceroute.
 * @param neighbors - For each node, the nodes it links to
 * @param start - The node to start from
 * @returns Hops for each node, or Infinity when there is no way to reach it
 */
export function hopsFrom(neighbors: number[][], start: number): number[] {
  const hops = neighbors.map(() => Infinity);
  hops[start] = 0;
  const queue = [start];
  for (const node of queue) {
    for (const next of neighbors[node]!) {
      if (hops[next] !== Infinity) continue;
      hops[next] = hops[node]! + 1;
      queue.push(next);
    }
  }
  return hops;
}

/**
 * Builds a network where every node can reach every other.
 * @param count - How many nodes
 * @param size - Width, height and depth of the space to fill
 * @param linksPerNode - How many of its nearest nodes each one links to
 * @param random - Returns numbers from 0 up to 1
 * @returns The network
 */
export function buildNetwork(count: number, size: Point, linksPerNode: number, random = Math.random): Network {
  const nodes = placeNodes(count, size, random);
  const links: Network["links"] = [];
  const neighbors: number[][] = nodes.map(() => []);
  const connect = (a: number, b: number) => {
    if (a === b || neighbors[a]!.includes(b)) return;
    links.push([a, b]);
    neighbors[a]!.push(b);
    neighbors[b]!.push(a);
  };

  nodes.forEach((node, index) => {
    const byDistance = nodes.map((_, other) => other).sort((a, b) => distance(nodes[a]!, node) - distance(nodes[b]!, node));
    byDistance.slice(1, linksPerNode + 1).forEach((other) => connect(index, other)); // The nearest is itself
  });

  // Join any island to the closest node of the main group
  for (;;) {
    const hops = hopsFrom(neighbors, 0);
    const island = hops.indexOf(Infinity);
    if (island === -1) break;
    const reachable = hops.flatMap((hop, index) => (hop === Infinity ? [] : [index]));
    const gap = (index: number) => distance(nodes[index]!, nodes[island]!);
    connect(island, reachable.reduce((best, index) => (gap(index) < gap(best) ? index : best)));
  }
  return { nodes, links, neighbors };
}
