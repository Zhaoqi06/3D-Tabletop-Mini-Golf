import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GolfAudioEngine } from './audio';
import { COURSE_HOLES } from './courses';
import { createCraftMaterialLibrary, type CraftMaterialLibrary } from './materials';
import { ParticleBurstSystem } from './particles';
import {
  BALL_RADIUS,
  MAX_PUTT_SPEED,
  evalMovingBumper,
  evalPaddleAngle,
  predictAimPath,
  sampleSurface,
  stepGolfPhysics,
  type PhysicsBallState,
} from './physics';
import {
  buildDioramaProp,
  createCupAndFlagstick,
  createMovingBumperVisual,
  createRotatingPaddleVisual,
  createTeeMarker,
  type FlagstickHandle,
  type MovingBumperVisual,
  type RotatingPaddleVisual,
} from './props';
import type {
  CameraPreset,
  EngineCallbacks,
  HoleDefinition,
  RampSurfaceDef,
  WallSegmentDef,
} from './types';

// Reusable module-scope math objects (zero GC in render loop)
const _v3a = new THREE.Vector3();
const _v3b = new THREE.Vector3();
const _v3c = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _rollAxis = new THREE.Vector3();
const _rollQuat = new THREE.Quaternion();
const _aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _hitPoint = new THREE.Vector3();
const _projBall = new THREE.Vector3();
const _colorAim = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Builds a solid watertight wedge ramp mesh connecting yStart and yEnd seamlessly.
 */
function buildRampMesh(
  ramp: RampSurfaceDef,
  topMat: THREE.Material,
  sideMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();
  const baseY = -0.02;
  const hw = ramp.width / 2;
  const hd = ramp.depth / 2;

  const shape = new THREE.Shape();
  if (ramp.axis === 'z') {
    // Profile in 2D: X -> world Z (-hd..+hd), Y -> world Y
    shape.moveTo(-hd, baseY);
    shape.lineTo(hd, baseY);
    shape.lineTo(hd, ramp.yEnd);
    shape.lineTo(-hd, ramp.yStart);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: ramp.width,
      bevelEnabled: false,
    });
    // ExtrudeGeometry extrudes along +Z. Rotate so shape X -> +Z, shape Y -> +Y, extrude Z -> -X
    geo.translate(0, 0, -hw);
    geo.rotateY(-Math.PI / 2);
    geo.computeVertexNormals();

    const baseMesh = new THREE.Mesh(geo, sideMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    group.add(baseMesh);

    // Top felt/wood deck quad sitting flush along the exact slope
    const slopeLen = Math.hypot(ramp.depth, ramp.yEnd - ramp.yStart);
    const topGeo = new THREE.PlaneGeometry(ramp.width, slopeLen);
    topGeo.rotateX(-Math.PI / 2);
    const slopeAngle = Math.atan2(ramp.yStart - ramp.yEnd, ramp.depth);
    topGeo.rotateX(slopeAngle);
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.position.set(0, (ramp.yStart + ramp.yEnd) / 2 + 0.004, 0);
    topMesh.receiveShadow = true;
    group.add(topMesh);
  } else {
    shape.moveTo(-hw, baseY);
    shape.lineTo(hw, baseY);
    shape.lineTo(hw, ramp.yEnd);
    shape.lineTo(-hw, ramp.yStart);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: ramp.depth,
      bevelEnabled: false,
    });
    geo.translate(0, 0, -hd);
    geo.computeVertexNormals();

    const baseMesh = new THREE.Mesh(geo, sideMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    group.add(baseMesh);

    const slopeLen = Math.hypot(ramp.width, ramp.yEnd - ramp.yStart);
    const topGeo = new THREE.PlaneGeometry(slopeLen, ramp.depth);
    topGeo.rotateX(-Math.PI / 2);
    const slopeAngle = Math.atan2(ramp.yEnd - ramp.yStart, ramp.width);
    topGeo.rotateZ(slopeAngle);
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.position.set(0, (ramp.yStart + ramp.yEnd) / 2 + 0.004, 0);
    topMesh.receiveShadow = true;
    group.add(topMesh);
  }

  group.position.set(ramp.x, 0, ramp.z);
  return group;
}

/**
 * Builds a chamfered architectural rail wall segment with brass trim for brass bumpers.
 */
function buildWallMesh(
  seg: WallSegmentDef,
  mats: CraftMaterialLibrary,
): THREE.Group {
  const g = new THREE.Group();
  const dx = seg.x2 - seg.x1;
  const dz = seg.z2 - seg.z1;
  const len = Math.hypot(dx, dz);
  const thickness = seg.thickness ?? 0.16;
  const height = seg.height ?? 0.36;
  const angle = Math.atan2(-dz, dx);

  const mat =
    seg.material === 'brass'
      ? mats.brass
      : seg.material === 'walnut'
        ? mats.walnut
        : mats.birch;

  // Main rail beam (slightly longer by thickness for clean mitered corners)
  const main = new THREE.Mesh(
    new THREE.BoxGeometry(len + thickness * 0.85, height, thickness),
    mat,
  );
  main.position.y = height / 2;
  main.castShadow = true;
  main.receiveShadow = true;
  g.add(main);

  // Architectural walnut top cap bead on birch rails, or dark brass top inlay on brass cushions
  const capMat = seg.material === 'brass' ? mats.walnut : mats.walnut;
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(len + thickness * 0.9, 0.036, thickness + 0.025),
    capMat,
  );
  cap.position.y = height + 0.018;
  cap.castShadow = true;
  cap.receiveShadow = true;
  g.add(cap);

  g.position.set((seg.x1 + seg.x2) / 2, seg.y, (seg.z1 + seg.z2) / 2);
  g.rotation.y = angle;
  return g;
}

export class GolfEngine {
  private readonly container: HTMLElement;
  private readonly callbacks: EngineCallbacks;
  private readonly audio: GolfAudioEngine;
  private readonly isSoftwareGl: boolean;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly mats: CraftMaterialLibrary;
  private readonly particles: ParticleBurstSystem;

  // Diorama & Actor containers
  private readonly dioramaRoot = new THREE.Group();
  private currentHoleGroup: THREE.Group | null = null;
  private movingBumperHandles: MovingBumperVisual[] = [];
  private rotatingPaddleHandles: RotatingPaddleVisual[] = [];
  private flagstick: FlagstickHandle | null = null;

  // Ball visual + contact shadow
  private readonly ballMesh: THREE.Mesh;
  private readonly ballShadow: THREE.Mesh;

  // Slingshot aim visuals
  private readonly aimGroup = new THREE.Group();
  private readonly aimRing: THREE.Mesh;
  private readonly aimTether: THREE.Mesh;
  private readonly aimDots: THREE.Mesh[] = [];
  private readonly hoverRing: THREE.Mesh;

  // Current hole & simulation state
  private hole: HoleDefinition = COURSE_HOLES[0];
  private strokes = 0;
  private ball: PhysicsBallState;
  private elapsedTime = 0;
  private lastTimestamp = 0;
  private frameId = 0;
  private disposed = false;

  // Modes & Feel
  private titleMode = true;
  private paused = false;
  private holeSunkLocked = false;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private ballSquash = 0;
  private plinthRevealY = 0;

  // Camera transition state
  private camTransitionActive = false;
  private readonly camGoalPos = new THREE.Vector3();
  private readonly camGoalTarget = new THREE.Vector3();
  private followBallActive = false;

  // Keyboard held inputs (Q/E camera yaw)
  private readonly heldKeys = new Set<string>();

  // Pointer aiming state
  private isAiming = false;
  private aimDirX = 0;
  private aimDirZ = -1;
  private aimPower = 0;
  private aimCancelled = false;
  private isHoveringBall = false;
  private lastAimEmitAt = 0;

  // Event handler refs for clean disposal
  private readonly boundResize: () => void;
  private readonly boundPointerDown: (e: PointerEvent) => void;
  private readonly boundPointerMove: (e: PointerEvent) => void;
  private readonly boundPointerUp: (e: PointerEvent) => void;
  private readonly boundContextMenu: (e: MouseEvent) => void;
  private readonly boundKeyDown: (e: KeyboardEvent) => void;
  private readonly boundKeyUp: (e: KeyboardEvent) => void;
  private readonly boundBlur: () => void;
  private readonly boundContextLost: (e: Event) => void;
  private readonly boundContextRestored: () => void;

  constructor(
    container: HTMLElement,
    audio: GolfAudioEngine,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.audio = audio;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    // 1. Renderer setup with Software-GL guard & ACES filmic color pipeline
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // 2. Scene, Studio Atmosphere & RoomEnvironment IBL
    this.scene = new THREE.Scene();
    const bgHex = 0xe9e4da;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.Fog(bgHex, 24, 52);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // 3. Camera & Free OrbitControls
    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 120);
    this.camera.position.set(8.5, 8.2, 9.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = false;
    this.controls.maxPolarAngle = Math.PI * 0.44;
    this.controls.minPolarAngle = 0.14;
    this.controls.minDistance = 4.4;
    this.controls.maxDistance = 24;
    this.controls.rotateSpeed = 0.72;
    this.controls.zoomSpeed = 0.9;

    // Cancel any scripted camera transition the instant user grabs the camera
    this.controls.addEventListener('start', () => {
      this.camTransitionActive = false;
      this.followBallActive = false;
    });

    // 4. Warm/Cool 3-Point Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xd9e6f6, 0x8e7459, 0.95);
    hemi.position.set(0, 24, 0);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.05);
    keyLight.position.set(10, 18, 9);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 42;
    const d = 10.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcfe0ff, 0.65);
    rimLight.position.set(-11, 9, -10);
    this.scene.add(rimLight);

    // 5. Material Library & Expansive Architectural Drafting Tabletop
    this.mats = createCraftMaterialLibrary(this.renderer);

    const tableGeo = new THREE.PlaneGeometry(90, 90);
    tableGeo.rotateX(-Math.PI / 2);
    const tableMesh = new THREE.Mesh(tableGeo, this.mats.tabletop);
    tableMesh.position.y = -0.58;
    tableMesh.receiveShadow = true;
    this.scene.add(tableMesh);

    this.scene.add(this.dioramaRoot);

    // 6. Golf Ball + Contact Shadow
    this.ballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(BALL_RADIUS, 28, 22),
      this.mats.golfBall,
    );
    this.ballMesh.castShadow = true;
    this.ballMesh.receiveShadow = true;
    this.scene.add(this.ballMesh);

    const shadowPlane = new THREE.PlaneGeometry(BALL_RADIUS * 3.1, BALL_RADIUS * 3.1);
    shadowPlane.rotateX(-Math.PI / 2);
    this.ballShadow = new THREE.Mesh(shadowPlane, this.mats.contactShadow);
    this.ballShadow.renderOrder = 2;
    this.scene.add(this.ballShadow);

    // 7. Slingshot Aim Guide Visuals
    this.hoverRing = new THREE.Mesh(
      new THREE.RingGeometry(BALL_RADIUS * 1.45, BALL_RADIUS * 1.85, 32),
      new THREE.MeshBasicMaterial({
        color: 0xd4a848,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.hoverRing.rotation.x = -Math.PI / 2;
    this.hoverRing.visible = false;
    this.scene.add(this.hoverRing);

    this.aimRing = new THREE.Mesh(
      new THREE.RingGeometry(BALL_RADIUS * 1.5, BALL_RADIUS * 2.05, 36),
      new THREE.MeshBasicMaterial({
        color: 0xdca83b,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.aimRing.rotation.x = -Math.PI / 2;
    this.aimGroup.add(this.aimRing);

    const tetherGeo = new THREE.BoxGeometry(0.055, 0.014, 1);
    tetherGeo.translate(0, 0, 0.5);
    this.aimTether = new THREE.Mesh(
      tetherGeo,
      new THREE.MeshBasicMaterial({
        color: 0xdca83b,
        transparent: true,
        opacity: 0.85,
      }),
    );
    this.aimGroup.add(this.aimTether);

    const dotGeo = new THREE.SphereGeometry(0.055, 12, 10);
    for (let i = 0; i < 16; i++) {
      const dotMat = new THREE.MeshBasicMaterial({
        color: 0xf7f4ee,
        transparent: true,
        opacity: 0.92 - i * 0.042,
      });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.visible = false;
      this.aimDots.push(dot);
      this.aimGroup.add(dot);
    }
    this.aimGroup.visible = false;
    this.scene.add(this.aimGroup);

    // 8. Pooled 3D Particle System
    this.particles = new ParticleBurstSystem();
    this.scene.add(this.particles.mesh);
    this.scene.add(this.particles.ringMesh);

    // 9. Initialize Ball State & Load Hole 1
    this.ball = this.makeFreshBall(COURSE_HOLES[0]);
    this.loadHole(0, true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // 10. Event listeners
    this.boundResize = () => this.onResize();
    this.boundPointerDown = (e) => this.onPointerDown(e);
    this.boundPointerMove = (e) => this.onPointerMove(e);
    this.boundPointerUp = (e) => this.onPointerUp(e);
    this.boundContextMenu = (e) => {
      if (this.isAiming) {
        e.preventDefault();
        this.cancelAim();
      }
    };
    this.boundKeyDown = (e) => {
      if (e.code === 'KeyQ' || e.code === 'KeyE') {
        this.heldKeys.add(e.code);
      }
      if (e.code === 'Escape' && this.isAiming) {
        this.cancelAim();
      }
    };
    this.boundKeyUp = (e) => {
      this.heldKeys.delete(e.code);
    };
    this.boundBlur = () => {
      this.heldKeys.clear();
      if (this.isAiming) this.cancelAim();
    };
    this.boundContextLost = (e) => {
      e.preventDefault();
      this.callbacks.onWebGLContextLost(true);
    };
    this.boundContextRestored = () => {
      this.callbacks.onWebGLContextLost(false);
    };

    const dom = this.renderer.domElement;
    window.addEventListener('resize', this.boundResize);
    dom.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointermove', this.boundPointerMove);
    window.addEventListener('pointerup', this.boundPointerUp);
    dom.addEventListener('contextmenu', this.boundContextMenu);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);
    dom.addEventListener('webglcontextlost', this.boundContextLost);
    dom.addEventListener('webglcontextrestored', this.boundContextRestored);

    this.lastTimestamp = performance.now();
    this.tick();
  }

  private makeFreshBall(hole: HoleDefinition): PhysicsBallState {
    const startY = hole.tee.y + BALL_RADIUS;
    return {
      x: hole.tee.x,
      y: startY,
      z: hole.tee.z,
      vx: 0,
      vy: 0,
      vz: 0,
      grounded: true,
      isMoving: false,
      inCup: false,
      cupAnimT: 0,
      lastSafeX: hole.tee.x,
      lastSafeY: startY,
      lastSafeZ: hole.tee.z,
    };
  }

  public setTitleMode(active: boolean): void {
    this.titleMode = active;
    if (!active) {
      this.setCameraPreset('overview');
    } else {
      this.cancelAim();
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused && this.isAiming) {
      this.cancelAim();
    }
  }

  public getIsAiming(): boolean {
    return this.isAiming;
  }

  public cancelAim(): void {
    if (!this.isAiming) return;
    this.isAiming = false;
    this.aimPower = 0;
    this.aimCancelled = false;
    this.aimGroup.visible = false;
    this.controls.enabled = true;
    this.callbacks.onAimChange({ isAiming: false, power: 0, cancelled: false });
  }

  public loadHole(holeIndex: number, instant = false): void {
    const hole = COURSE_HOLES[Math.max(0, Math.min(COURSE_HOLES.length - 1, holeIndex))];
    this.hole = hole;
    this.strokes = 0;
    this.holeSunkLocked = false;
    this.cancelAim();

    // Dispose previous hole diorama geometry cleanly (preserve shared materials)
    if (this.currentHoleGroup) {
      this.dioramaRoot.remove(this.currentHoleGroup);
      this.currentHoleGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
    }

    this.movingBumperHandles = [];
    this.rotatingPaddleHandles = [];
    this.flagstick = null;

    const group = new THREE.Group();

    // 1. Sculpted 3-tier Architectural Tabletop Plinth
    const { width: pw, depth: pd, centerX: px, centerZ: pz } = hole.plinth;

    // Grounding soft contact shadow directly on the drafting tabletop
    const plinthShadowGeo = new THREE.PlaneGeometry(pw + 2.4, pd + 2.4);
    plinthShadowGeo.rotateX(-Math.PI / 2);
    const plinthShadow = new THREE.Mesh(plinthShadowGeo, this.mats.contactShadow);
    plinthShadow.position.set(px, -0.565, pz);
    group.add(plinthShadow);

    // Lower walnut base tier
    const tier1 = new THREE.Mesh(
      new THREE.BoxGeometry(pw + 0.56, 0.24, pd + 0.56),
      this.mats.plinthWood,
    );
    tier1.position.set(px, -0.45, pz);
    tier1.castShadow = true;
    tier1.receiveShadow = true;
    group.add(tier1);

    // Recessed brushed-brass architectural trim band
    const brassBand = new THREE.Mesh(
      new THREE.BoxGeometry(pw + 0.34, 0.06, pd + 0.34),
      this.mats.brassDark,
    );
    brassBand.position.set(px, -0.3, pz);
    group.add(brassBand);

    // Main honey-birch diorama presentation deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(pw, 0.26, pd),
      this.mats.birch,
    );
    deck.position.set(px, -0.14, pz);
    deck.castShadow = true;
    deck.receiveShadow = true;
    group.add(deck);

    // Subtle inlaid corner brass pins on plinth
    const cornerOffsets = [
      [-pw / 2 + 0.24, -pd / 2 + 0.24],
      [pw / 2 - 0.24, -pd / 2 + 0.24],
      [-pw / 2 + 0.24, pd / 2 - 0.24],
      [pw / 2 - 0.24, pd / 2 - 0.24],
    ];
    for (const [cx, cz] of cornerOffsets) {
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12),
        this.mats.brass,
      );
      pin.position.set(px + cx, -0.004, pz + cz);
      group.add(pin);
    }

    // 2. Fairway Surfaces (Flat Decks, Cork Sand Bunkers, Inclined Ramps)
    for (const surf of hole.surfaces) {
      if (surf.kind === 'flat') {
        const isSand = surf.surfaceType === 'sand';
        const mat =
          surf.surfaceType === 'sand'
            ? this.mats.cork
            : surf.surfaceType === 'wood'
              ? this.mats.birch
              : this.mats.felt;

        const slabH = surf.thickness ?? (isSand ? 0.025 : 0.04);
        const slab = new THREE.Mesh(
          new THREE.BoxGeometry(surf.width, slabH, surf.depth),
          isSand ? this.mats.cork : surf.y > 0.05 ? this.mats.walnut : mat,
        );
        slab.position.set(surf.x, surf.y - slabH / 2 + (isSand ? 0.008 : 0), surf.z);
        slab.castShadow = surf.y > 0.05;
        slab.receiveShadow = true;
        group.add(slab);

        // If elevated deck, place crisp top felt/birch sheet flush at y
        if (!isSand && surf.y > 0.05) {
          const topPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(surf.width, surf.depth),
            mat,
          );
          topPlane.rotation.x = -Math.PI / 2;
          topPlane.position.set(surf.x, surf.y + 0.003, surf.z);
          topPlane.receiveShadow = true;
          group.add(topPlane);
        }

        // Cork bunker gets subtle birch coping rim strips
        if (isSand) {
          const rimGeo = new THREE.BoxGeometry(surf.width + 0.08, 0.022, surf.depth + 0.08);
          const rim = new THREE.Mesh(rimGeo, this.mats.walnut);
          rim.position.set(surf.x, surf.y - 0.004, surf.z);
          rim.receiveShadow = true;
          group.add(rim);
        }
      } else {
        const topMat = surf.surfaceType === 'wood' ? this.mats.birch : this.mats.felt;
        const rampGroup = buildRampMesh(surf, topMat, this.mats.walnut);
        group.add(rampGroup);
      }
    }

    // 3. Perimeter & Internal Walls
    for (const seg of hole.walls) {
      group.add(buildWallMesh(seg, this.mats));
    }

    // 4. Static Architectural Obstacles & Bumpers
    for (const obs of hole.obstacles) {
      const obsGroup = new THREE.Group();
      const bodyMat =
        obs.material === 'brass'
          ? this.mats.brass
          : obs.material === 'walnut'
            ? this.mats.walnut
            : this.mats.birch;

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(obs.width, obs.height, obs.depth),
        bodyMat,
      );
      mesh.position.y = obs.height / 2;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      obsGroup.add(mesh);

      // Contrasting architectural bevel top plate
      const capMat = obs.material === 'brass' ? this.mats.walnut : this.mats.brass;
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(obs.width * 0.88, 0.04, obs.depth * 0.88),
        capMat,
      );
      cap.position.y = obs.height + 0.02;
      cap.castShadow = true;
      obsGroup.add(cap);

      obsGroup.position.set(obs.x, obs.y, obs.z);
      obsGroup.rotation.y = obs.rotationY ?? 0;
      group.add(obsGroup);
    }

    // 5. Animated Moving Brass Bumpers
    for (const mb of hole.movingBumpers) {
      const { root, handle } = createMovingBumperVisual(mb, this.mats);
      group.add(root);
      this.movingBumperHandles.push(handle);
    }

    // 6. Animated Rotating Windmill & Brass Turnstiles
    for (const rp of hole.rotatingPaddles) {
      const { root, handle } = createRotatingPaddleVisual(rp, this.mats);
      group.add(root);
      this.rotatingPaddleHandles.push(handle);
    }

    // 7. Tee Marker & Cup/Flagstick Assembly
    const teeMarker = createTeeMarker(this.mats);
    teeMarker.position.set(hole.tee.x, hole.tee.y, hole.tee.z + 0.34);
    group.add(teeMarker);

    this.flagstick = createCupAndFlagstick(this.mats);
    this.flagstick.group.position.set(hole.cup.x, hole.cup.y, hole.cup.z);
    group.add(this.flagstick.group);

    // 8. Decorative Composite Scale-Model Props
    for (const prop of hole.props) {
      group.add(buildDioramaProp(prop, this.mats));
    }

    this.currentHoleGroup = group;
    this.dioramaRoot.add(group);

    // Smooth plinth entrance lift when switching holes
    this.plinthRevealY = instant ? 0 : -0.65;
    this.dioramaRoot.position.y = this.plinthRevealY;

    // Reset ball cleanly on tee
    this.ball = this.makeFreshBall(hole);
    this.ballMesh.quaternion.identity();
    this.syncBallVisuals();

    this.callbacks.onStroke(0);
    this.callbacks.onBallStateChange(false);

    if (instant) {
      this.camera.position.set(
        hole.camera.overviewOffset.x,
        hole.camera.overviewOffset.y,
        hole.camera.overviewOffset.z,
      );
      this.controls.target.set(
        hole.camera.lookTarget.x,
        hole.camera.lookTarget.y,
        hole.camera.lookTarget.z,
      );
      this.controls.update();
    } else if (!this.titleMode) {
      this.setCameraPreset('overview');
    }
  }

  public resetCurrentHole(): void {
    this.cancelAim();
    this.strokes = 0;
    this.holeSunkLocked = false;
    this.ball = this.makeFreshBall(this.hole);
    this.ballMesh.quaternion.identity();
    this.syncBallVisuals();
    this.callbacks.onStroke(0);
    this.callbacks.onBallStateChange(false);
    this.setCameraPreset('ball');
  }

  public setCameraPreset(preset: CameraPreset): void {
    this.followBallActive = false;
    const h = this.hole;

    if (preset === 'ball') {
      // Frame cleanly behind the ball looking toward the cup
      const dx = h.cup.x - this.ball.x;
      const dz = h.cup.z - this.ball.z;
      const dist = Math.hypot(dx, dz) || 1;
      const dirX = dx / dist;
      const dirZ = dz / dist;

      this.camGoalTarget.set(
        this.ball.x + dirX * Math.min(2.4, dist * 0.35),
        this.ball.y + 0.15,
        this.ball.z + dirZ * Math.min(2.4, dist * 0.35),
      );
      this.camGoalPos.set(
        this.ball.x - dirX * 5.2,
        this.ball.y + 4.3,
        this.ball.z - dirZ * 5.2,
      );
    } else if (preset === 'top') {
      this.camGoalTarget.set(h.plinth.centerX, 0.2, h.plinth.centerZ);
      this.camGoalPos.set(
        h.plinth.centerX,
        Math.max(13.5, Math.max(h.plinth.width, h.plinth.depth) * 1.15),
        h.plinth.centerZ + 1.8,
      );
    } else {
      // Overview architectural 3/4 showcase
      this.camGoalTarget.set(
        h.camera.lookTarget.x,
        h.camera.lookTarget.y,
        h.camera.lookTarget.z,
      );
      this.camGoalPos.set(
        h.camera.overviewOffset.x,
        h.camera.overviewOffset.y,
        h.camera.overviewOffset.z,
      );
    }

    this.camTransitionActive = true;
  }

  private getPointerNdc(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private isPointerNearBall(e: PointerEvent, pixelThreshold: number): boolean {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _projBall.set(this.ball.x, this.ball.y, this.ball.z).project(this.camera);
    if (_projBall.z > 1) return false;
    const screenX = rect.left + ((_projBall.x + 1) * 0.5) * rect.width;
    const screenY = rect.top + ((-_projBall.y + 1) * 0.5) * rect.height;
    const distPx = Math.hypot(e.clientX - screenX, e.clientY - screenY);
    return distPx <= pixelThreshold;
  }

  private onPointerDown(e: PointerEvent): void {
    this.audio.unlock();
    if (this.titleMode || this.paused || this.holeSunkLocked || this.ball.isMoving) {
      return;
    }

    // Right-click cancels aim or orbits
    if (e.button === 2) {
      if (this.isAiming) this.cancelAim();
      return;
    }
    if (e.button !== 0) return;

    // Generous screen-space grab radius around ball for effortless pull-back slingshot aiming
    if (this.isPointerNearBall(e, 92)) {
      this.isAiming = true;
      this.aimPower = 0;
      this.aimCancelled = true;
      this.controls.enabled = false;
      this.camTransitionActive = false;
      this.updateAimFromPointer(e);
      this.aimGroup.visible = true;
      this.hoverRing.visible = false;
      this.renderer.domElement.style.cursor = 'grabbing';
    }
  }

  private onPointerMove(e: PointerEvent): void {
    if (this.titleMode || this.paused) return;

    if (this.isAiming) {
      this.updateAimFromPointer(e);
      return;
    }

    // Subtle hover affordance ring around resting ball
    if (!this.ball.isMoving && !this.holeSunkLocked) {
      const near = this.isPointerNearBall(e, 78);
      this.isHoveringBall = near;
      this.renderer.domElement.style.cursor = near ? 'grab' : 'default';
    } else {
      this.isHoveringBall = false;
      this.renderer.domElement.style.cursor = 'default';
    }
  }

  private updateAimFromPointer(e: PointerEvent): void {
    this.getPointerNdc(e);
    _raycaster.setFromCamera(_ndc, this.camera);
    _aimPlane.set(_up, -this.ball.y);
    if (!_raycaster.ray.intersectPlane(_aimPlane, _hitPoint)) return;

    // Pull-back slingshot vector: aim OPPOSITE to drag handle
    const pullX = this.ball.x - _hitPoint.x;
    const pullZ = this.ball.z - _hitPoint.z;
    const pullLen = Math.hypot(pullX, pullZ);

    const minDrag = 0.24;
    const maxDrag = 3.1;

    if (pullLen < minDrag) {
      this.aimPower = 0;
      this.aimCancelled = true;
    } else {
      this.aimDirX = pullX / pullLen;
      this.aimDirZ = pullZ / pullLen;
      this.aimPower = Math.min(1, (pullLen - minDrag) / (maxDrag - minDrag));
      this.aimCancelled = false;
    }

    this.updateAimVisuals();

    const now = performance.now();
    if (now - this.lastAimEmitAt > 24) {
      this.lastAimEmitAt = now;
      this.callbacks.onAimChange({
        isAiming: true,
        power: this.aimPower,
        cancelled: this.aimCancelled,
      });
    }
  }

  private updateAimVisuals(): void {
    this.aimRing.position.set(this.ball.x, this.ball.y - BALL_RADIUS + 0.025, this.ball.z);
    const ringScale = 0.95 + this.aimPower * 0.45;
    this.aimRing.scale.setScalar(ringScale);

    // Color progression: sage-gold -> bright brass -> vermilion at high power
    if (this.aimCancelled) {
      _colorAim.setHex(0xbeb5a7);
    } else if (this.aimPower < 0.6) {
      _colorAim.setHex(0x4ea376).lerp(_v3ColorBrass, this.aimPower / 0.6);
    } else {
      _colorAim.setHex(0xdca83b).lerp(_v3ColorVermilion, (this.aimPower - 0.6) / 0.4);
    }

    (this.aimRing.material as THREE.MeshBasicMaterial).color.copy(_colorAim);
    (this.aimTether.material as THREE.MeshBasicMaterial).color.copy(_colorAim);

    if (this.aimCancelled || this.aimPower < 0.02) {
      this.aimTether.visible = false;
      for (let i = 0; i < this.aimDots.length; i++) {
        this.aimDots[i].visible = false;
      }
      return;
    }

    // Pull-back tether extending behind ball
    const tetherLen = 0.35 + this.aimPower * 1.9;
    this.aimTether.visible = true;
    this.aimTether.position.set(this.ball.x, this.ball.y - BALL_RADIUS + 0.03, this.ball.z);
    this.aimTether.rotation.y = Math.atan2(-this.aimDirX, -this.aimDirZ);
    this.aimTether.scale.set(1, 1, tetherLen);

    // Dotted trajectory + first bounce preview
    const pts = predictAimPath(
      this.ball,
      this.hole,
      this.aimDirX,
      this.aimDirZ,
      this.aimPower,
      this.elapsedTime,
    );

    for (let i = 0; i < this.aimDots.length; i++) {
      const dot = this.aimDots[i];
      if (i < pts.length) {
        dot.visible = true;
        dot.position.set(pts[i].x, pts[i].y, pts[i].z);
        const s = 1.05 - (i / this.aimDots.length) * 0.48;
        dot.scale.setScalar(s);
        (dot.material as THREE.MeshBasicMaterial).color.copy(_colorAim);
      } else {
        dot.visible = false;
      }
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.isAiming) return;
    if (e.button !== 0) return;

    const shouldFire = !this.aimCancelled && this.aimPower >= 0.03;
    const power = this.aimPower;
    const dx = this.aimDirX;
    const dz = this.aimDirZ;

    this.cancelAim();
    this.renderer.domElement.style.cursor = 'default';

    if (shouldFire) {
      this.firePutt(dx, dz, power);
    }
  }

  private firePutt(dirX: number, dirZ: number, power01: number): void {
    this.ball.lastSafeX = this.ball.x;
    this.ball.lastSafeY = this.ball.y;
    this.ball.lastSafeZ = this.ball.z;

    const speed = power01 * MAX_PUTT_SPEED;
    this.ball.vx = dirX * speed;
    this.ball.vz = dirZ * speed;
    this.ball.isMoving = true;

    this.strokes += 1;
    this.ballSquash = 0.24 * power01;
    this.shakeIntensity = Math.max(this.shakeIntensity, power01 * 0.08);
    this.followBallActive = true;

    this.audio.playPutt(power01);
    if (power01 > 0.48) {
      this.particles.spawnImpactSparks(
        this.ball.x - dirX * BALL_RADIUS,
        this.ball.y,
        this.ball.z - dirZ * BALL_RADIUS,
        -dirX,
        -dirZ,
        false,
      );
    }

    this.callbacks.onStroke(this.strokes);
    this.callbacks.onBallStateChange(true);
  }

  private syncBallVisuals(): void {
    this.ballMesh.position.set(this.ball.x, this.ball.y, this.ball.z);

    // Subtle squash-and-stretch recovery
    const sx = 1 + this.ballSquash * 0.35;
    const sy = 1 - this.ballSquash * 0.32;
    this.ballMesh.scale.set(sx, sy, sx);

    // Contact shadow tracks exact surface below ball
    const surf = sampleSurface(this.hole, this.ball.x, this.ball.z, this.ball.y);
    if (surf.onCourse && !this.ball.inCup) {
      this.ballShadow.visible = true;
      const heightAbove = Math.max(0, this.ball.y - BALL_RADIUS - surf.y);
      this.ballShadow.position.set(this.ball.x, surf.y + 0.008, this.ball.z);
      const scale = Math.max(0.45, 1 - heightAbove * 0.35);
      this.ballShadow.scale.setScalar(scale);
    } else {
      this.ballShadow.visible = false;
    }

    // Hover affordance ring around resting ball
    if (
      !this.titleMode &&
      !this.paused &&
      !this.isAiming &&
      !this.ball.isMoving &&
      !this.holeSunkLocked
    ) {
      this.hoverRing.visible = true;
      this.hoverRing.position.set(
        this.ball.x,
        this.ball.y - BALL_RADIUS + 0.022,
        this.ball.z,
      );
      const pulse = this.isHoveringBall ? 1.18 : 1.0;
      this.hoverRing.scale.setScalar(pulse);
      (this.hoverRing.material as THREE.MeshBasicMaterial).opacity = this.isHoveringBall
        ? 0.92
        : 0.42;
    } else {
      this.hoverRing.visible = false;
    }
  }

  private onResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick(): void {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (!this.paused) {
      this.updateSimulation(dt);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private updateSimulation(dt: number): void {
    // Brief impact hitstop freeze on heavy brass hits (juice!)
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.particles.update(dt * 0.4);
      this.updateCamera(dt);
      return;
    }

    this.elapsedTime += dt;

    // Smooth plinth entrance damping
    if (Math.abs(this.plinthRevealY) > 0.001) {
      this.plinthRevealY = THREE.MathUtils.damp(this.plinthRevealY, 0, 8.5, dt);
      this.dioramaRoot.position.y = this.plinthRevealY;
    }

    // Squash recovery
    this.ballSquash = THREE.MathUtils.damp(this.ballSquash, 0, 14, dt);

    // 1. Update Animated Hazards
    for (let i = 0; i < this.movingBumperHandles.length; i++) {
      const h = this.movingBumperHandles[i];
      const tr = evalMovingBumper(h.def, this.elapsedTime);
      h.moverGroup.position.set(tr.x - h.def.x, 0, tr.z - h.def.z);
    }

    for (let i = 0; i < this.rotatingPaddleHandles.length; i++) {
      const h = this.rotatingPaddleHandles[i];
      h.rotorGroup.rotation.y = evalPaddleAngle(h.def, this.elapsedTime);
    }

    // 2. Step Golf Physics
    const prevX = this.ball.x;
    const prevZ = this.ball.z;
    const events = stepGolfPhysics(this.ball, this.hole, dt, this.elapsedTime);

    // Physical rolling quaternion rotation matching felt travel
    const moveDx = this.ball.x - prevX;
    const moveDz = this.ball.z - prevZ;
    const moveDist = Math.hypot(moveDx, moveDz);
    if (moveDist > 1e-5) {
      _rollAxis.set(moveDz / moveDist, 0, -moveDx / moveDist).normalize();
      _rollQuat.setFromAxisAngle(_rollAxis, moveDist / BALL_RADIUS);
      this.ballMesh.quaternion.premultiply(_rollQuat);
    }

    // Handle Physics Events
    if (events.wallHitSpeed > 0.35) {
      this.audio.playWallHit(events.wallHitSpeed, events.wallHitBrass);
      this.ballSquash = Math.min(0.28, events.wallHitSpeed * 0.032);
      if (events.wallHitBrass && events.wallHitSpeed > 2.2) {
        this.particles.spawnImpactSparks(
          events.hitPosX,
          events.hitPosY,
          events.hitPosZ,
          events.hitNormalX,
          events.hitNormalZ,
          true,
        );
        this.shakeIntensity = Math.max(this.shakeIntensity, Math.min(0.16, events.wallHitSpeed * 0.02));
        if (events.wallHitSpeed > 4.6) {
          this.hitstopTimer = 0.038;
        }
      }
    }

    if (events.inSandSpeed > 0.4) {
      this.audio.playSandWhisper(events.inSandSpeed);
    }

    if (events.outOfBounds) {
      this.strokes += 1;
      this.audio.playOutOfBounds();
      this.callbacks.onOutOfBounds(this.strokes);
      this.callbacks.onBallStateChange(false);
      this.setCameraPreset('ball');
    }

    if (events.stoppedMoving) {
      this.followBallActive = false;
      this.callbacks.onBallStateChange(false);
    }

    if (events.sunkCup && !this.holeSunkLocked) {
      this.holeSunkLocked = true;
      this.followBallActive = false;
      const isHoleInOne = this.strokes === 1;
      const isUnderPar = this.strokes < this.hole.par;

      this.audio.playCupDrop(isHoleInOne, isUnderPar);

      if (isHoleInOne) {
        this.particles.spawnHoleInOneBurst(this.hole.cup.x, this.hole.cup.y, this.hole.cup.z);
        this.shakeIntensity = 0.22;
      } else {
        this.particles.spawnCupCelebration(
          this.hole.cup.x,
          this.hole.cup.y,
          this.hole.cup.z,
          isUnderPar,
        );
        this.shakeIntensity = isUnderPar ? 0.1 : 0.05;
      }

      // Gently frame the cup celebration
      this.camGoalTarget.set(this.hole.cup.x, this.hole.cup.y + 0.35, this.hole.cup.z);
      this.camGoalPos.set(
        this.hole.cup.x + 3.6,
        this.hole.cup.y + 3.9,
        this.hole.cup.z + 4.2,
      );
      this.camTransitionActive = true;

      this.callbacks.onBallStateChange(false);
      this.callbacks.onHoleSunk(this.strokes, isHoleInOne);
    }

    // 3. Flagstick breeze flutter & automatic lift as ball nears cup
    if (this.flagstick) {
      const distToCup = Math.hypot(
        this.ball.x - this.hole.cup.x,
        this.ball.z - this.hole.cup.z,
      );
      const liftGoal = distToCup < 1.35 || this.ball.inCup ? 0.72 : 0;
      this.flagstick.poleGroup.position.y = THREE.MathUtils.damp(
        this.flagstick.poleGroup.position.y,
        liftGoal,
        8,
        dt,
      );
      this.flagstick.flagMesh.rotation.y = Math.sin(this.elapsedTime * 3.1) * 0.14;
    }

    // 4. Refresh Aim Preview dynamically while aiming (so moving bumpers update trajectory)
    if (this.isAiming && !this.aimCancelled) {
      this.updateAimVisuals();
    }

    this.syncBallVisuals();
    this.particles.update(dt);
    this.updateCamera(dt);
  }

  private updateCamera(dt: number): void {
    if (this.titleMode) {
      // Live scenic slow studio turntable orbit on Title Screen
      const angle = this.elapsedTime * 0.18 + 0.65;
      const radius = 11.4;
      this.camera.position.set(
        Math.cos(angle) * radius,
        7.2 + Math.sin(this.elapsedTime * 0.3) * 0.4,
        Math.sin(angle) * radius,
      );
      this.controls.target.set(0, 0.35, -0.3);
      this.controls.update();
      return;
    }

    // Keyboard Q/E camera yaw orbiting
    const yawDir = (this.heldKeys.has('KeyE') ? 1 : 0) - (this.heldKeys.has('KeyQ') ? 1 : 0);
    if (yawDir !== 0) {
      this.camTransitionActive = false;
      this.followBallActive = false;
      _v3a.subVectors(this.camera.position, this.controls.target);
      _v3a.applyAxisAngle(_up, yawDir * 1.4 * dt);
      this.camera.position.copy(this.controls.target).add(_v3a);
    }

    if (this.camTransitionActive) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camGoalPos.x, 5.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camGoalPos.y, 5.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camGoalPos.z, 5.5, dt);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.camGoalTarget.x, 6.2, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.camGoalTarget.y, 6.2, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.camGoalTarget.z, 6.2, dt);

      if (
        this.camera.position.distanceToSquared(this.camGoalPos) < 0.015 &&
        this.controls.target.distanceToSquared(this.camGoalTarget) < 0.015
      ) {
        this.camTransitionActive = false;
      }
    } else if (this.followBallActive && this.ball.isMoving) {
      // Gently track rolling ball without fighting camera angle
      _v3b.set(this.ball.x, this.ball.y + 0.15, this.ball.z);
      _v3c.subVectors(_v3b, this.controls.target);
      const alpha = 1 - Math.exp(-3.2 * dt);
      _v3c.multiplyScalar(alpha);
      this.controls.target.add(_v3c);
      this.camera.position.add(_v3c);
    }

    // Apply decaying camera micro-shake
    if (this.shakeIntensity > 0.002) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 0.7;
      this.camera.position.x += sx;
      this.camera.position.y += sy;
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 12, dt);
    }

    this.controls.update();
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    const dom = this.renderer.domElement;
    window.removeEventListener('resize', this.boundResize);
    dom.removeEventListener('pointerdown', this.boundPointerDown);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    dom.removeEventListener('contextmenu', this.boundContextMenu);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
    dom.removeEventListener('webglcontextlost', this.boundContextLost);
    dom.removeEventListener('webglcontextrestored', this.boundContextRestored);

    this.controls.dispose();
    this.particles.dispose();
    this.mats.dispose();
    if (this.scene.environment) {
      this.scene.environment.dispose();
    }
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}

const _v3ColorBrass = new THREE.Color(0xdca83b);
const _v3ColorVermilion = new THREE.Color(0xc94a38);
