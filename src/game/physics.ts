import type {
  BoxObstacleDef,
  HoleDefinition,
  MovingBumperDef,
  RotatingPaddleDef,
  SurfaceDef,
  WallSegmentDef,
} from './types';

export const BALL_RADIUS = 0.14;
export const CUP_RADIUS = 0.265;
export const MAX_PUTT_SPEED = 11.4;
export const GRAVITY = 15.5;
const SUBSTEPS = 8;

export interface SurfaceSample {
  y: number;
  nx: number;
  ny: number;
  nz: number;
  isSand: boolean;
  onCourse: boolean;
}

export interface PhysicsBallState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  grounded: boolean;
  isMoving: boolean;
  inCup: boolean;
  cupAnimT: number;
  lastSafeX: number;
  lastSafeY: number;
  lastSafeZ: number;
}

export interface PhysicsStepEvents {
  wallHitSpeed: number;
  wallHitBrass: boolean;
  hitPosX: number;
  hitPosY: number;
  hitPosZ: number;
  hitNormalX: number;
  hitNormalZ: number;
  inSandSpeed: number;
  outOfBounds: boolean;
  sunkCup: boolean;
  stoppedMoving: boolean;
}

export interface BumperTransform {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
}

export function evalMovingBumper(def: MovingBumperDef, time: number): BumperTransform {
  const phase = (def.phase ?? 0) + time * def.speed;
  const offset = Math.sin(phase) * def.amplitude;
  const vel = Math.cos(phase) * def.amplitude * def.speed;
  return {
    x: def.axis === 'x' ? def.x + offset : def.x,
    y: def.y,
    z: def.axis === 'z' ? def.z + offset : def.z,
    vx: def.axis === 'x' ? vel : 0,
    vz: def.axis === 'z' ? vel : 0,
  };
}

export function evalPaddleAngle(def: RotatingPaddleDef, time: number): number {
  return (def.initialAngle ?? 0) + time * def.angularSpeed;
}

function evalSurfaceAt(
  surf: SurfaceDef,
  x: number,
  z: number,
): { y: number; nx: number; ny: number; nz: number; isSand: boolean } | null {
  const hw = surf.width / 2;
  const hd = surf.depth / 2;
  const eps = 0.02;
  if (
    x < surf.x - hw - eps ||
    x > surf.x + hw + eps ||
    z < surf.z - hd - eps ||
    z > surf.z + hd + eps
  ) {
    return null;
  }

  if (surf.kind === 'flat') {
    return {
      y: surf.y,
      nx: 0,
      ny: 1,
      nz: 0,
      isSand: surf.surfaceType === 'sand',
    };
  }

  // Ramp surface
  if (surf.axis === 'z') {
    const t = Math.max(0, Math.min(1, (z - (surf.z - hd)) / surf.depth));
    const y = surf.yStart + (surf.yEnd - surf.yStart) * t;
    const dyDz = (surf.yEnd - surf.yStart) / surf.depth;
    const len = Math.hypot(dyDz, 1);
    return {
      y,
      nx: 0,
      ny: 1 / len,
      nz: -dyDz / len,
      isSand: false,
    };
  } else {
    const t = Math.max(0, Math.min(1, (x - (surf.x - hw)) / surf.width));
    const y = surf.yStart + (surf.yEnd - surf.yStart) * t;
    const dyDx = (surf.yEnd - surf.yStart) / surf.width;
    const len = Math.hypot(dyDx, 1);
    return {
      y,
      nx: -dyDx / len,
      ny: 1 / len,
      nz: 0,
      isSand: false,
    };
  }
}

/**
 * Samples the reachable course surface beneath (x, z) given the ball's current foot height.
 * Handles overlapping elevated bridges & lower terraces cleanly without snagging.
 */
export function sampleSurface(
  hole: HoleDefinition,
  x: number,
  z: number,
  ballCenterY: number,
): SurfaceSample {
  const footY = ballCenterY - BALL_RADIUS;
  let best: SurfaceSample | null = null;

  for (let i = 0; i < hole.surfaces.length; i++) {
    const res = evalSurfaceAt(hole.surfaces[i], x, z);
    if (!res) continue;

    // Allow stepping smoothly onto surfaces up to +0.26 above current foot height (ramps/sand overlays)
    if (res.y <= footY + 0.28) {
      if (!best || res.y > best.y + 0.001 || (Math.abs(res.y - best.y) <= 0.001 && res.isSand)) {
        best = { ...res, onCourse: true };
      }
    }
  }

  if (best) return best;
  return { y: -10, nx: 0, ny: 1, nz: 0, isSand: false, onCourse: false };
}

function resolveSegmentCollision(
  ball: PhysicsBallState,
  seg: WallSegmentDef,
  events: PhysicsStepEvents,
): void {
  const wallHeight = seg.height ?? 0.36;
  const ballBot = ball.y - BALL_RADIUS;
  const ballTop = ball.y + BALL_RADIUS;
  if (ballTop < seg.y + 0.02 || ballBot > seg.y + wallHeight) return;

  const dx = seg.x2 - seg.x1;
  const dz = seg.z2 - seg.z1;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-6) return;

  const t = Math.max(0, Math.min(1, ((ball.x - seg.x1) * dx + (ball.z - seg.z1) * dz) / lenSq));
  const closestX = seg.x1 + t * dx;
  const closestZ = seg.z1 + t * dz;

  const diffX = ball.x - closestX;
  const diffZ = ball.z - closestZ;
  const distSq = diffX * diffX + diffZ * diffZ;
  const minDist = BALL_RADIUS + (seg.thickness ?? 0.16) * 0.5;

  if (distSq >= minDist * minDist || distSq < 1e-10) return;

  const dist = Math.sqrt(distSq);
  const nx = diffX / dist;
  const nz = diffZ / dist;

  // Push ball out of penetration
  const overlap = minDist - dist;
  ball.x += nx * overlap;
  ball.z += nz * overlap;

  const vn = ball.vx * nx + ball.vz * nz;
  if (vn < 0) {
    const rest = seg.restitution ?? (seg.material === 'brass' ? 0.94 : 0.78);
    ball.vx -= (1 + rest) * vn * nx;
    ball.vz -= (1 + rest) * vn * nz;
    const impact = -vn;
    if (impact > events.wallHitSpeed) {
      events.wallHitSpeed = impact;
      events.wallHitBrass = seg.material === 'brass';
      events.hitPosX = closestX;
      events.hitPosY = ball.y;
      events.hitPosZ = closestZ;
      events.hitNormalX = nx;
      events.hitNormalZ = nz;
    }
  }
}

function resolveOrientedBoxCollision(
  ball: PhysicsBallState,
  cx: number,
  cy: number,
  cz: number,
  width: number,
  height: number,
  depth: number,
  rotY: number,
  bodyVx: number,
  bodyVz: number,
  restitution: number,
  isBrass: boolean,
  events: PhysicsStepEvents,
): void {
  const ballBot = ball.y - BALL_RADIUS;
  const ballTop = ball.y + BALL_RADIUS;
  if (ballTop < cy + 0.02 || ballBot > cy + height) return;

  const cos = Math.cos(-rotY);
  const sin = Math.sin(-rotY);
  const relX = ball.x - cx;
  const relZ = ball.z - cz;

  // Transform ball center into box local space
  const lx = relX * cos - relZ * sin;
  const lz = relX * sin + relZ * cos;

  const hw = width * 0.5;
  const hd = depth * 0.5;
  const clampedX = Math.max(-hw, Math.min(hw, lx));
  const clampedZ = Math.max(-hd, Math.min(hd, lz));

  let diffX = lx - clampedX;
  let diffZ = lz - clampedZ;
  let distSq = diffX * diffX + diffZ * diffZ;

  if (distSq >= BALL_RADIUS * BALL_RADIUS) return;

  let localNx: number;
  let localNz: number;
  let overlap: number;

  if (distSq < 1e-8) {
    // Ball center inside box: push out nearest face
    const penX = hw - Math.abs(lx);
    const penZ = hd - Math.abs(lz);
    if (penX < penZ) {
      localNx = lx >= 0 ? 1 : -1;
      localNz = 0;
      overlap = penX + BALL_RADIUS;
    } else {
      localNx = 0;
      localNz = lz >= 0 ? 1 : -1;
      overlap = penZ + BALL_RADIUS;
    }
  } else {
    const dist = Math.sqrt(distSq);
    localNx = diffX / dist;
    localNz = diffZ / dist;
    overlap = BALL_RADIUS - dist;
  }

  // Rotate normal back to world space
  const wCos = Math.cos(rotY);
  const wSin = Math.sin(rotY);
  const nx = localNx * wCos - localNz * wSin;
  const nz = localNx * wSin + localNz * wCos;

  ball.x += nx * overlap;
  ball.z += nz * overlap;

  const relVx = ball.vx - bodyVx;
  const relVz = ball.vz - bodyVz;
  const vn = relVx * nx + relVz * nz;

  if (vn < 0) {
    ball.vx -= (1 + restitution) * vn * nx;
    ball.vz -= (1 + restitution) * vn * nz;
    // Ensure a moving bumper kicks a stationary ball crisply
    if (Math.hypot(bodyVx, bodyVz) > 0.05) {
      ball.isMoving = true;
    }
    const impact = -vn;
    if (impact > events.wallHitSpeed) {
      events.wallHitSpeed = impact;
      events.wallHitBrass = isBrass;
      events.hitPosX = ball.x - nx * BALL_RADIUS;
      events.hitPosY = ball.y;
      events.hitPosZ = ball.z - nz * BALL_RADIUS;
      events.hitNormalX = nx;
      events.hitNormalZ = nz;
    }
  }
}

function resolveRotatingPaddleCollision(
  ball: PhysicsBallState,
  def: RotatingPaddleDef,
  time: number,
  events: PhysicsStepEvents,
): void {
  const ballBot = ball.y - BALL_RADIUS;
  const ballTop = ball.y + BALL_RADIUS;
  if (ballTop < def.y + 0.02 || ballBot > def.y + def.bladeHeight + 0.08) return;

  const baseAngle = evalPaddleAngle(def, time);
  const minDist = BALL_RADIUS + def.bladeThickness * 0.5;

  // Also collide with central hub cylinder
  const hubDx = ball.x - def.x;
  const hubDz = ball.z - def.z;
  const hubDistSq = hubDx * hubDx + hubDz * hubDz;
  const hubMin = BALL_RADIUS + 0.21;
  if (hubDistSq < hubMin * hubMin && hubDistSq > 1e-9) {
    const d = Math.sqrt(hubDistSq);
    const nx = hubDx / d;
    const nz = hubDz / d;
    ball.x += nx * (hubMin - d);
    ball.z += nz * (hubMin - d);
    const vn = ball.vx * nx + ball.vz * nz;
    if (vn < 0) {
      ball.vx -= 1.92 * vn * nx;
      ball.vz -= 1.92 * vn * nz;
      if (-vn > events.wallHitSpeed) {
        events.wallHitSpeed = -vn;
        events.wallHitBrass = true;
        events.hitPosX = ball.x - nx * BALL_RADIUS;
        events.hitPosY = ball.y;
        events.hitPosZ = ball.z - nz * BALL_RADIUS;
        events.hitNormalX = nx;
        events.hitNormalZ = nz;
      }
    }
  }

  for (let i = 0; i < def.bladeCount; i++) {
    const theta = baseAngle + (i / def.bladeCount) * Math.PI * 2;
    const dirX = Math.cos(theta);
    const dirZ = -Math.sin(theta); // Three.js +rotation.y rotates +X toward -Z

    const x1 = def.x;
    const z1 = def.z;
    const x2 = def.x + dirX * def.bladeLength;
    const z2 = def.z + dirZ * def.bladeLength;

    const segX = x2 - x1;
    const segZ = z2 - z1;
    const lenSq = segX * segX + segZ * segZ;
    const t = Math.max(0, Math.min(1, ((ball.x - x1) * segX + (ball.z - z1) * segZ) / lenSq));
    const cx = x1 + t * segX;
    const cz = z1 + t * segZ;

    const diffX = ball.x - cx;
    const diffZ = ball.z - cz;
    const distSq = diffX * diffX + diffZ * diffZ;

    if (distSq >= minDist * minDist || distSq < 1e-10) continue;

    const dist = Math.sqrt(distSq);
    const nx = diffX / dist;
    const nz = diffZ / dist;

    ball.x += nx * (minDist - dist);
    ball.z += nz * (minDist - dist);

    // Tangential blade velocity at contact radius r = t * bladeLength
    // d/dt (cos(theta), -sin(theta)) = (-sin(theta), -cos(theta)) * omega
    const r = t * def.bladeLength;
    const bladeVx = -Math.sin(theta) * def.angularSpeed * r;
    const bladeVz = -Math.cos(theta) * def.angularSpeed * r;

    const relVx = ball.vx - bladeVx;
    const relVz = ball.vz - bladeVz;
    const vn = relVx * nx + relVz * nz;

    if (vn < 0) {
      const rest = 0.92;
      ball.vx -= (1 + rest) * vn * nx;
      ball.vz -= (1 + rest) * vn * nz;
      ball.isMoving = true;

      const impact = -vn;
      if (impact > events.wallHitSpeed) {
        events.wallHitSpeed = impact;
        events.wallHitBrass = true;
        events.hitPosX = cx;
        events.hitPosY = ball.y;
        events.hitPosZ = cz;
        events.hitNormalX = nx;
        events.hitNormalZ = nz;
      }
    }
  }
}

/**
 * Advances the mini-golf ball physics by dt (already clamped <= 0.05s) using 8 deterministic sub-steps.
 */
export function stepGolfPhysics(
  ball: PhysicsBallState,
  hole: HoleDefinition,
  dt: number,
  elapsedTime: number,
): PhysicsStepEvents {
  const events: PhysicsStepEvents = {
    wallHitSpeed: 0,
    wallHitBrass: false,
    hitPosX: ball.x,
    hitPosY: ball.y,
    hitPosZ: ball.z,
    hitNormalX: 0,
    hitNormalZ: 0,
    inSandSpeed: 0,
    outOfBounds: false,
    sunkCup: false,
    stoppedMoving: false,
  };

  if (ball.inCup) {
    ball.cupAnimT = Math.min(1, ball.cupAnimT + dt * 3.2);
    // Smoothly drop & spiral into center of cup
    ball.x += (hole.cup.x - ball.x) * Math.min(1, dt * 14);
    ball.z += (hole.cup.z - ball.z) * Math.min(1, dt * 14);
    const targetY = hole.cup.y - 0.14;
    ball.y += (targetY - ball.y) * Math.min(1, dt * 12);
    return events;
  }

  const subDt = dt / SUBSTEPS;

  for (let s = 0; s < SUBSTEPS; s++) {
    const stepTime = elapsedTime - dt + (s + 1) * subDt;

    // Even when nominally stopped, check if a moving hazard sweeps into the ball
    for (let i = 0; i < hole.movingBumpers.length; i++) {
      const mb = hole.movingBumpers[i];
      const tr = evalMovingBumper(mb, stepTime);
      resolveOrientedBoxCollision(
        ball,
        tr.x,
        tr.y,
        tr.z,
        mb.width,
        mb.height,
        mb.depth,
        0,
        tr.vx,
        tr.vz,
        mb.restitution ?? 0.94,
        true,
        events,
      );
    }

    for (let i = 0; i < hole.rotatingPaddles.length; i++) {
      resolveRotatingPaddleCollision(ball, hole.rotatingPaddles[i], stepTime, events);
    }

    if (!ball.isMoving) continue;

    // 1. Sample surface at current position
    const surf = sampleSurface(hole, ball.x, ball.z, ball.y);

    // 2. Apply gravity & slope forces
    if (surf.onCourse && ball.y - BALL_RADIUS <= surf.y + 0.045 && ball.vy <= 0.65) {
      ball.grounded = true;
      ball.y = surf.y + BALL_RADIUS;

      // Project gravity onto slope plane: a_slope = g * (normal.x, normal.z) * normal.y
      ball.vx += GRAVITY * surf.nx * surf.ny * subDt;
      ball.vz += GRAVITY * surf.nz * surf.ny * subDt;

      // Keep vertical velocity matched to slope travel so ramp crests feel natural
      const slopeVy = -(surf.nx * ball.vx + surf.nz * ball.vz) / Math.max(0.25, surf.ny);
      ball.vy = slopeVy;

      // Rolling friction (felt vs high-drag cork sand)
      const speed = Math.hypot(ball.vx, ball.vz);
      if (surf.isSand) {
        if (speed > events.inSandSpeed) events.inSandSpeed = speed;
        const sandDrag = Math.exp(-5.4 * subDt);
        ball.vx *= sandDrag;
        ball.vz *= sandDrag;
      } else {
        // Authentic wool felt rolling deceleration (gentle viscous + constant rolling resistance)
        const linearDrag = Math.exp(-0.52 * subDt);
        ball.vx *= linearDrag;
        ball.vz *= linearDrag;

        const newSpd = Math.hypot(ball.vx, ball.vz);
        const rollingDecel = 0.72 * subDt;
        if (newSpd > rollingDecel) {
          const factor = (newSpd - rollingDecel) / newSpd;
          ball.vx *= factor;
          ball.vz *= factor;
        } else if (Math.hypot(surf.nx, surf.nz) < 0.02) {
          ball.vx = 0;
          ball.vz = 0;
        }
      }
    } else {
      // Airborne (dropped off ledge or launched over ramp crest)
      ball.grounded = false;
      ball.vy -= GRAVITY * subDt;
    }

    // 3. Cup funnel & sink detection
    const dxCup = hole.cup.x - ball.x;
    const dzCup = hole.cup.z - ball.z;
    const distCup = Math.hypot(dxCup, dzCup);
    const dyCup = Math.abs(ball.y - BALL_RADIUS - hole.cup.y);

    if (distCup < CUP_RADIUS + 0.06 && dyCup < 0.22) {
      const horizSpeed = Math.hypot(ball.vx, ball.vz);
      // Gentle rim gravity tug when rolling over the beveled lip
      if (distCup > 0.005) {
        const pullStrength = horizSpeed < 3.4 ? 14.0 : 5.5;
        ball.vx += (dxCup / distCup) * pullStrength * subDt;
        ball.vz += (dzCup / distCup) * pullStrength * subDt;
      }
      // Capture cleanly when center enters cup below lip-out threshold
      if (distCup < CUP_RADIUS * 0.86 && horizSpeed < 4.4) {
        ball.inCup = true;
        ball.isMoving = false;
        ball.vx = 0;
        ball.vy = 0;
        ball.vz = 0;
        ball.cupAnimT = 0;
        events.sunkCup = true;
        return events;
      }
    }

    // 4. Integrate position
    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;
    ball.z += ball.vz * subDt;

    // 5. Landing check after integration
    const nextSurf = sampleSurface(hole, ball.x, ball.z, ball.y);
    if (nextSurf.onCourse && ball.y - BALL_RADIUS < nextSurf.y) {
      ball.y = nextSurf.y + BALL_RADIUS;
      if (ball.vy < -1.6) {
        ball.vy = -ball.vy * 0.28; // Soft felt bounce on drop-in
      } else {
        ball.vy = 0;
        ball.grounded = true;
      }
    }

    // 6. Static wall segments
    for (let i = 0; i < hole.walls.length; i++) {
      resolveSegmentCollision(ball, hole.walls[i], events);
    }

    // 7. Static box obstacles
    for (let i = 0; i < hole.obstacles.length; i++) {
      const obs: BoxObstacleDef = hole.obstacles[i];
      resolveOrientedBoxCollision(
        ball,
        obs.x,
        obs.y,
        obs.z,
        obs.width,
        obs.height,
        obs.depth,
        obs.rotationY ?? 0,
        0,
        0,
        obs.restitution ?? (obs.material === 'brass' ? 0.94 : 0.78),
        obs.material === 'brass',
        events,
      );
    }

    // 8. Out-of-bounds recovery check
    if (ball.y < -1.35) {
      ball.x = ball.lastSafeX;
      ball.y = ball.lastSafeY;
      ball.z = ball.lastSafeZ;
      ball.vx = 0;
      ball.vy = 0;
      ball.vz = 0;
      ball.isMoving = false;
      ball.grounded = true;
      events.outOfBounds = true;
      return events;
    }

    // 9. Settle threshold on flat surfaces
    const horizSpd = Math.hypot(ball.vx, ball.vz);
    const slopeMag = Math.hypot(nextSurf.nx, nextSurf.nz);
    if (ball.grounded && slopeMag < 0.02 && horizSpd < 0.055) {
      ball.vx = 0;
      ball.vy = 0;
      ball.vz = 0;
      ball.isMoving = false;
      ball.lastSafeX = ball.x;
      ball.lastSafeY = ball.y;
      ball.lastSafeZ = ball.z;
      events.stoppedMoving = true;
    }
  }

  return events;
}

/**
 * Computes a deterministic trajectory preview (including first wall/bumper ricochet!)
 * for the slingshot aim dotted line.
 */
export function predictAimPath(
  ball: PhysicsBallState,
  hole: HoleDefinition,
  dirX: number,
  dirZ: number,
  power01: number,
  elapsedTime: number,
): Array<{ x: number; y: number; z: number }> {
  const points: Array<{ x: number; y: number; z: number }> = [];
  const sim: PhysicsBallState = {
    x: ball.x,
    y: ball.y,
    z: ball.z,
    vx: dirX * power01 * MAX_PUTT_SPEED,
    vy: 0,
    vz: dirZ * power01 * MAX_PUTT_SPEED,
    grounded: true,
    isMoving: true,
    inCup: false,
    cupAnimT: 0,
    lastSafeX: ball.x,
    lastSafeY: ball.y,
    lastSafeZ: ball.z,
  };

  const dummyEvents: PhysicsStepEvents = {
    wallHitSpeed: 0,
    wallHitBrass: false,
    hitPosX: 0,
    hitPosY: 0,
    hitPosZ: 0,
    hitNormalX: 0,
    hitNormalZ: 0,
    inSandSpeed: 0,
    outOfBounds: false,
    sunkCup: false,
    stoppedMoving: false,
  };

  const totalSteps = Math.round(10 + power01 * 26);
  const dt = 0.022;
  let bounces = 0;

  for (let step = 0; step < totalSteps; step++) {
    const surf = sampleSurface(hole, sim.x, sim.z, sim.y);
    if (surf.onCourse) {
      sim.y = surf.y + BALL_RADIUS;
      sim.vx += GRAVITY * surf.nx * surf.ny * dt;
      sim.vz += GRAVITY * surf.nz * surf.ny * dt;
    }
    sim.x += sim.vx * dt;
    sim.z += sim.vz * dt;

    const prevHit = dummyEvents.wallHitSpeed;
    dummyEvents.wallHitSpeed = 0;

    for (let i = 0; i < hole.walls.length; i++) {
      resolveSegmentCollision(sim, hole.walls[i], dummyEvents);
    }
    for (let i = 0; i < hole.obstacles.length; i++) {
      const obs = hole.obstacles[i];
      resolveOrientedBoxCollision(
        sim,
        obs.x,
        obs.y,
        obs.z,
        obs.width,
        obs.height,
        obs.depth,
        obs.rotationY ?? 0,
        0,
        0,
        obs.restitution ?? (obs.material === 'brass' ? 0.94 : 0.78),
        obs.material === 'brass',
        dummyEvents,
      );
    }
    // Include current snapshot of moving bumpers for tactical awareness
    for (let i = 0; i < hole.movingBumpers.length; i++) {
      const mb = hole.movingBumpers[i];
      const tr = evalMovingBumper(mb, elapsedTime);
      resolveOrientedBoxCollision(
        sim,
        tr.x,
        tr.y,
        tr.z,
        mb.width,
        mb.height,
        mb.depth,
        0,
        0,
        0,
        0.94,
        true,
        dummyEvents,
      );
    }

    if (dummyEvents.wallHitSpeed > 0.01 && prevHit === 0) {
      bounces++;
    }

    const postSurf = sampleSurface(hole, sim.x, sim.z, sim.y);
    const py = postSurf.onCourse ? postSurf.y + 0.045 : sim.y - BALL_RADIUS + 0.045;

    if (step % 2 === 1) {
      points.push({ x: sim.x, y: py, z: sim.z });
    }

    if (bounces >= 2 || points.length >= 16) break;
  }

  return points;
}
