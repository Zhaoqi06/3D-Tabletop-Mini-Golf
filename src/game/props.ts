import * as THREE from 'three';
import type { CraftMaterialLibrary } from './materials';
import type { DioramaPropDef, MovingBumperDef, RotatingPaddleDef } from './types';

function enableShadows(group: THREE.Object3D, cast = true, receive = true): void {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

/**
 * Composite 6-part architectural balsa-and-felt scale-model tree
 * Grounded at y = 0 (bottom-center pivot).
 */
export function createBalsaTree(
  mats: CraftMaterialLibrary,
  variant = 0,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();

  // 1. Turned birch base plinth disc
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.06, 16), mats.birch);
  base.position.y = 0.03;
  g.add(base);

  // 2. Tapered oiled walnut trunk
  const trunkH = variant === 1 ? 0.52 : 0.44;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.075, trunkH, 10),
    mats.walnut,
  );
  trunk.position.y = 0.06 + trunkH / 2;
  g.add(trunk);

  // 3-5. Layered architectural foliage tiers (octagonal/cone craft discs)
  const leafMat =
    variant === 0 ? mats.balsaLeafA : variant === 1 ? mats.balsaLeafB : mats.balsaLeafC;
  const tiers =
    variant === 1
      ? [
          { rBot: 0.34, rTop: 0.14, h: 0.36, y: 0.62 },
          { rBot: 0.27, rTop: 0.09, h: 0.34, y: 0.9 },
          { rBot: 0.19, rTop: 0.02, h: 0.3, y: 1.15 },
        ]
      : [
          { rBot: 0.42, rTop: 0.28, h: 0.26, y: 0.56 },
          { rBot: 0.33, rTop: 0.17, h: 0.28, y: 0.8 },
          { rBot: 0.22, rTop: 0.03, h: 0.26, y: 1.04 },
        ];

  const sides = variant === 2 ? 6 : 8;
  tiers.forEach((t) => {
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(t.rTop, t.rBot, t.h, sides),
      leafMat,
    );
    cone.position.y = t.y;
    g.add(cone);
  });

  // 6. Tiny brushed brass finial cap
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), mats.brass);
  finial.position.y = variant === 1 ? 1.32 : 1.19;
  g.add(finial);

  g.scale.setScalar(scale);
  enableShadows(g, true, true);
  return g;
}

/**
 * Composite 8-part architectural miniature pergola pavilion.
 */
export function createArchitecturalPavilion(
  mats: CraftMaterialLibrary,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();

  // Stepped travertine & walnut base
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.09, 1.45), mats.walnut);
  step1.position.y = 0.045;
  g.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 1.25), mats.travertine);
  step2.position.y = 0.13;
  g.add(step2);

  // Four corner birch columns with brass footings
  const colPositions = [
    [-0.48, -0.48],
    [0.48, -0.48],
    [-0.48, 0.48],
    [0.48, 0.48],
  ];
  for (const [cx, cz] of colPositions) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.14), mats.brass);
    foot.position.set(cx, 0.2, cz);
    g.add(foot);

    const col = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.09), mats.birch);
    col.position.set(cx, 0.62, cz);
    g.add(col);
  }

  // Cantilevered birch roof cornice & louvered slats
  const roofFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.42), mats.walnut);
  roofFrame.position.y = 1.05;
  g.add(roofFrame);

  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.08), mats.birch);
    slat.position.set(0, 1.11, i * 0.24);
    g.add(slat);
  }

  // Brass roof crown accent
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.14, 0.12, 4), mats.brass);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 1.19;
  g.add(cap);

  g.scale.setScalar(scale);
  enableShadows(g, true, true);
  return g;
}

/**
 * Composite 5-part architectural table lantern post.
 */
export function createLanternPost(
  mats: CraftMaterialLibrary,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.24), mats.walnut);
  plinth.position.y = 0.04;
  g.add(plinth);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.62, 10), mats.brassDark);
  stem.position.y = 0.39;
  g.add(stem);

  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.2), mats.brass);
  collar.position.y = 0.71;
  g.add(collar);

  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), mats.creamPaper);
  diffuser.position.y = 0.84;
  g.add(diffuser);

  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 4), mats.brass);
  hood.rotation.y = Math.PI / 4;
  hood.position.y = 1.02;
  g.add(hood);

  g.scale.setScalar(scale);
  enableShadows(g, true, true);
  return g;
}

/**
 * Composite 4-part sculptural stepped travertine & walnut monolith.
 */
export function createSteppedMonolith(
  mats: CraftMaterialLibrary,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.48), mats.walnut);
  base.position.y = 0.06;
  g.add(base);

  const blockA = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.3), mats.travertine);
  blockA.position.set(-0.12, 0.4, 0);
  g.add(blockA);

  const blockB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.24), mats.birch);
  blockB.position.set(0.17, 0.3, 0.04);
  g.add(blockB);

  const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.32), mats.brass);
  inlay.position.set(-0.12, 0.7, 0);
  g.add(inlay);

  g.scale.setScalar(scale);
  enableShadows(g, true, true);
  return g;
}

/**
 * Inlaid miniature brass & birch drafting scale ruler resting on the plinth edge.
 */
export function createDraftingRuler(
  mats: CraftMaterialLibrary,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.045, 0.26), mats.birch);
  body.position.y = 0.0225;
  g.add(body);

  const edge = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.05, 0.045), mats.brass);
  edge.position.set(0, 0.025, 0.11);
  g.add(edge);

  for (let i = -7; i <= 7; i++) {
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.052, i % 2 === 0 ? 0.09 : 0.055),
      mats.walnut,
    );
    tick.position.set(i * 0.11, 0.026, 0.05);
    g.add(tick);
  }

  g.scale.setScalar(scale);
  enableShadows(g, true, true);
  return g;
}

export function buildDioramaProp(
  prop: DioramaPropDef,
  mats: CraftMaterialLibrary,
): THREE.Group {
  let g: THREE.Group;
  switch (prop.kind) {
    case 'tree':
      g = createBalsaTree(mats, prop.variant ?? 0, prop.scale ?? 1);
      break;
    case 'pavilion':
      g = createArchitecturalPavilion(mats, prop.scale ?? 1);
      break;
    case 'lantern':
      g = createLanternPost(mats, prop.scale ?? 1);
      break;
    case 'monolith':
      g = createSteppedMonolith(mats, prop.scale ?? 1);
      break;
    case 'ruler':
      g = createDraftingRuler(mats, prop.scale ?? 1);
      break;
  }
  g.position.set(prop.x, prop.y, prop.z);
  g.rotation.y = prop.rotationY ?? 0;
  return g;
}

/**
 * Composite Tee Marker assembly (two turned brass tee domes + inlaid birch tee strip).
 */
export function createTeeMarker(mats: CraftMaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.012, 0.14), mats.birch);
  strip.position.y = 0.006;
  strip.receiveShadow = true;
  g.add(strip);

  [-0.44, 0.44].forEach((x) => {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.03, 14), mats.walnut);
    collar.position.set(x, 0.015, 0);
    g.add(collar);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10), mats.brass);
    dome.position.set(x, 0.048, 0);
    dome.castShadow = true;
    g.add(dome);
  });

  return g;
}

export interface FlagstickHandle {
  group: THREE.Group;
  poleGroup: THREE.Group;
  flagMesh: THREE.Mesh;
}

/**
 * Composite Cup Well + Machined Brass Rim + Animated Flagstick assembly.
 */
export function createCupAndFlagstick(mats: CraftMaterialLibrary): FlagstickHandle {
  const group = new THREE.Group();

  // Dark recessed cup floor disc (slight polygonOffset to avoid Z-fighting)
  const wellMat = mats.cupInterior.clone();
  wellMat.polygonOffset = true;
  wellMat.polygonOffsetFactor = -2;
  wellMat.polygonOffsetUnits = -2;

  const cupDisc = new THREE.Mesh(new THREE.CircleGeometry(0.25, 28), wellMat);
  cupDisc.rotation.x = -Math.PI / 2;
  cupDisc.position.y = 0.004;
  group.add(cupDisc);

  // Machined brushed-brass lip ring
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 12, 32), mats.brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.008;
  rim.receiveShadow = true;
  group.add(rim);

  // Subtle brass outer halo inlay
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(0.275, 0.31, 32), mats.brassDark);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.003;
  group.add(outerRing);

  // Pole + Flag group (rises smoothly when the ball approaches the cup!)
  const poleGroup = new THREE.Group();

  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.08, 12), mats.brassDark);
  ferrule.position.y = 0.04;
  poleGroup.add(ferrule);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.022, 1.85, 12), mats.brass);
  pole.position.y = 0.96;
  pole.castShadow = true;
  poleGroup.add(pole);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), mats.brass);
  finial.position.y = 1.91;
  finial.castShadow = true;
  poleGroup.add(finial);

  // Sculpted tapered vermilion felt pennant flag
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, 0);
  flagShape.lineTo(0.68, 0.14);
  flagShape.lineTo(0, 0.32);
  flagShape.closePath();

  const flagGeo = new THREE.ExtrudeGeometry(flagShape, {
    depth: 0.012,
    bevelEnabled: false,
  });
  const flagMesh = new THREE.Mesh(flagGeo, mats.vermilion);
  flagMesh.position.set(0.02, 1.54, -0.006);
  flagMesh.castShadow = true;
  poleGroup.add(flagMesh);

  group.add(poleGroup);

  return { group, poleGroup, flagMesh };
}

export interface MovingBumperVisual {
  def: MovingBumperDef;
  moverGroup: THREE.Group;
}

/**
 * Composite 6-part sliding brass bumper with recessed walnut rail slot & guide rods
 * so players immediately read its exact travel bounds (clear hazard telegraph!).
 */
export function createMovingBumperVisual(
  def: MovingBumperDef,
  mats: CraftMaterialLibrary,
): { root: THREE.Group; handle: MovingBumperVisual } {
  const root = new THREE.Group();
  root.position.set(def.x, def.y, def.z);

  const travelSpan = def.amplitude * 2 + (def.axis === 'x' ? def.width : def.depth) + 0.16;
  const trackW = def.axis === 'x' ? travelSpan : 0.24;
  const trackD = def.axis === 'z' ? travelSpan : 0.24;

  // Recessed dark track channel showing full travel telegraph
  const track = new THREE.Mesh(new THREE.BoxGeometry(trackW, 0.02, trackD), mats.cupInterior);
  track.position.y = 0.01;
  track.receiveShadow = true;
  root.add(track);

  // Brass end-stop caps
  [-1, 1].forEach((dir) => {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.26), mats.brassDark);
    if (def.axis === 'x') {
      cap.position.set(dir * (travelSpan / 2), 0.035, 0);
    } else {
      cap.rotation.y = Math.PI / 2;
      cap.position.set(0, 0.035, dir * (travelSpan / 2));
    }
    root.add(cap);
  });

  // Guide rod inside track
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, travelSpan - 0.08, 10),
    mats.brass,
  );
  if (def.axis === 'x') {
    rod.rotation.z = Math.PI / 2;
  } else {
    rod.rotation.x = Math.PI / 2;
  }
  rod.position.y = 0.04;
  root.add(rod);

  // Moving composite bumper block
  const moverGroup = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(def.width, def.height * 0.72, def.depth),
    mats.walnut,
  );
  body.position.y = def.height * 0.36 + 0.03;
  moverGroup.add(body);

  // Brushed brass strike band wrapping the bumper impact height
  const band = new THREE.Mesh(
    new THREE.BoxGeometry(def.width + 0.03, def.height * 0.34, def.depth + 0.03),
    mats.brass,
  );
  band.position.y = def.height * 0.32 + 0.02;
  moverGroup.add(band);

  // Beveled top birch crown plate
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(def.width * 0.86, def.height * 0.22, def.depth * 0.86),
    mats.birch,
  );
  crown.position.y = def.height * 0.86;
  moverGroup.add(crown);

  // Center brass rivet stud
  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.05, 12), mats.brass);
  rivet.position.y = def.height + 0.015;
  moverGroup.add(rivet);

  enableShadows(moverGroup, true, true);
  root.add(moverGroup);

  return { root, handle: { def, moverGroup } };
}

export interface RotatingPaddleVisual {
  def: RotatingPaddleDef;
  rotorGroup: THREE.Group;
}

/**
 * Composite architectural Windmill Pavilion OR Brass Turnstile with synchronized rotating blades.
 */
export function createRotatingPaddleVisual(
  def: RotatingPaddleDef,
  mats: CraftMaterialLibrary,
): { root: THREE.Group; handle: RotatingPaddleVisual } {
  const root = new THREE.Group();
  root.position.set(def.x, def.y, def.z);

  const rotorGroup = new THREE.Group();

  if (def.style === 'windmill') {
    // Windmill architectural bridge tower straddling the fairway behind the rotor (z = -0.62 local)
    const towerGroup = new THREE.Group();
    towerGroup.position.set(0, 0, -0.62);

    // Arch lintel spanning the piers (clearance y = 0.85)
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.32, 1.05), mats.birch);
    lintel.position.y = 1.02;
    towerGroup.add(lintel);

    // Tapered octagonal birch windmill tower above lintel
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.96, 1.45, 8), mats.birch);
    tower.position.y = 1.88;
    towerGroup.add(tower);

    // Walnut cornice ring
    const cornice = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.14, 8), mats.walnut);
    cornice.position.y = 2.64;
    towerGroup.add(cornice);

    // Conical brushed brass architectural roof cap
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.72, 8), mats.brass);
    roof.position.y = 3.06;
    towerGroup.add(roof);

    const spire = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mats.brass);
    spire.position.y = 3.45;
    towerGroup.add(spire);

    // Vertical brass drive shaft descending to the sweeping rotor
    const driveShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 1.15, 12),
      mats.brassDark,
    );
    driveShaft.position.set(0, 0.58, 0.62);
    towerGroup.add(driveShaft);

    enableShadows(towerGroup, true, true);
    root.add(towerGroup);
  }

  // Floor brass medallion beneath rotor pivot
  const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.03, 20), mats.brassDark);
  medallion.position.y = 0.015;
  medallion.receiveShadow = true;
  root.add(medallion);

  // Rotor central hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.21, def.bladeHeight + 0.14, 16),
    mats.brass,
  );
  hub.position.y = (def.bladeHeight + 0.14) / 2;
  rotorGroup.add(hub);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mats.walnut);
  cap.position.y = def.bladeHeight + 0.15;
  rotorGroup.add(cap);

  // Blades radiating out from center (matches physics capsule collider exactly!)
  for (let i = 0; i < def.bladeCount; i++) {
    const angle = (i / def.bladeCount) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = angle;

    // Main birch paddle blade
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(def.bladeLength, def.bladeHeight, def.bladeThickness),
      mats.birch,
    );
    blade.position.set(def.bladeLength / 2, def.bladeHeight / 2 + 0.02, 0);
    arm.add(blade);

    // Brass strike trim along leading & outer edges
    const tip = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, def.bladeHeight + 0.03, def.bladeThickness + 0.03),
      mats.brass,
    );
    tip.position.set(def.bladeLength - 0.06, def.bladeHeight / 2 + 0.02, 0);
    arm.add(tip);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(def.bladeLength * 0.85, 0.055, def.bladeThickness + 0.024),
      mats.brassDark,
    );
    rail.position.set(def.bladeLength * 0.45, def.bladeHeight * 0.48 + 0.02, 0);
    arm.add(rail);

    rotorGroup.add(arm);
  }

  enableShadows(rotorGroup, true, true);
  root.add(rotorGroup);

  return { root, handle: { def, rotorGroup } };
}
