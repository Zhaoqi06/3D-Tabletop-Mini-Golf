import type { HoleDefinition, WallSegmentDef } from './types';

/** Helper to generate closed rectangular perimeter walls with optional side gaps */
function rectWalls(
  cx: number,
  cz: number,
  w: number,
  d: number,
  y: number,
  opts?: {
    skipNorth?: boolean; // -z
    skipSouth?: boolean; // +z
    skipEast?: boolean;  // +x
    skipWest?: boolean;  // -x
    height?: number;
    material?: 'birch' | 'walnut' | 'brass';
  },
): WallSegmentDef[] {
  const hw = w / 2;
  const hd = d / 2;
  const xMin = cx - hw;
  const xMax = cx + hw;
  const zMin = cz - hd;
  const zMax = cz + hd;
  const h = opts?.height ?? 0.36;
  const mat = opts?.material ?? 'birch';
  const out: WallSegmentDef[] = [];

  if (!opts?.skipNorth) out.push({ x1: xMin, z1: zMin, x2: xMax, z2: zMin, y, height: h, material: mat });
  if (!opts?.skipSouth) out.push({ x1: xMin, z1: zMax, x2: xMax, z2: zMax, y, height: h, material: mat });
  if (!opts?.skipWest) out.push({ x1: xMin, z1: zMin, x2: xMin, z2: zMax, y, height: h, material: mat });
  if (!opts?.skipEast) out.push({ x1: xMax, z1: zMin, x2: xMax, z2: zMax, y, height: h, material: mat });
  return out;
}

export const COURSE_HOLES: HoleDefinition[] = [
  // =========================================================================
  // HOLE 1: THE DRAFTING PLINTH (Par 2)
  // Crisp warm-up courtyard with chamfered birch chicane & gentle crown
  // =========================================================================
  {
    id: 1,
    name: 'The Drafting Plinth',
    subtitle: 'Architectural warm-up with chamfered birch deflectors',
    featureTag: 'Chicane Deflectors',
    par: 2,
    plinth: { width: 5.6, depth: 11.4, centerX: 0, centerZ: 0 },
    tee: { x: 0, y: 0, z: 3.7 },
    cup: { x: 0, y: 0, z: -3.5 },
    surfaces: [
      { kind: 'flat', x: 0, z: 0, width: 3.4, depth: 9.2, y: 0, surfaceType: 'felt' },
    ],
    walls: [
      ...rectWalls(0, 0, 3.4, 9.2, 0),
      // Subtle 45-degree brass corner chamfers behind the cup
      { x1: -1.7, z1: -3.9, x2: -1.0, z2: -4.6, y: 0, height: 0.38, material: 'brass', restitution: 0.92 },
      { x1: 1.7, z1: -3.9, x2: 1.0, z2: -4.6, y: 0, height: 0.38, material: 'brass', restitution: 0.92 },
    ],
    obstacles: [
      // Staggered birch architectural deflector blocks
      { x: -0.95, z: 1.0, y: 0, width: 1.15, depth: 0.34, height: 0.42, rotationY: 0.28, material: 'birch' },
      { x: 0.95, z: -0.8, y: 0, width: 1.15, depth: 0.34, height: 0.42, rotationY: -0.28, material: 'birch' },
      // Central low brass peg accent? Keep fairway clean & inviting for an Ace!
    ],
    movingBumpers: [],
    rotatingPaddles: [],
    props: [
      { kind: 'tree', x: -2.2, y: 0, z: -3.8, scale: 1.0, variant: 0 },
      { kind: 'tree', x: -2.3, y: 0, z: -2.5, scale: 0.78, variant: 1 },
      { kind: 'tree', x: 2.25, y: 0, z: 2.8, scale: 0.92, variant: 2 },
      { kind: 'lantern', x: 2.2, y: 0, z: -3.6, scale: 0.9 },
      { kind: 'monolith', x: -2.2, y: 0, z: 1.8, scale: 0.85, rotationY: 0.2 },
      { kind: 'ruler', x: 2.25, y: 0, z: -0.4, scale: 1.0, rotationY: Math.PI / 2 },
    ],
    camera: {
      overviewOffset: { x: 6.4, y: 7.4, z: 7.4 },
      lookTarget: { x: 0, y: 0.2, z: -0.2 },
      ballOffset: { x: 0.9, y: 4.0, z: 5.4 },
    },
  },

  // =========================================================================
  // HOLE 2: THE TIMBER BANK (Par 2)
  // Mitered 90-degree dogleg with 45-degree brushed-brass banking cushion
  // =========================================================================
  {
    id: 2,
    name: 'The Timber Bank',
    subtitle: 'Mitered L-gallery built for crisp 45° brass bank shots',
    featureTag: 'Brass Bank Wall',
    par: 2,
    plinth: { width: 10.6, depth: 9.6, centerX: 1.3, centerZ: 0.4 },
    tee: { x: -2.0, y: 0, z: 3.4 },
    cup: { x: 4.5, y: 0, z: -2.1 },
    surfaces: [
      // Vertical leg (x: -3.4 to -0.6, z: -3.5 to +4.5)
      { kind: 'flat', x: -2.0, z: 0.5, width: 2.8, depth: 8.0, y: 0, surfaceType: 'felt' },
      // Horizontal upper leg (x: -0.6 to +5.8, z: -3.5 to -0.7)
      { kind: 'flat', x: 2.6, z: -2.1, width: 6.4, depth: 2.8, y: 0, surfaceType: 'felt' },
    ],
    walls: [
      // Outer left wall
      { x1: -3.4, z1: 4.5, x2: -3.4, z2: -2.1, y: 0, height: 0.38, material: 'birch' },
      // Primary 45-degree brass bank cushion at top-left corner!
      { x1: -3.4, z1: -2.1, x2: -2.0, z2: -3.5, y: 0, height: 0.46, thickness: 0.28, material: 'brass', restitution: 0.96 },
      // Top outer wall
      { x1: -2.0, z1: -3.5, x2: 5.8, z2: -3.5, y: 0, height: 0.38, material: 'birch' },
      // Right end wall
      { x1: 5.8, z1: -3.5, x2: 5.8, z2: -0.7, y: 0, height: 0.38, material: 'birch' },
      // Bottom of upper leg
      { x1: 5.8, z1: -0.7, x2: -0.6, z2: -0.7, y: 0, height: 0.38, material: 'birch' },
      // Inner right wall of vertical leg
      { x1: -0.6, z1: -0.7, x2: -0.6, z2: 4.5, y: 0, height: 0.38, material: 'birch' },
      // Bottom tee wall
      { x1: -3.4, z1: 4.5, x2: -0.6, z2: 4.5, y: 0, height: 0.38, material: 'birch' },
    ],
    obstacles: [
      // Inner corner walnut pillar with brass cap
      { x: -0.6, z: -0.7, y: 0, width: 0.45, depth: 0.45, height: 0.52, rotationY: Math.PI / 4, material: 'brass', restitution: 0.92 },
      // Subtle mid-corridor angled timber baffle
      { x: 1.9, z: -1.35, y: 0, width: 0.95, depth: 0.28, height: 0.4, rotationY: -0.25, material: 'walnut' },
    ],
    movingBumpers: [],
    rotatingPaddles: [],
    props: [
      { kind: 'pavilion', x: 2.3, y: 0, z: 2.2, scale: 1.05, rotationY: 0.12 },
      { kind: 'tree', x: 0.6, y: 0, z: 1.4, scale: 0.95, variant: 0 },
      { kind: 'tree', x: 4.4, y: 0, z: 1.8, scale: 1.08, variant: 1 },
      { kind: 'tree', x: 3.6, y: 0, z: 3.1, scale: 0.8, variant: 2 },
      { kind: 'lantern', x: -3.2, y: 0, z: -3.4, scale: 0.95 },
      { kind: 'monolith', x: 0.5, y: 0, z: 3.3, scale: 0.9, rotationY: -0.3 },
    ],
    camera: {
      overviewOffset: { x: 2.2, y: 8.6, z: 8.8 },
      lookTarget: { x: 1.0, y: 0.2, z: 0.2 },
      ballOffset: { x: -1.8, y: 4.2, z: 6.2 },
    },
  },

  // =========================================================================
  // HOLE 3: THE OVERPASS RAMP (Par 3)
  // Twin-level architectural deck with smooth felt ascent & descent ramps
  // =========================================================================
  {
    id: 3,
    name: 'The Overpass Ramp',
    subtitle: 'Climb the birchwood crown deck or carve the lower flank',
    featureTag: 'Elevated Ramp Deck',
    par: 3,
    plinth: { width: 7.4, depth: 12.2, centerX: 0, centerZ: 0 },
    tee: { x: 0, y: 0, z: 4.4 },
    cup: { x: 0, y: 0, z: -4.2 },
    surfaces: [
      // Lower starting fairway (z: 2.3 to 5.3)
      { kind: 'flat', x: 0, z: 3.8, width: 4.8, depth: 3.0, y: 0, surfaceType: 'felt' },
      // Central uphill ramp (z: 0.3 to 2.3, y: 0 at z=+2.3 -> 0.85 at z=+0.3)
      { kind: 'ramp', x: 0, z: 1.3, width: 2.2, depth: 2.0, axis: 'z', yStart: 0.85, yEnd: 0, surfaceType: 'felt' },
      // Central elevated upper bridge deck (z: -1.5 to 0.3, y: 0.85)
      { kind: 'flat', x: 0, z: -0.6, width: 2.2, depth: 1.8, y: 0.85, surfaceType: 'wood', thickness: 0.24 },
      // Central downhill ramp (z: -3.5 to -1.5, y: 0 at z=-3.5 -> 0.85 at z=-1.5)
      { kind: 'ramp', x: 0, z: -2.5, width: 2.2, depth: 2.0, axis: 'z', yStart: 0, yEnd: 0.85, surfaceType: 'felt' },
      // Left lower bypass lane (x: -2.4 to -1.1, z: -3.5 to 2.3)
      { kind: 'flat', x: -1.75, z: -0.6, width: 1.3, depth: 5.8, y: 0, surfaceType: 'felt' },
      // Right lower bypass lane (x: 1.1 to 2.4, z: -3.5 to 2.3)
      { kind: 'flat', x: 1.75, z: -0.6, width: 1.3, depth: 5.8, y: 0, surfaceType: 'felt' },
      // Cup green plateau (z: -5.3 to -3.5)
      { kind: 'flat', x: 0, z: -4.4, width: 4.8, depth: 1.8, y: 0, surfaceType: 'felt' },
    ],
    walls: [
      ...rectWalls(0, 0, 4.8, 10.6, 0),
      // Low guard rails along elevated bridge deck edges (y: 0.85)
      { x1: -1.1, z1: -1.5, x2: -1.1, z2: 0.3, y: 0.85, height: 0.26, thickness: 0.14, material: 'brass', restitution: 0.9 },
      { x1: 1.1, z1: -1.5, x2: 1.1, z2: 0.3, y: 0.85, height: 0.26, thickness: 0.14, material: 'brass', restitution: 0.9 },
      // Side walls separating ramp masonry from lower bypass channels
      { x1: -1.1, z1: -3.5, x2: -1.1, z2: 2.3, y: 0, height: 0.85, thickness: 0.16, material: 'walnut' },
      { x1: 1.1, z1: -3.5, x2: 1.1, z2: 2.3, y: 0, height: 0.85, thickness: 0.16, material: 'walnut' },
    ],
    obstacles: [
      // Angled brass bumpers in the lower bypass lanes to reward precision
      { x: -1.75, z: -0.6, y: 0, width: 0.55, depth: 0.55, height: 0.42, rotationY: Math.PI / 4, material: 'brass', restitution: 0.94 },
      { x: 1.75, z: -0.6, y: 0, width: 0.55, depth: 0.55, height: 0.42, rotationY: Math.PI / 4, material: 'brass', restitution: 0.94 },
    ],
    movingBumpers: [],
    rotatingPaddles: [],
    props: [
      { kind: 'tree', x: -3.0, y: 0, z: 3.6, scale: 1.0, variant: 1 },
      { kind: 'tree', x: -3.1, y: 0, z: -3.4, scale: 1.15, variant: 0 },
      { kind: 'tree', x: 3.05, y: 0, z: -2.0, scale: 0.9, variant: 2 },
      { kind: 'lantern', x: -3.0, y: 0, z: -0.6, scale: 0.92 },
      { kind: 'lantern', x: 3.0, y: 0, z: -0.6, scale: 0.92 },
      { kind: 'monolith', x: 3.05, y: 0, z: 3.1, scale: 0.9, rotationY: 0.3 },
    ],
    camera: {
      overviewOffset: { x: 7.4, y: 7.8, z: 7.8 },
      lookTarget: { x: 0, y: 0.4, z: -0.3 },
      ballOffset: { x: 1.4, y: 4.3, z: 5.8 },
    },
  },

  // =========================================================================
  // HOLE 4: THE PENDULUM GATE (Par 3)
  // Architectural archway guarded by a smoothly oscillating brass bumper
  // =========================================================================
  {
    id: 4,
    name: 'The Pendulum Gate',
    subtitle: 'Time your stroke past the sliding brushed-brass sentinel',
    featureTag: 'Sliding Brass Bumper',
    par: 3,
    plinth: { width: 7.2, depth: 11.8, centerX: 0, centerZ: 0 },
    tee: { x: 0, y: 0, z: 4.1 },
    cup: { x: 0, y: 0, z: -3.8 },
    surfaces: [
      { kind: 'flat', x: 0, z: 0, width: 4.4, depth: 10.0, y: 0, surfaceType: 'felt' },
    ],
    walls: [
      ...rectWalls(0, 0, 4.4, 10.0, 0),
      // Rear 45-degree brass corner reflectors
      { x1: -2.2, z1: -4.1, x2: -1.3, z2: -5.0, y: 0, height: 0.4, material: 'brass', restitution: 0.94 },
      { x1: 2.2, z1: -4.1, x2: 1.3, z2: -5.0, y: 0, height: 0.4, material: 'brass', restitution: 0.94 },
    ],
    obstacles: [
      // Left and right architectural gate pilasters framing the central throat
      { x: -1.55, z: 0.3, y: 0, width: 1.25, depth: 0.55, height: 0.85, material: 'walnut' },
      { x: 1.55, z: 0.3, y: 0, width: 1.25, depth: 0.55, height: 0.85, material: 'walnut' },
      // Two diamond brass posts guarding the cup approach
      { x: -0.95, z: -2.2, y: 0, width: 0.46, depth: 0.46, height: 0.44, rotationY: Math.PI / 4, material: 'brass', restitution: 0.95 },
      { x: 0.95, z: -2.2, y: 0, width: 0.46, depth: 0.46, height: 0.44, rotationY: Math.PI / 4, material: 'brass', restitution: 0.95 },
    ],
    movingBumpers: [
      {
        id: 'h4_gate',
        x: 0,
        y: 0,
        z: 1.15,
        width: 1.15,
        height: 0.44,
        depth: 0.36,
        axis: 'x',
        amplitude: 1.45,
        speed: 1.85,
        phase: 0,
        restitution: 0.96,
      },
    ],
    rotatingPaddles: [],
    props: [
      { kind: 'tree', x: -2.9, y: 0, z: -3.5, scale: 1.05, variant: 0 },
      { kind: 'tree', x: 2.9, y: 0, z: 3.0, scale: 0.95, variant: 2 },
      { kind: 'lantern', x: -2.85, y: 0, z: 0.3, scale: 1.0 },
      { kind: 'lantern', x: 2.85, y: 0, z: 0.3, scale: 1.0 },
      { kind: 'pavilion', x: 2.95, y: 0, z: -3.2, scale: 0.72, rotationY: -0.25 },
    ],
    camera: {
      overviewOffset: { x: 6.8, y: 7.6, z: 8.0 },
      lookTarget: { x: 0, y: 0.25, z: -0.2 },
      ballOffset: { x: 1.1, y: 4.1, z: 5.5 },
    },
  },

  // =========================================================================
  // HOLE 5: THE SPLIT TERRACE (Par 3)
  // High-risk elevated ramp on left vs. wide lower terrace with cork bunker
  // =========================================================================
  {
    id: 5,
    name: 'The Split Terrace',
    subtitle: 'Take the bold elevated shortcut or skirt the cork bunker',
    featureTag: 'Split Elevation & Cork',
    par: 3,
    plinth: { width: 8.6, depth: 11.8, centerX: 0, centerZ: 0 },
    tee: { x: 0.5, y: 0, z: 4.1 },
    cup: { x: -1.1, y: 0.7, z: -3.7 },
    surfaces: [
      // Lower tee courtyard (x: -2.8 to +2.8, z: 1.8 to 5.0)
      { kind: 'flat', x: 0, z: 3.4, width: 5.6, depth: 3.2, y: 0, surfaceType: 'felt' },
      // Left direct steep ramp (x: -2.8 to -0.8, z: -1.0 to 1.8, y: 0 at z=+1.8 -> 0.7 at z=-1.0)
      { kind: 'ramp', x: -1.8, z: 0.4, width: 2.0, depth: 2.8, axis: 'z', yStart: 0.7, yEnd: 0, surfaceType: 'felt' },
      // Right lower terrace (x: -0.8 to 2.8, z: -2.0 to 1.8, y: 0)
      { kind: 'flat', x: 1.0, z: -0.1, width: 3.6, depth: 3.8, y: 0, surfaceType: 'felt' },
      // Recessed cork sand bunker on right terrace
      { kind: 'flat', x: 0.85, z: -0.1, width: 1.5, depth: 2.2, y: 0.015, surfaceType: 'sand' },
      // Right-to-left gentle climb ramp to upper green (x: 0.8 to 2.8, z: -4.8 to -2.0, y: 0 at z=-2.0 -> 0.7 at z=-4.8)
      { kind: 'ramp', x: 1.8, z: -3.4, width: 2.0, depth: 2.8, axis: 'z', yStart: 0.7, yEnd: 0, surfaceType: 'felt' },
      // Upper terrace green (x: -2.8 to 0.8, z: -4.8 to -1.0, y: 0.7)
      { kind: 'flat', x: -1.0, z: -2.9, width: 3.6, depth: 3.8, y: 0.7, surfaceType: 'felt', thickness: 0.7 },
    ],
    walls: [
      // Outer boundary along low terrace
      { x1: -2.8, z1: 5.0, x2: 2.8, z2: 5.0, y: 0, height: 0.38, material: 'birch' },
      { x1: 2.8, z1: 5.0, x2: 2.8, z2: -2.0, y: 0, height: 0.38, material: 'birch' },
      { x1: -2.8, z1: 5.0, x2: -2.8, z2: 1.8, y: 0, height: 0.38, material: 'birch' },
      // Left ramp outer wall (elevated tall wall to cover slope)
      { x1: -2.8, z1: 1.8, x2: -2.8, z2: -1.0, y: 0, height: 1.08, material: 'birch' },
      // Right upper ramp outer wall
      { x1: 2.8, z1: -2.0, x2: 2.8, z2: -4.8, y: 0, height: 1.08, material: 'birch' },
      // Upper terrace perimeter walls (y: 0.7)
      { x1: -2.8, z1: -1.0, x2: -2.8, z2: -4.8, y: 0.7, height: 0.38, material: 'birch' },
      { x1: -2.8, z1: -4.8, x2: 2.8, z2: -4.8, y: 0.7, height: 0.38, material: 'birch' },
      // 45-degree brass bank behind upper right ramp exit
      { x1: 2.8, z1: -3.7, x2: 1.7, z2: -4.8, y: 0.7, height: 0.44, material: 'brass', restitution: 0.95 },
      // Step wall dividing left ramp & upper terrace from right lower terrace
      { x1: -0.8, z1: 1.8, x2: -0.8, z2: -1.0, y: 0, height: 0.9, thickness: 0.18, material: 'walnut' },
      { x1: -0.8, z1: -1.0, x2: 0.8, z2: -1.0, y: 0, height: 0.95, thickness: 0.18, material: 'walnut' },
      { x1: 0.8, z1: -1.0, x2: 0.8, z2: -2.0, y: 0, height: 0.95, thickness: 0.18, material: 'walnut' },
      // Low curb along upper terrace edge facing right ramp so ball transitions cleanly at top
      { x1: 0.8, z1: -2.0, x2: 0.8, z2: -3.1, y: 0.7, height: 0.25, thickness: 0.16, material: 'walnut' },
    ],
    obstacles: [
      // Walnut plinth post guarding direct ramp entrance slightly
      { x: -1.8, z: 2.15, y: 0, width: 0.42, depth: 0.42, height: 0.45, rotationY: Math.PI / 4, material: 'brass', restitution: 0.92 },
    ],
    movingBumpers: [],
    rotatingPaddles: [],
    props: [
      { kind: 'tree', x: -3.55, y: 0, z: -3.6, scale: 1.15, variant: 0 },
      { kind: 'tree', x: -3.6, y: 0, z: 2.5, scale: 0.88, variant: 1 },
      { kind: 'tree', x: 3.5, y: 0, z: 1.8, scale: 1.0, variant: 2 },
      { kind: 'monolith', x: 3.55, y: 0, z: -2.8, scale: 1.05, rotationY: 0.18 },
      { kind: 'lantern', x: -3.5, y: 0, z: -0.4, scale: 0.95 },
    ],
    camera: {
      overviewOffset: { x: 7.8, y: 8.2, z: 8.2 },
      lookTarget: { x: 0, y: 0.35, z: -0.3 },
      ballOffset: { x: 1.4, y: 4.5, z: 5.8 },
    },
  },

  // =========================================================================
  // HOLE 6: THE PINWHEEL PAVILION (Par 3)
  // Signature miniature architectural windmill with 4 rotating brass vanes
  // =========================================================================
  {
    id: 6,
    name: 'The Pinwheel Pavilion',
    subtitle: 'Thread the revolving balsa-and-brass windmill blades',
    featureTag: 'Rotating Windmill',
    par: 3,
    plinth: { width: 7.8, depth: 12.0, centerX: 0, centerZ: 0 },
    tee: { x: 0, y: 0, z: 4.3 },
    cup: { x: 0, y: 0, z: -4.1 },
    surfaces: [
      { kind: 'flat', x: 0, z: 0, width: 4.6, depth: 10.4, y: 0, surfaceType: 'felt' },
    ],
    walls: [
      ...rectWalls(0, 0, 4.6, 10.4, 0),
      // Funnel chamfers guiding toward the windmill arch
      { x1: -2.3, z1: 1.8, x2: -1.45, z2: 0.4, y: 0, height: 0.4, material: 'birch' },
      { x1: 2.3, z1: 1.8, x2: 1.45, z2: 0.4, y: 0, height: 0.4, material: 'birch' },
      { x1: -1.45, z1: -0.4, x2: -2.3, z2: -1.8, y: 0, height: 0.4, material: 'birch' },
      { x1: 1.45, z1: -0.4, x2: 2.3, z2: -1.8, y: 0, height: 0.4, material: 'birch' },
      // Cup rear brass banking facets
      { x1: -2.3, z1: -4.2, x2: -1.2, z2: -5.2, y: 0, height: 0.42, material: 'brass', restitution: 0.94 },
      { x1: 2.3, z1: -4.2, x2: 1.2, z2: -5.2, y: 0, height: 0.42, material: 'brass', restitution: 0.94 },
    ],
    obstacles: [
      // Windmill stone/walnut bridge piers straddling the central arch (clear opening x: -0.85 to +0.85)
      { x: -1.45, z: 0, y: 0, width: 1.1, depth: 0.95, height: 1.1, material: 'walnut' },
      { x: 1.45, z: 0, y: 0, width: 1.1, depth: 0.95, height: 1.1, material: 'walnut' },
    ],
    movingBumpers: [],
    rotatingPaddles: [
      {
        id: 'h6_windmill',
        x: 0,
        y: 0,
        z: 0.62,
        bladeCount: 4,
        bladeLength: 1.25,
        bladeThickness: 0.16,
        bladeHeight: 0.38,
        angularSpeed: 1.35,
        initialAngle: 0.4,
        style: 'windmill',
        towerWidth: 3.1,
      },
    ],
    props: [
      { kind: 'tree', x: -3.15, y: 0, z: -3.5, scale: 1.1, variant: 0 },
      { kind: 'tree', x: -3.2, y: 0, z: 3.1, scale: 0.85, variant: 2 },
      { kind: 'tree', x: 3.15, y: 0, z: -2.6, scale: 0.95, variant: 1 },
      { kind: 'tree', x: 3.1, y: 0, z: 2.9, scale: 1.05, variant: 0 },
      { kind: 'lantern', x: -3.0, y: 0, z: -0.1, scale: 0.92 },
      { kind: 'lantern', x: 3.0, y: 0, z: -0.1, scale: 0.92 },
    ],
    camera: {
      overviewOffset: { x: 7.2, y: 7.8, z: 8.2 },
      lookTarget: { x: 0, y: 0.5, z: 0 },
      ballOffset: { x: 1.3, y: 4.2, z: 5.8 },
    },
  },

  // =========================================================================
  // HOLE 7: THE TWIN PISTONS (Par 4)
  // S-curve architectural gallery with counter-sliding brass bumper blocks
  // =========================================================================
  {
    id: 7,
    name: 'The Twin Pistons',
    subtitle: 'Navigate an S-curve gallery guarded by counter-sliding brass pistons',
    featureTag: 'Dual Moving Pistons',
    par: 4,
    plinth: { width: 10.4, depth: 12.2, centerX: 0, centerZ: 0 },
    tee: { x: -2.5, y: 0, z: 4.3 },
    cup: { x: 2.5, y: 0, z: -4.2 },
    surfaces: [
      // South-west straightway (x: -4.0 to -1.0, z: 0.6 to 5.2)
      { kind: 'flat', x: -2.5, z: 2.9, width: 3.0, depth: 4.6, y: 0, surfaceType: 'felt' },
      // Central transverse gallery (x: -4.0 to 4.0, z: -1.2 to 1.4)
      { kind: 'flat', x: 0, z: 0.1, width: 8.0, depth: 2.6, y: 0, surfaceType: 'felt' },
      // North-east finishing leg (x: 1.0 to 4.0, z: -5.2 to -0.6)
      { kind: 'flat', x: 2.5, z: -2.9, width: 3.0, depth: 4.6, y: 0, surfaceType: 'felt' },
    ],
    walls: [
      // South tee box & left side
      { x1: -4.0, z1: 5.2, x2: -1.0, z2: 5.2, y: 0, height: 0.38, material: 'birch' },
      { x1: -4.0, z1: 5.2, x2: -4.0, z2: 0.0, y: 0, height: 0.38, material: 'birch' },
      // Brass 45-degree corner #1 (west turn)
      { x1: -4.0, z1: 0.0, x2: -2.8, z2: -1.2, y: 0, height: 0.44, material: 'brass', restitution: 0.96 },
      // Upper edge of central gallery (from west chamfer to inner NE corner)
      { x1: -2.8, z1: -1.2, x2: 1.0, z2: -1.2, y: 0, height: 0.38, material: 'birch' },
      // Inner left wall of north-east leg
      { x1: 1.0, z1: -1.2, x2: 1.0, z2: -5.2, y: 0, height: 0.38, material: 'birch' },
      // North cup end wall
      { x1: 1.0, z1: -5.2, x2: 4.0, z2: -5.2, y: 0, height: 0.38, material: 'birch' },
      // East outer wall down to brass corner #2
      { x1: 4.0, z1: -5.2, x2: 4.0, z2: 0.2, y: 0, height: 0.38, material: 'birch' },
      // Brass 45-degree corner #2 (east turn)
      { x1: 4.0, z1: 0.2, x2: 2.8, z2: 1.4, y: 0, height: 0.44, material: 'brass', restitution: 0.96 },
      // Lower edge of central gallery
      { x1: 2.8, z1: 1.4, x2: -1.0, z2: 1.4, y: 0, height: 0.38, material: 'birch' },
      // Inner right wall of south-west leg
      { x1: -1.0, z1: 1.4, x2: -1.0, z2: 5.2, y: 0, height: 0.38, material: 'birch' },
    ],
    obstacles: [
      { x: -1.0, z: 1.4, y: 0, width: 0.42, depth: 0.42, height: 0.5, rotationY: Math.PI / 4, material: 'brass', restitution: 0.92 },
      { x: 1.0, z: -1.2, y: 0, width: 0.42, depth: 0.42, height: 0.5, rotationY: Math.PI / 4, material: 'brass', restitution: 0.92 },
    ],
    movingBumpers: [
      {
        id: 'h7_piston_a',
        x: -0.95,
        y: 0,
        z: 0.1,
        width: 0.44,
        height: 0.44,
        depth: 1.05,
        axis: 'z',
        amplitude: 0.72,
        speed: 2.0,
        phase: 0,
        restitution: 0.96,
      },
      {
        id: 'h7_piston_b',
        x: 0.95,
        y: 0,
        z: 0.1,
        width: 0.44,
        height: 0.44,
        depth: 1.05,
        axis: 'z',
        amplitude: 0.72,
        speed: 2.0,
        phase: Math.PI,
        restitution: 0.96,
      },
    ],
    rotatingPaddles: [],
    props: [
      { kind: 'pavilion', x: 2.5, y: 0, z: 3.4, scale: 0.95, rotationY: 0 },
      { kind: 'pavilion', x: -2.6, y: 0, z: -3.3, scale: 0.85, rotationY: Math.PI / 2 },
      { kind: 'tree', x: 0.7, y: 0, z: 3.2, scale: 1.05, variant: 0 },
      { kind: 'tree', x: -0.7, y: 0, z: -3.2, scale: 0.98, variant: 1 },
      { kind: 'monolith', x: 3.8, y: 0, z: 2.8, scale: 0.85, rotationY: 0.4 },
      { kind: 'lantern', x: -4.2, y: 0, z: -1.2, scale: 0.9 },
      { kind: 'lantern', x: 4.2, y: 0, z: 1.2, scale: 0.9 },
    ],
    camera: {
      overviewOffset: { x: 6.4, y: 9.2, z: 9.4 },
      lookTarget: { x: 0, y: 0.25, z: 0 },
      ballOffset: { x: -1.8, y: 4.5, z: 6.2 },
    },
  },

  // =========================================================================
  // HOLE 8: THE CORK CANYON (Par 4)
  // Narrow elevated timber bridge spanning recessed cork sand bunkers
  // =========================================================================
  {
    id: 8,
    name: 'The Cork Canyon',
    subtitle: 'Thread the elevated timber bridge above recessed cork bunkers',
    featureTag: 'Bridge & Cork Bunkers',
    par: 4,
    plinth: { width: 8.4, depth: 12.8, centerX: 0, centerZ: 0 },
    tee: { x: 0, y: 0, z: 4.8 },
    cup: { x: 0, y: 0.35, z: -4.6 },
    surfaces: [
      // Tee apron (z: 2.8 to 5.6, y: 0)
      { kind: 'flat', x: 0, z: 4.2, width: 4.8, depth: 2.8, y: 0, surfaceType: 'felt' },
      // Approach ramp onto central timber bridge (x: -0.95 to 0.95, z: 1.0 to 2.8, y: 0 -> 0.72)
      { kind: 'ramp', x: 0, z: 1.9, width: 1.9, depth: 1.8, axis: 'z', yStart: 0.72, yEnd: 0, surfaceType: 'wood' },
      // Elevated central timber bridge (x: -0.95 to 0.95, z: -1.4 to 1.0, y: 0.72)
      { kind: 'flat', x: 0, z: -0.2, width: 1.9, depth: 2.4, y: 0.72, surfaceType: 'wood', thickness: 0.22 },
      // Bridge exit ramp down to crowned green (x: -0.95 to 0.95, z: -2.8 to -1.4, y: 0.35 at z=-2.8 -> 0.72 at z=-1.4)
      { kind: 'ramp', x: 0, z: -2.1, width: 1.9, depth: 1.4, axis: 'z', yStart: 0.35, yEnd: 0.72, surfaceType: 'wood' },
      // Left recessed cork canyon floor (x: -2.7 to -0.95, z: -1.6 to 2.8, y: 0)
      { kind: 'flat', x: -1.825, z: 0.6, width: 1.75, depth: 4.4, y: 0, surfaceType: 'sand' },
      // Right recessed cork canyon floor (x: 0.95 to 2.7, z: -1.6 to 2.8, y: 0)
      { kind: 'flat', x: 1.825, z: 0.6, width: 1.75, depth: 4.4, y: 0, surfaceType: 'sand' },
      // Left recovery ramp from cork bunker to crowned green (z: -2.8 to -1.6, y: 0 -> 0.35)
      { kind: 'ramp', x: -1.825, z: -2.2, width: 1.75, depth: 1.2, axis: 'z', yStart: 0.35, yEnd: 0, surfaceType: 'felt' },
      // Right recovery ramp from cork bunker to crowned green (z: -2.8 to -1.6, y: 0 -> 0.35)
      { kind: 'ramp', x: 1.825, z: -2.2, width: 1.75, depth: 1.2, axis: 'z', yStart: 0.35, yEnd: 0, surfaceType: 'felt' },
      // Elevated crowned cup green (x: -2.7 to 2.7, z: -5.6 to -2.8, y: 0.35)
      { kind: 'flat', x: 0, z: -4.2, width: 5.4, depth: 2.8, y: 0.35, surfaceType: 'felt', thickness: 0.35 },
    ],
    walls: [
      // South tee wall
      { x1: -2.4, z1: 5.6, x2: 2.4, z2: 5.6, y: 0, height: 0.38, material: 'birch' },
      // Flare from tee box to wider canyon
      { x1: -2.4, z1: 5.6, x2: -2.4, z2: 2.8, y: 0, height: 0.38, material: 'birch' },
      { x1: 2.4, z1: 5.6, x2: 2.4, z2: 2.8, y: 0, height: 0.38, material: 'birch' },
      { x1: -2.4, z1: 2.8, x2: -2.7, z2: 2.8, y: 0, height: 0.38, material: 'birch' },
      { x1: 2.4, z1: 2.8, x2: 2.7, z2: 2.8, y: 0, height: 0.38, material: 'birch' },
      // Outer canyon walls (tall enough to cover elevated green)
      { x1: -2.7, z1: 2.8, x2: -2.7, z2: -5.6, y: 0, height: 0.74, material: 'birch' },
      { x1: 2.7, z1: 2.8, x2: 2.7, z2: -5.6, y: 0, height: 0.74, material: 'birch' },
      // North cup green back wall (y: 0.35)
      { x1: -2.7, z1: -5.6, x2: 2.7, z2: -5.6, y: 0.35, height: 0.38, material: 'birch' },
      // Rear corner brass cushions
      { x1: -2.7, z1: -4.6, x2: -1.7, z2: -5.6, y: 0.35, height: 0.42, material: 'brass', restitution: 0.94 },
      { x1: 2.7, z1: -4.6, x2: 1.7, z2: -5.6, y: 0.35, height: 0.42, material: 'brass', restitution: 0.94 },
      // Low guard rails on first half of bridge only (second half opens over canyon for drama!)
      { x1: -0.95, z1: 1.0, x2: -0.95, z2: -0.1, y: 0.72, height: 0.2, thickness: 0.12, material: 'brass', restitution: 0.88 },
      { x1: 0.95, z1: 1.0, x2: 0.95, z2: -0.1, y: 0.72, height: 0.2, thickness: 0.12, material: 'brass', restitution: 0.88 },
    ],
    obstacles: [
      // Two small walnut plinth blocks flanking the cup on the green
      { x: -1.25, z: -3.6, y: 0.35, width: 0.65, depth: 0.28, height: 0.38, rotationY: 0.42, material: 'walnut' },
      { x: 1.25, z: -3.6, y: 0.35, width: 0.65, depth: 0.28, height: 0.38, rotationY: -0.42, material: 'walnut' },
    ],
    movingBumpers: [],
    rotatingPaddles: [],
    props: [
      { kind: 'tree', x: -3.45, y: 0, z: -4.2, scale: 1.15, variant: 0 },
      { kind: 'tree', x: -3.5, y: 0, z: 3.8, scale: 0.9, variant: 1 },
      { kind: 'tree', x: 3.45, y: 0, z: -3.5, scale: 1.05, variant: 2 },
      { kind: 'monolith', x: 3.45, y: 0, z: 0.6, scale: 1.1, rotationY: -0.15 },
      { kind: 'monolith', x: -3.45, y: 0, z: -0.6, scale: 0.95, rotationY: 0.2 },
      { kind: 'lantern', x: 3.45, y: 0, z: 3.6, scale: 0.95 },
    ],
    camera: {
      overviewOffset: { x: 7.8, y: 8.6, z: 8.8 },
      lookTarget: { x: 0, y: 0.4, z: -0.2 },
      ballOffset: { x: 1.4, y: 4.4, z: 6.4 },
    },
  },

  // =========================================================================
  // HOLE 9: THE GRAND CONSERVATORY (Par 4)
  // Signature finale: launch ramp, rotating brass turnstile & octagonal pavilion
  // =========================================================================
  {
    id: 9,
    name: 'The Grand Conservatory',
    subtitle: 'Ascend the ramp past the rotating brass turnstile to the octagonal pavilion',
    featureTag: 'Ramp & Brass Turnstile',
    par: 4,
    plinth: { width: 9.2, depth: 13.4, centerX: 0, centerZ: 0 },
    tee: { x: 0, y: 0, z: 5.1 },
    cup: { x: 0, y: 0.85, z: -4.5 },
    surfaces: [
      // Lower grand tee apron (z: 3.2 to 5.9, y: 0)
      { kind: 'flat', x: 0, z: 4.55, width: 3.6, depth: 2.7, y: 0, surfaceType: 'felt' },
      // Wide uphill launch ramp (z: 0.8 to 3.2, y: 0 at z=+3.2 -> 0.85 at z=+0.8)
      { kind: 'ramp', x: 0, z: 2.0, width: 3.0, depth: 2.4, axis: 'z', yStart: 0.85, yEnd: 0, surfaceType: 'felt' },
      // Upper octagonal conservatory courtyard (z: -5.8 to 0.8, width 6.2, y: 0.85)
      { kind: 'flat', x: 0, z: -2.5, width: 6.2, depth: 6.6, y: 0.85, surfaceType: 'felt', thickness: 0.85 },
      // Flanking cork accent strips on outer conservatory wings
      { kind: 'flat', x: -2.35, z: -2.5, width: 1.0, depth: 2.2, y: 0.865, surfaceType: 'sand' },
      { kind: 'flat', x: 2.35, z: -2.5, width: 1.0, depth: 2.2, y: 0.865, surfaceType: 'sand' },
    ],
    walls: [
      // Tee apron walls (y: 0)
      { x1: -1.8, z1: 5.9, x2: 1.8, z2: 5.9, y: 0, height: 0.38, material: 'birch' },
      { x1: -1.8, z1: 5.9, x2: -1.8, z2: 3.2, y: 0, height: 0.38, material: 'birch' },
      { x1: 1.8, z1: 5.9, x2: 1.8, z2: 3.2, y: 0, height: 0.38, material: 'birch' },
      { x1: -1.8, z1: 3.2, x2: -1.5, z2: 3.2, y: 0, height: 0.38, material: 'birch' },
      { x1: 1.8, z1: 3.2, x2: 1.5, z2: 3.2, y: 0, height: 0.38, material: 'birch' },
      // Ramp side walls (covering full rise)
      { x1: -1.5, z1: 3.2, x2: -1.5, z2: 0.8, y: 0, height: 1.24, material: 'birch' },
      { x1: 1.5, z1: 3.2, x2: 1.5, z2: 0.8, y: 0, height: 1.24, material: 'birch' },
      // Conservatory lower shoulders (y: 0.85)
      { x1: -1.5, z1: 0.8, x2: -3.1, z2: -0.5, y: 0.85, height: 0.4, material: 'walnut' },
      { x1: 1.5, z1: 0.8, x2: 3.1, z2: -0.5, y: 0.85, height: 0.4, material: 'walnut' },
      // Conservatory outer flanks
      { x1: -3.1, z1: -0.5, x2: -3.1, z2: -4.2, y: 0.85, height: 0.4, material: 'walnut' },
      { x1: 3.1, z1: -0.5, x2: 3.1, z2: -4.2, y: 0.85, height: 0.4, material: 'walnut' },
      // Octagonal brass banking walls behind the cup
      { x1: -3.1, z1: -4.2, x2: -1.5, z2: -5.8, y: 0.85, height: 0.46, material: 'brass', restitution: 0.96 },
      { x1: 3.1, z1: -4.2, x2: 1.5, z2: -5.8, y: 0.85, height: 0.46, material: 'brass', restitution: 0.96 },
      { x1: -1.5, z1: -5.8, x2: 1.5, z2: -5.8, y: 0.85, height: 0.46, material: 'brass', restitution: 0.96 },
    ],
    obstacles: [
      // Dual brass diamond deflectors flanking the final cup lane
      { x: -1.3, z: -3.7, y: 0.85, width: 0.48, depth: 0.48, height: 0.42, rotationY: Math.PI / 4, material: 'brass', restitution: 0.95 },
      { x: 1.3, z: -3.7, y: 0.85, width: 0.48, depth: 0.48, height: 0.42, rotationY: Math.PI / 4, material: 'brass', restitution: 0.95 },
    ],
    movingBumpers: [
      {
        id: 'h9_guard',
        x: 0,
        y: 0.85,
        z: -3.4,
        width: 0.9,
        height: 0.36,
        depth: 0.28,
        axis: 'x',
        amplitude: 0.95,
        speed: 1.55,
        phase: 0.7,
        restitution: 0.95,
      },
    ],
    rotatingPaddles: [
      {
        id: 'h9_turnstile',
        x: 0,
        y: 0.85,
        z: -1.15,
        bladeCount: 4,
        bladeLength: 1.35,
        bladeThickness: 0.16,
        bladeHeight: 0.34,
        angularSpeed: -1.25,
        initialAngle: 0.2,
        style: 'turnstile',
      },
    ],
    props: [
      { kind: 'pavilion', x: -3.4, y: 0, z: 3.6, scale: 0.82, rotationY: 0.2 },
      { kind: 'pavilion', x: 3.4, y: 0, z: 3.6, scale: 0.82, rotationY: -0.2 },
      { kind: 'tree', x: -3.8, y: 0, z: -4.9, scale: 1.2, variant: 0 },
      { kind: 'tree', x: 3.8, y: 0, z: -4.9, scale: 1.15, variant: 1 },
      { kind: 'tree', x: -3.9, y: 0, z: -0.2, scale: 0.95, variant: 2 },
      { kind: 'tree', x: 3.9, y: 0, z: -0.2, scale: 0.95, variant: 0 },
      { kind: 'lantern', x: -2.2, y: 0.85, z: -5.4, scale: 0.78 },
      { kind: 'lantern', x: 2.2, y: 0.85, z: -5.4, scale: 0.78 },
      { kind: 'ruler', x: -3.85, y: 0, z: 1.7, scale: 1.0, rotationY: Math.PI / 2 },
    ],
    camera: {
      overviewOffset: { x: 8.6, y: 9.2, z: 9.6 },
      lookTarget: { x: 0, y: 0.65, z: -0.6 },
      ballOffset: { x: 1.5, y: 4.8, z: 6.4 },
    },
  },
];

export const TOTAL_COURSE_PAR = COURSE_HOLES.reduce((acc, h) => acc + h.par, 0);
