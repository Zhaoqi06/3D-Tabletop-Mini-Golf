import * as THREE from 'three';

export interface CraftMaterialLibrary {
  felt: THREE.MeshStandardMaterial;
  birch: THREE.MeshStandardMaterial;
  walnut: THREE.MeshStandardMaterial;
  plinthWood: THREE.MeshStandardMaterial;
  brass: THREE.MeshPhysicalMaterial;
  brassDark: THREE.MeshStandardMaterial;
  cork: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  vermilion: THREE.MeshStandardMaterial;
  creamPaper: THREE.MeshStandardMaterial;
  golfBall: THREE.MeshPhysicalMaterial;
  cupInterior: THREE.MeshStandardMaterial;
  tabletop: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  balsaLeafA: THREE.MeshStandardMaterial;
  balsaLeafB: THREE.MeshStandardMaterial;
  balsaLeafC: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function createFeltAlbedo(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  // Architectural sage-emerald wool felt base with subtle mown striping
  ctx.fillStyle = '#366D53';
  ctx.fillRect(0, 0, 512, 512);

  const stripeCount = 8;
  const stripeH = 512 / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 240, 0.045)';
      ctx.fillRect(0, i * stripeH, 512, stripeH);
    }
  }

  // Fine woven wool fibers
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const bright = Math.random() > 0.5;
    ctx.fillStyle = bright ? 'rgba(180, 224, 194, 0.08)' : 'rgba(18, 45, 32, 0.1)';
    ctx.fillRect(x, y, 1.5 + Math.random() * 2, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.anisotropy = maxAniso;
  return tex;
}

function createFeltBump(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 110 + Math.floor(Math.random() * 45);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAniso;
  return tex;
}

function createWoodTexture(
  baseHex: string,
  grainHex: string,
  highlightHex: string,
  maxAniso: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Flowing architectural wood grain lines
  for (let i = 0; i < 120; i++) {
    const yBase = (i / 120) * 512;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    const amp = 2 + Math.random() * 6;
    const freq = 0.008 + Math.random() * 0.014;
    const phase = Math.random() * Math.PI * 2;
    for (let x = 0; x <= 512; x += 16) {
      const y = yBase + Math.sin(x * freq + phase) * amp;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = i % 3 === 0 ? highlightHex : grainHex;
    ctx.lineWidth = 0.8 + Math.random() * 2.2;
    ctx.stroke();
  }

  // Subtle plank joinery or warm organic noise
  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 6 + Math.random() * 14, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  return tex;
}

function createCorkTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#C7A274';
  ctx.fillRect(0, 0, 256, 256);

  // Tactile granulated cork flecks
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.random();
    if (r < 0.35) ctx.fillStyle = 'rgba(130, 88, 48, 0.35)';
    else if (r < 0.7) ctx.fillStyle = 'rgba(228, 200, 160, 0.35)';
    else ctx.fillStyle = 'rgba(92, 60, 32, 0.25)';
    const sz = 1 + Math.random() * 2.4;
    ctx.fillRect(x, y, sz, sz);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAniso;
  return tex;
}

function createDraftingTableTexture(maxAniso: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 1024);

  // Warm studio drafting mat & walnut perimeter grain
  ctx.fillStyle = '#DDD5C7';
  ctx.fillRect(0, 0, 1024, 1024);

  // Soft architectural paper / linen fiber warmth
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,252,245,0.16)' : 'rgba(120,104,84,0.06)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
  }

  // Subtle architectural drafting grid lines (fine hairline brass-sepia)
  ctx.strokeStyle = 'rgba(138, 122, 102, 0.14)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let p = 0; p <= 1024; p += step) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(1024, p);
    ctx.stroke();
  }

  // Major crosshairs every 256px
  ctx.strokeStyle = 'rgba(155, 124, 68, 0.22)';
  ctx.lineWidth = 1.5;
  for (let x = 128; x < 1024; x += 256) {
    for (let y = 128; y < 1024; y += 256) {
      ctx.beginPath();
      ctx.moveTo(x - 10, y);
      ctx.lineTo(x + 10, y);
      ctx.moveTo(x, y - 10);
      ctx.lineTo(x, y + 10);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAniso;
  return tex;
}

function createBallDimpleBump(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#EAEAEA';
  ctx.fillRect(0, 0, 256, 128);

  const rows = 10;
  const cols = 20;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = ((c + (r % 2 === 0 ? 0.5 : 0)) / cols) * 256;
      const cy = ((r + 0.5) / rows) * 128;
      const grad = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, 4.2);
      grad.addColorStop(0, '#6E6E6E');
      grad.addColorStop(0.75, '#C8C8C8');
      grad.addColorStop(1, '#EAEAEA');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(22, 18, 14, 0.62)');
  grad.addColorStop(0.45, 'rgba(22, 18, 14, 0.24)');
  grad.addColorStop(1, 'rgba(22, 18, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export function createCraftMaterialLibrary(
  renderer: THREE.WebGLRenderer,
): CraftMaterialLibrary {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const feltMap = trackTex(createFeltAlbedo(maxAniso));
  const feltBump = trackTex(createFeltBump(maxAniso));
  const birchMap = trackTex(
    createWoodTexture('#CFA87A', 'rgba(148, 104, 60, 0.24)', 'rgba(244, 224, 192, 0.22)', maxAniso, 1.5, 1.5),
  );
  const walnutMap = trackTex(
    createWoodTexture('#5C402D', 'rgba(38, 22, 13, 0.34)', 'rgba(132, 95, 66, 0.2)', maxAniso, 1.5, 1.5),
  );
  const plinthMap = trackTex(
    createWoodTexture('#3E2C20', 'rgba(24, 15, 9, 0.42)', 'rgba(98, 70, 48, 0.18)', maxAniso, 2, 2),
  );
  const corkMap = trackTex(createCorkTexture(maxAniso));
  const tableMap = trackTex(createDraftingTableTexture(maxAniso));
  const dimpleBump = trackTex(createBallDimpleBump());
  const shadowMap = trackTex(createContactShadowTexture());

  const felt = trackMat(
    new THREE.MeshStandardMaterial({
      map: feltMap,
      bumpMap: feltBump,
      bumpScale: 0.012,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const birch = trackMat(
    new THREE.MeshStandardMaterial({
      map: birchMap,
      roughness: 0.56,
      metalness: 0.02,
    }),
  );

  const walnut = trackMat(
    new THREE.MeshStandardMaterial({
      map: walnutMap,
      roughness: 0.44,
      metalness: 0.05,
    }),
  );

  const plinthWood = trackMat(
    new THREE.MeshStandardMaterial({
      map: plinthMap,
      roughness: 0.48,
      metalness: 0.06,
    }),
  );

  const brass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4a848,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
    }),
  );

  const brassDark = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8d6c2c,
      metalness: 0.85,
      roughness: 0.38,
    }),
  );

  const cork = trackMat(
    new THREE.MeshStandardMaterial({
      map: corkMap,
      bumpMap: feltBump,
      bumpScale: 0.032,
      roughness: 0.95,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const travertine = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9cfc0,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const vermilion = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc94a38,
      roughness: 0.76,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );

  const creamPaper = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7efe0,
      emissive: 0xffd388,
      emissiveIntensity: 0.45,
      roughness: 0.65,
      metalness: 0.0,
    }),
  );

  const golfBall = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfcfaf4,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      bumpMap: dimpleBump,
      bumpScale: 0.016,
    }),
  );

  const cupInterior = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x141210,
      roughness: 0.9,
      metalness: 0.1,
    }),
  );

  const tabletop = trackMat(
    new THREE.MeshStandardMaterial({
      map: tableMap,
      roughness: 0.86,
      metalness: 0.0,
    }),
  );

  const contactShadow = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    }),
  );

  const balsaLeafA = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4f7b5d,
      roughness: 0.86,
      metalness: 0.0,
    }),
  );

  const balsaLeafB = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x678f6d,
      roughness: 0.84,
      metalness: 0.0,
    }),
  );

  const balsaLeafC = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3f654e,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );

  return {
    felt,
    birch,
    walnut,
    plinthWood,
    brass,
    brassDark,
    cork,
    travertine,
    vermilion,
    creamPaper,
    golfBall,
    cupInterior,
    tabletop,
    contactShadow,
    balsaLeafA,
    balsaLeafB,
    balsaLeafC,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
