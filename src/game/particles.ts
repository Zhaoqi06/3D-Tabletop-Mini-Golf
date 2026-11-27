import * as THREE from 'three';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  age: number;
  life: number;
  gravity: number;
  drag: number;
}

const MAX_PARTICLES = 240;

const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyEuler = new THREE.Euler();
const _dummyScale = new THREE.Vector3();
const _dummyMat = new THREE.Matrix4();
const _zeroScaleMat = new THREE.Matrix4().makeScale(0, 0, 0);
const _color = new THREE.Color();

const ACE_PALETTE = [
  0xdca83b, // Brushed gold brass
  0xf5d77f, // Warm champagne highlight
  0xf7f4ee, // Architectural ivory
  0xc94a38, // Vermilion pennant
  0x488968, // Felt emerald
  0xd9a875, // Warm birch
];

/**
 * Zero-GC pooled 3D particle system for celebratory Hole-in-One confetti/gold bursts,
 * birdie/par cup flourishes, and brass bumper impact sparks.
 */
export class ParticleBurstSystem {
  public readonly mesh: THREE.InstancedMesh;
  public readonly ringMesh: THREE.Mesh;
  private readonly particles: Particle[] = [];
  private cursor = 0;
  private ringAge = 10;
  private ringDuration = 0.85;
  private ringMaxScale = 2.8;

  constructor() {
    const geo = new THREE.BoxGeometry(0.11, 0.035, 0.11);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.32,
      metalness: 0.45,
    });

    this.mesh = new THREE.InstancedMesh(geo, mat, MAX_PARTICLES);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -10,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        vrx: 0,
        vry: 0,
        vrz: 0,
        scaleX: 1,
        scaleY: 1,
        scaleZ: 1,
        age: 0,
        life: 1,
        gravity: 9.8,
        drag: 0.98,
      });
      this.mesh.setMatrixAt(i, _zeroScaleMat);
      this.mesh.setColorAt(i, _color.setHex(0xdca83b));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;

    // Expanding celebratory brass halo ring on cup sink
    const ringGeo = new THREE.RingGeometry(0.24, 0.34, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xe6b84c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.ringMesh = new THREE.Mesh(ringGeo, ringMat);
    this.ringMesh.rotation.x = -Math.PI / 2;
    this.ringMesh.visible = false;
  }

  private alloc(): number {
    const idx = this.cursor;
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;
    return idx;
  }

  /** Grand multi-layered fountain of golden brass sparks & architectural confetti ribbons */
  public spawnHoleInOneBurst(x: number, y: number, z: number): void {
    // Expanding golden ring shockwave
    this.ringMesh.position.set(x, y + 0.04, z);
    this.ringAge = 0;
    this.ringDuration = 1.05;
    this.ringMaxScale = 5.4;
    this.ringMesh.visible = true;

    // Wave 1: High-velocity golden spark fountain
    for (let i = 0; i < 65; i++) {
      const idx = this.alloc();
      const p = this.particles[idx];
      const angle = Math.random() * Math.PI * 2;
      const spread = 1.2 + Math.random() * 3.8;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.16;
      p.y = y + 0.08;
      p.z = z + (Math.random() - 0.5) * 0.16;
      p.vx = Math.cos(angle) * spread;
      p.vy = 4.5 + Math.random() * 4.8;
      p.vz = Math.sin(angle) * spread;
      p.rx = Math.random() * Math.PI;
      p.ry = Math.random() * Math.PI;
      p.rz = Math.random() * Math.PI;
      p.vrx = (Math.random() - 0.5) * 14;
      p.vry = (Math.random() - 0.5) * 14;
      p.vrz = (Math.random() - 0.5) * 14;
      p.scaleX = 0.75 + Math.random() * 0.65;
      p.scaleY = 0.75 + Math.random() * 0.65;
      p.scaleZ = 0.75 + Math.random() * 0.65;
      p.age = 0;
      p.life = 1.45 + Math.random() * 0.95;
      p.gravity = 9.2;
      p.drag = 0.988;

      _color.setHex(i % 2 === 0 ? 0xf5d77f : 0xdca83b);
      this.mesh.setColorAt(idx, _color);
    }

    // Wave 2: Fluttering architectural confetti ribbons
    for (let i = 0; i < 95; i++) {
      const idx = this.alloc();
      const p = this.particles[idx];
      const angle = Math.random() * Math.PI * 2;
      const spread = 0.9 + Math.random() * 4.4;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.25;
      p.y = y + 0.15;
      p.z = z + (Math.random() - 0.5) * 0.25;
      p.vx = Math.cos(angle) * spread;
      p.vy = 3.2 + Math.random() * 4.2;
      p.vz = Math.sin(angle) * spread;
      p.rx = Math.random() * Math.PI;
      p.ry = Math.random() * Math.PI;
      p.rz = Math.random() * Math.PI;
      p.vrx = (Math.random() - 0.5) * 11;
      p.vry = (Math.random() - 0.5) * 11;
      p.vrz = (Math.random() - 0.5) * 11;
      p.scaleX = 1.15 + Math.random() * 1.05;
      p.scaleY = 0.35;
      p.scaleZ = 0.55 + Math.random() * 0.55;
      p.age = 0;
      p.life = 1.9 + Math.random() * 1.15;
      p.gravity = 4.6;
      p.drag = 0.965;

      const hex = ACE_PALETTE[i % ACE_PALETTE.length];
      _color.setHex(hex);
      this.mesh.setColorAt(idx, _color);
    }

    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  /** Crisp celebratory burst for standard cup sinks (stronger for Birdie/Eagle) */
  public spawnCupCelebration(x: number, y: number, z: number, isUnderPar: boolean): void {
    this.ringMesh.position.set(x, y + 0.04, z);
    this.ringAge = 0;
    this.ringDuration = 0.72;
    this.ringMaxScale = isUnderPar ? 3.5 : 2.3;
    this.ringMesh.visible = true;

    const count = isUnderPar ? 52 : 28;
    for (let i = 0; i < count; i++) {
      const idx = this.alloc();
      const p = this.particles[idx];
      const angle = Math.random() * Math.PI * 2;
      const spread = 0.8 + Math.random() * (isUnderPar ? 2.8 : 1.9);
      p.active = true;
      p.x = x;
      p.y = y + 0.08;
      p.z = z;
      p.vx = Math.cos(angle) * spread;
      p.vy = 2.6 + Math.random() * (isUnderPar ? 3.4 : 2.2);
      p.vz = Math.sin(angle) * spread;
      p.rx = Math.random() * Math.PI;
      p.ry = Math.random() * Math.PI;
      p.rz = Math.random() * Math.PI;
      p.vrx = (Math.random() - 0.5) * 10;
      p.vry = (Math.random() - 0.5) * 10;
      p.vrz = (Math.random() - 0.5) * 10;
      p.scaleX = 0.9 + Math.random() * 0.6;
      p.scaleY = 0.45;
      p.scaleZ = 0.7 + Math.random() * 0.4;
      p.age = 0;
      p.life = 1.0 + Math.random() * 0.65;
      p.gravity = 6.2;
      p.drag = 0.975;

      const hex = ACE_PALETTE[i % (isUnderPar ? 5 : 3)];
      _color.setHex(hex);
      this.mesh.setColorAt(idx, _color);
    }

    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  /** Directional impact sparks on brass bumper ping or hard strike */
  public spawnImpactSparks(
    x: number,
    y: number,
    z: number,
    nx: number,
    nz: number,
    isBrass: boolean,
  ): void {
    const count = isBrass ? 14 : 7;
    for (let i = 0; i < count; i++) {
      const idx = this.alloc();
      const p = this.particles[idx];
      const jitterX = (Math.random() - 0.5) * 1.8;
      const jitterZ = (Math.random() - 0.5) * 1.8;
      p.active = true;
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = nx * (1.5 + Math.random() * 2.2) + jitterX;
      p.vy = 1.1 + Math.random() * 2.0;
      p.vz = nz * (1.5 + Math.random() * 2.2) + jitterZ;
      p.rx = Math.random() * Math.PI;
      p.ry = Math.random() * Math.PI;
      p.rz = Math.random() * Math.PI;
      p.vrx = (Math.random() - 0.5) * 16;
      p.vry = (Math.random() - 0.5) * 16;
      p.vrz = (Math.random() - 0.5) * 16;
      p.scaleX = isBrass ? 0.52 : 0.36;
      p.scaleY = isBrass ? 0.52 : 0.36;
      p.scaleZ = isBrass ? 0.52 : 0.36;
      p.age = 0;
      p.life = 0.32 + Math.random() * 0.25;
      p.gravity = 10.5;
      p.drag = 0.95;

      _color.setHex(isBrass ? 0xf5d77f : 0xf7f4ee);
      this.mesh.setColorAt(idx, _color);
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  public update(dt: number): void {
    let dirty = false;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;

      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        this.mesh.setMatrixAt(i, _zeroScaleMat);
        dirty = true;
        continue;
      }

      const damping = Math.pow(p.drag, dt * 60);
      p.vx *= damping;
      p.vz *= damping;
      p.vy -= p.gravity * dt;

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;
      p.rz += p.vrz * dt;

      const t = p.age / p.life;
      const fade = t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.3);

      _dummyPos.set(p.x, p.y, p.z);
      _dummyEuler.set(p.rx, p.ry, p.rz);
      _dummyQuat.setFromEuler(_dummyEuler);
      _dummyScale.set(p.scaleX * fade, p.scaleY * fade, p.scaleZ * fade);
      _dummyMat.compose(_dummyPos, _dummyQuat, _dummyScale);
      this.mesh.setMatrixAt(i, _dummyMat);
      dirty = true;
    }

    if (dirty) {
      this.mesh.instanceMatrix.needsUpdate = true;
    }

    if (this.ringMesh.visible) {
      this.ringAge += dt;
      const t = this.ringAge / this.ringDuration;
      if (t >= 1) {
        this.ringMesh.visible = false;
      } else {
        const easeOut = 1 - Math.pow(1 - t, 3);
        const s = 0.6 + easeOut * this.ringMaxScale;
        this.ringMesh.scale.setScalar(s);
        const mat = this.ringMesh.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - t) * 0.72;
      }
    }
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.ringMesh.geometry.dispose();
    (this.ringMesh.material as THREE.Material).dispose();
  }
}
