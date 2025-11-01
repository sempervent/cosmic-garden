export type Vec = { x: number; y: number };

export type NodeTarget = {
  id: string;
  kind: 'seed' | 'god';
  cx: number;
  cy: number;
  R: number;
};

export function svgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Vec {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: clientX, y: clientY };
  const inv = (ctm as DOMMatrix).inverse();
  const p = pt.matrixTransform(inv);
  return { x: p.x, y: p.y };
}

export function nearestNodeAt(nodes: NodeTarget[], p: Vec, maxR = 28): NodeTarget | null {
  let best: { node: NodeTarget; d: number } | null = null;
  for (const n of nodes) {
    const d = Math.hypot(p.x - n.cx, p.y - n.cy);
    if (d <= Math.min(maxR, n.R)) {
      if (!best || d < best.d) best = { node: n, d };
    }
  }
  return best?.node ?? null;
}

export function isOverNode(nodes: NodeTarget[], p: Vec, maxR = 28): boolean {
  return nearestNodeAt(nodes, p, maxR) !== null;
}


