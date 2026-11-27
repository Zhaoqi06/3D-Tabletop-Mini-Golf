export type GameScreen = 'title' | 'playing' | 'holeComplete' | 'roundComplete';
export type PlayMode = 'round' | 'freePlay';
export type CameraPreset = 'ball' | 'overview' | 'top';
export type ModalView = 'none' | 'scorecard' | 'holeSelect' | 'pause';

export interface Vec2 {
  x: number;
  z: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface FlatSurfaceDef {
  kind: 'flat';
  x: number;
  z: number;
  width: number;
  depth: number;
  y: number;
  surfaceType?: 'felt' | 'wood' | 'sand';
  /** Optional subtle visual base depth beneath the deck */
  thickness?: number;
}

export interface RampSurfaceDef {
  kind: 'ramp';
  x: number;
  z: number;
  width: number;
  depth: number;
  /** Axis along which elevation changes */
  axis: 'x' | 'z';
  /** Height at negative axis end (min x or min z) */
  yStart: number;
  /** Height at positive axis end (max x or max z) */
  yEnd: number;
  surfaceType?: 'felt' | 'wood';
}

export type SurfaceDef = FlatSurfaceDef | RampSurfaceDef;

export interface WallSegmentDef {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  y: number;
  height?: number;
  thickness?: number;
  material?: 'birch' | 'walnut' | 'brass';
  restitution?: number;
}

export interface BoxObstacleDef {
  x: number;
  z: number;
  y: number;
  width: number;
  depth: number;
  height: number;
  rotationY?: number;
  material?: 'birch' | 'walnut' | 'brass';
  restitution?: number;
}

export interface MovingBumperDef {
  id: string;
  /** Center position of oscillation */
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  /** Axis of travel */
  axis: 'x' | 'z';
  amplitude: number;
  speed: number;
  phase?: number;
  restitution?: number;
}

export interface RotatingPaddleDef {
  id: string;
  x: number;
  y: number;
  z: number;
  bladeCount: number;
  bladeLength: number;
  bladeThickness: number;
  bladeHeight: number;
  angularSpeed: number;
  initialAngle?: number;
  /** Visual style: windmill tower straddling fairway or low brass turnstile */
  style: 'windmill' | 'turnstile';
  /** Optional arch clearance height if windmill tower spans fairway */
  towerWidth?: number;
}

export interface DioramaPropDef {
  kind: 'tree' | 'pavilion' | 'lantern' | 'monolith' | 'ruler';
  x: number;
  y: number;
  z: number;
  scale?: number;
  rotationY?: number;
  variant?: number;
}

export interface HoleDefinition {
  id: number; // 1..9
  name: string;
  subtitle: string;
  featureTag: string;
  par: number;
  plinth: {
    width: number;
    depth: number;
    centerX: number;
    centerZ: number;
  };
  tee: Vec3;
  cup: Vec3;
  surfaces: SurfaceDef[];
  walls: WallSegmentDef[];
  obstacles: BoxObstacleDef[];
  movingBumpers: MovingBumperDef[];
  rotatingPaddles: RotatingPaddleDef[];
  props: DioramaPropDef[];
  camera: {
    overviewOffset: Vec3;
    lookTarget: Vec3;
    ballOffset: Vec3;
  };
}

export interface BestRecords {
  bestHoleScores: Record<number, number>;
  holeInOneIds: number[];
  bestRoundTotal: number | null;
}

export interface AimHudState {
  isAiming: boolean;
  power: number; // 0..1
  cancelled: boolean;
}

export interface EngineCallbacks {
  onStroke: (strokes: number) => void;
  onBallStateChange: (isMoving: boolean) => void;
  onAimChange: (aim: AimHudState) => void;
  onOutOfBounds: (strokes: number) => void;
  onHoleSunk: (strokes: number, isHoleInOne: boolean) => void;
  onWebGLContextLost: (lost: boolean) => void;
}
