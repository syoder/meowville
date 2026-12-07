import type { Gate, Platform, Rect } from './types';

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function getSolidRects(platforms: Platform[], gates: Gate[], extraSolids: Rect[] = []): Rect[] {
  const solids: Rect[] = [];
  for (const p of platforms) {
    if (p.kind === 'solid' || p.kind === 'roof') {
      solids.push(p);
    }
  }
  for (const g of gates) {
    if (g.openProgress < 0.85) {
      const closedH = g.h * (1 - g.openProgress);
      solids.push({ x: g.x, y: g.y, w: g.w, h: closedH });
    }
  }
  for (const s of extraSolids) {
    solids.push(s);
  }
  return solids;
}

export interface MoveResult {
  onGround: boolean;
  onOneWay: boolean;
  hitWallDir: -1 | 0 | 1;
  bouncedVelocity: number | null;
  hitCeiling: boolean;
  mantled: boolean;
}

export function moveBodyWithCollisions(
  body: Rect & { vx: number; vy: number },
  dt: number,
  platforms: Platform[],
  gates: Gate[],
  dropThroughOneWay: boolean,
  extraOneWay: Rect[] = [],
  extraSolids: Rect[] = [],
  allowAutoMantle = false
): MoveResult {
  const solids = getSolidRects(platforms, gates, extraSolids);
  let onGround = false;
  let onOneWay = false;
  let hitWallDir: -1 | 0 | 1 = 0;
  let bouncedVelocity: number | null = null;
  let hitCeiling = false;
  let mantled = false;

  // Horizontal movement
  body.x += body.vx * dt;
  for (const s of solids) {
    if (rectsOverlap(body, s)) {
      // 10px Auto Ledge-Mantle for agile cat paws!
      const stepUp = body.y + body.h - s.y;
      if (allowAutoMantle && stepUp > 0 && stepUp <= 12 && body.vy >= -80) {
        const testRect: Rect = { x: body.x, y: s.y - body.h, w: body.w, h: body.h };
        const blockedAbove = solids.some((other) => other !== s && rectsOverlap(testRect, other));
        if (!blockedAbove) {
          body.y = s.y - body.h;
          body.vy = Math.min(body.vy, 0);
          onGround = true;
          mantled = true;
          continue;
        }
      }

      if (body.vx > 0) {
        body.x = s.x - body.w;
        body.vx = 0;
        hitWallDir = 1;
      } else if (body.vx < 0) {
        body.x = s.x + s.w;
        body.vx = 0;
        hitWallDir = -1;
      }
    }
  }

  // Also detect adjacent wall even when vx === 0 (generous 5px probe for forgiving wall-kicks)
  if (hitWallDir === 0) {
    const leftProbe: Rect = { x: body.x - 5, y: body.y + 4, w: 5, h: body.h - 8 };
    const rightProbe: Rect = { x: body.x + body.w, y: body.y + 4, w: 5, h: body.h - 8 };
    for (const s of solids) {
      if (rectsOverlap(leftProbe, s)) {
        hitWallDir = -1;
        break;
      }
      if (rectsOverlap(rightProbe, s)) {
        hitWallDir = 1;
        break;
      }
    }
  }

  // Vertical movement
  const prevBottom = body.y + body.h;
  body.y += body.vy * dt;

  // Solid vertical resolution
  for (const s of solids) {
    if (rectsOverlap(body, s)) {
      if (body.vy > 0) {
        body.y = s.y - body.h;
        body.vy = 0;
        onGround = true;
      } else if (body.vy < 0) {
        body.y = s.y + s.h;
        body.vy = 0;
        hitCeiling = true;
      }
    }
  }

  // One-way platforms, awnings, cushions, flour sacks, toasters, clotheslines
  if (body.vy >= 0) {
    for (const p of platforms) {
      if (
        p.kind !== 'oneway' &&
        p.kind !== 'awning' &&
        p.kind !== 'cushion' &&
        p.kind !== 'sacks' &&
        p.kind !== 'toaster' &&
        p.kind !== 'clothesline'
      ) {
        continue;
      }
      const isBouncy =
        p.kind === 'awning' ||
        p.kind === 'cushion' ||
        p.kind === 'sacks' ||
        p.kind === 'toaster';
      if (dropThroughOneWay && !isBouncy) {
        continue;
      }
      const horizOverlap = body.x + body.w > p.x + 2 && body.x < p.x + p.w - 2;
      const crossedTop = prevBottom <= p.y + 8 && body.y + body.h >= p.y;
      if (horizOverlap && crossedTop) {
        body.y = p.y - body.h;
        if (isBouncy) {
          bouncedVelocity = p.bounceVelocity ?? -760;
          body.vy = bouncedVelocity;
          onGround = false;
        } else {
          body.vy = 0;
          onGround = true;
          onOneWay = true;
        }
      }
    }

    // Dynamic moving one-way platforms (Roombas, pulley crates)
    if (!dropThroughOneWay) {
      for (const m of extraOneWay) {
        const horizOverlap = body.x + body.w > m.x + 2 && body.x < m.x + m.w - 2;
        const crossedTop = prevBottom <= m.y + 12 && body.y + body.h >= m.y;
        if (horizOverlap && crossedTop) {
          body.y = m.y - body.h;
          body.vy = 0;
          onGround = true;
          onOneWay = true;
        }
      }
    }
  }

  return { onGround, onOneWay, hitWallDir, bouncedVelocity, hitCeiling, mantled };
}

export function canStandUp(
  body: Rect,
  standHeight: number,
  platforms: Platform[],
  gates: Gate[],
  extraSolids: Rect[] = []
): boolean {
  const diff = standHeight - body.h;
  if (diff <= 0) return true;
  const testRect: Rect = {
    x: body.x + 1,
    y: body.y - diff,
    w: body.w - 2,
    h: standHeight,
  };
  const solids = getSolidRects(platforms, gates, extraSolids);
  for (const s of solids) {
    if (rectsOverlap(testRect, s)) {
      return false;
    }
  }
  return true;
}

/**
 * Segment-vs-AABB line-of-sight check so dogs cannot see through solid walls or closed gates.
 */
export function hasLineOfSight(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  solids: Rect[]
): boolean {
  const steps = 12;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    for (const s of solids) {
      if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) {
        return false;
      }
    }
  }
  return true;
}
