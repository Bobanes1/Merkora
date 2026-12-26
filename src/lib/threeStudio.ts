import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { parseCustom3DFile } from './modelImport';
import { findModel3D, MODELS_3D, type Hotspot3D, type Model3DScene, type Vec3 } from './models3d';

export type ThreeViewState = {
  modelId: string;
  variantId?: string;
  custom?: { id: string; group: THREE.Group; hotspots: Hotspot3D[] } | null;
  hiddenLayers: Set<string>;
  explode: number; // 0..1
  clip: number; // 0..1 (3D cross-section)
  xray: boolean;
  spaceFilling: boolean;
  autoSpin: boolean;
  isDark: boolean;
  activeSpot: string | null;
  highlightPart?: { partId: string; tone: 'ok' | 'bad' | 'focus' } | null;
};

export type RaycastPartHit = {
  partId: string;
  hotspotId: string | null;
  point: Vec3;
};

export type ProjectedHotspot = Hotspot3D & { x: number; y: number; visible: boolean };

type LayerEntry = {
  group: THREE.Group;
  layerKey: string;
  explodeDir: Vec3;
};

type MaterialMeta = {
  mat: THREE.Material;
  baseOpacity: number;
  baseTransparent: boolean;
  baseDepthWrite: boolean;
  baseEmissiveHex: number;
  baseEmissiveIntensity: number;
  isWire?: boolean;
};

type DynamicHook = (t: number) => void;

// ---------- Procedural Geometry & Texture Helpers ----------

function makeCylinderBetween(
  a: Vec3,
  b: Vec3,
  radius: number,
  mat: THREE.Material,
  radialSegments = 14,
): THREE.Mesh | null {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = new THREE.Vector3().subVectors(vb, va);
  const len = dir.length();
  if (len < 1e-4) return null;
  const geom = new THREE.CylinderGeometry(radius, radius, len, radialSegments, 1);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.copy(va).add(vb).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function makeArrowBetween(
  a: Vec3,
  b: Vec3,
  radius: number,
  mat: THREE.Material,
): THREE.Group {
  const grp = new THREE.Group();
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = new THREE.Vector3().subVectors(vb, va);
  const len = dir.length();
  if (len < 1e-3) return grp;
  const u = dir.clone().normalize();
  const headLen = Math.min(len * 0.35, radius * 4.5);
  const shaftEnd = vb.clone().addScaledVector(u, -headLen);
  const shaft = makeCylinderBetween(a, [shaftEnd.x, shaftEnd.y, shaftEnd.z], radius, mat, 12);
  if (shaft) grp.add(shaft);
  const coneGeom = new THREE.ConeGeometry(radius * 2.3, headLen, 16);
  const cone = new THREE.Mesh(coneGeom, mat);
  cone.position.copy(vb).addScaledVector(u, -headLen * 0.5);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u);
  grp.add(cone);
  return grp;
}

function makeTube(
  pts: Vec3[],
  radius: number,
  mat: THREE.Material,
  tubularSegs = 44,
  radialSegs = 12,
  closed = false,
): THREE.Mesh {
  const vecs = pts.map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(vecs, closed);
  const geom = new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, closed);
  return new THREE.Mesh(geom, mat);
}

/** Creates an organic cortical-folded geometry (Gyri & Sulci) via multi-octave 3D noise displacement. */
function makeCorticalGeometry(
  rx: number,
  ry: number,
  rz: number,
  foldAmp = 0.045,
  freq = 9.5,
  seed = 1,
): THREE.BufferGeometry {
  const geom = new THREE.SphereGeometry(1, 44, 32);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const fold =
      Math.sin(x * freq + seed) * Math.cos(y * (freq * 0.9) - z * 4.2) +
      0.55 * Math.sin((y + z) * freq * 1.45 + x * 3.1) +
      0.3 * Math.cos(z * freq * 1.9 - x * 5.0);
    const s = 1 + foldAmp * fold;
    pos.setXYZ(i, x * rx * s, y * ry * s, z * rz * s);
  }
  geom.computeVertexNormals();
  return geom;
}

/** Generates a crisp offline CanvasTexture for Earth or Gas Giant planets. */
function makePlanetTexture(kind: 'earth' | 'mars' | 'venus' | 'saturn' | 'mercury'): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  if (kind === 'earth') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#e2e8f0');
    grad.addColorStop(0.11, '#0369a1');
    grad.addColorStop(0.5, '#0284c7');
    grad.addColorStop(0.89, '#0369a1');
    grad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // Stylized procedural landmasses + soft clouds
    const blobs: [number, number, number, number, string][] = [
      [110, 95, 58, 42, '#16a34a'],
      [135, 165, 36, 48, '#22c55e'],
      [255, 82, 46, 28, '#15803d'],
      [272, 142, 48, 52, '#ca8a04'],
      [345, 92, 85, 48, '#16a34a'],
      [410, 178, 40, 26, '#65a30d'],
    ];
    for (const [bx, by, brx, bry, col] of blobs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(bx, by, brx, bry, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 73) % w, 35 + ((i * 39) % (h - 70)), 34, 8, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'saturn' || kind === 'venus') {
    const cols =
      kind === 'saturn'
        ? ['#d97706', '#f59e0b', '#fde68a', '#b45309', '#fbbf24']
        : ['#b45309', '#f59e0b', '#fcd34d', '#d97706'];
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = cols[Math.floor(Math.abs(Math.sin(y * 0.08)) * cols.length) % cols.length];
      ctx.fillRect(0, y, w, 7);
    }
  } else {
    ctx.fillStyle = kind === 'mars' ? '#dc2626' : '#64748b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = kind === 'mars' ? 'rgba(124,45,18,0.45)' : 'rgba(51,65,85,0.4)';
    for (let i = 0; i < 28; i++) {
      const r = 6 + ((i * 11) % 18);
      ctx.beginPath();
      ctx.arc((i * 67) % w, (i * 43) % h, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function pbr(
  color: string,
  opts?: {
    roughness?: number;
    metalness?: number;
    opacity?: number;
    clearcoat?: number;
    emissive?: string;
    emissiveIntensity?: number;
    side?: THREE.Side;
    map?: THREE.Texture | null;
    clippingPlanes?: THREE.Plane[];
  },
): THREE.MeshPhysicalMaterial {
  const opacity = opts?.opacity ?? 1;
  const transparent = opacity < 0.999;
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    roughness: opts?.roughness ?? 0.36,
    metalness: opts?.metalness ?? 0.06,
    clearcoat: opts?.clearcoat ?? 0.25,
    clearcoatRoughness: 0.25,
    transparent,
    opacity,
    depthWrite: !transparent,
    side: opts?.side ?? (transparent ? THREE.DoubleSide : THREE.FrontSide),
    ...(opts?.emissive ? { emissive: new THREE.Color(opts.emissive), emissiveIntensity: opts.emissiveIntensity ?? 0.45 } : {}),
    ...(opts?.map ? { map: opts.map } : {}),
    clippingPlanes: opts?.clippingPlanes ?? [],
    clipShadows: true,
  });
}

// ---------- High-Detail Builders for Built-In Models ----------

type BuildContext = {
  root: THREE.Group;
  layers: LayerEntry[];
  materials: MaterialMeta[];
  dynamicHooks: DynamicHook[];
  clipPlane: THREE.Plane;
  clipTargets: THREE.Material[];
  spaceFilling: boolean;
  atomMeshes: { mesh: THREE.Mesh; baseR: number }[];
  bondMeshes: THREE.Object3D[];
};

function tagPart<T extends THREE.Object3D>(obj: T, partId: string): T {
  obj.userData.partId = partId;
  return obj;
}

function regMat(ctx: BuildContext, mat: THREE.Material, clippable = true): THREE.Material {
  const m = mat as THREE.MeshPhysicalMaterial;
  if (clippable) {
    m.clippingPlanes = [ctx.clipPlane];
    ctx.clipTargets.push(m);
  }
  ctx.materials.push({
    mat,
    baseOpacity: m.opacity ?? 1,
    baseTransparent: !!m.transparent,
    baseDepthWrite: m.depthWrite ?? true,
    baseEmissiveHex: m.emissive ? m.emissive.getHex() : 0x000000,
    baseEmissiveIntensity: m.emissiveIntensity ?? 0,
  });
  return mat;
}

function addLayerGroup(ctx: BuildContext, layerKey: string, explodeDir: Vec3 = [0, 0, 0]): THREE.Group {
  const group = new THREE.Group();
  group.userData.layerKey = layerKey;
  group.userData.partId = layerKey;
  ctx.root.add(group);
  ctx.layers.push({ group, layerKey, explodeDir });
  return group;
}

function buildHighHeart(ctx: BuildContext, scene: Model3DScene) {
  const exp = scene.layerExplode ?? {};
  const gLeft = addLayerGroup(ctx, 'left', exp.left ?? [0.55, 0, 0]);
  const gRight = addLayerGroup(ctx, 'right', exp.right ?? [-0.55, 0, 0]);
  const gAorta = addLayerGroup(ctx, 'aorta', exp.aorta ?? [0.25, 0.75, 0]);
  const gPulm = addLayerGroup(ctx, 'pulm', exp.pulm ?? [-0.25, 0.75, 0]);

  const mLeftWall = regMat(ctx, pbr('#dc2626', { roughness: 0.34, clearcoat: 0.45, side: THREE.DoubleSide }));
  const mRightWall = regMat(ctx, pbr('#2563eb', { roughness: 0.38, clearcoat: 0.35, side: THREE.DoubleSide }));
  const mAtriumR = regMat(ctx, pbr('#3b82f6', { roughness: 0.4, clearcoat: 0.3, side: THREE.DoubleSide }));
  const mAtriumL = regMat(ctx, pbr('#f43f5e', { roughness: 0.36, clearcoat: 0.38, side: THREE.DoubleSide }));
  const mCoronary = regMat(ctx, pbr('#fb7185', { roughness: 0.28, clearcoat: 0.6 }));
  const mPulm = regMat(ctx, pbr('#60a5fa', { roughness: 0.34, clearcoat: 0.4, side: THREE.DoubleSide }));

  // Sculpted muscular Left Ventricle + Apex + Left Atrium
  const lv = new THREE.Mesh(new THREE.SphereGeometry(0.62, 36, 28), mLeftWall);
  lv.scale.set(0.92, 1.32, 0.86);
  lv.position.set(0.24, -0.35, 0.04);
  lv.rotation.z = 0.22;
  const la = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), mAtriumL);
  la.scale.set(1.05, 0.88, 0.92);
  la.position.set(0.46, 0.36, -0.06);
  // Coronary arteries branching over front myocardium
  const corMain = makeTube(
    [[0.15, 0.28, 0.48], [0.18, -0.05, 0.58], [0.12, -0.46, 0.5], [0.06, -0.82, 0.32]],
    0.032,
    mCoronary,
  );
  const corBranch = makeTube(
    [[0.18, -0.08, 0.56], [0.42, -0.25, 0.52], [0.58, -0.48, 0.34]],
    0.024,
    mCoronary,
  );
  gLeft.add(lv, la, corMain, corBranch);

  // Right Ventricle, Right Atrium & Superior/Inferior Vena Cava
  const rv = new THREE.Mesh(new THREE.SphereGeometry(0.55, 34, 26), mRightWall);
  rv.scale.set(0.95, 1.18, 0.88);
  rv.position.set(-0.34, -0.32, 0.14);
  rv.rotation.z = -0.18;
  const ra = new THREE.Mesh(new THREE.SphereGeometry(0.42, 30, 22), mAtriumR);
  ra.position.set(-0.54, 0.32, 0.12);
  const svc = makeTube([[-0.6, 0.45, 0.08], [-0.63, 0.96, 0.05], [-0.66, 1.42, 0.02]], 0.13, mRightWall, 20, 16);
  const ivc = makeTube([[-0.56, -0.1, -0.06], [-0.58, -0.85, -0.15]], 0.12, mRightWall, 16, 14);
  gRight.add(rv, ra, svc, ivc);

  // Smooth Aortic Arch + 3 Ascending Arterial Trunks
  const aorta = makeTube(
    [[0.12, 0.22, 0.05], [0.1, 0.88, 0.08], [0.36, 1.32, -0.06], [0.62, 1.08, -0.28], [0.46, 0.25, -0.42], [0.32, -0.65, -0.45]],
    0.135,
    mLeftWall,
    52,
    18,
  );
  const branch1 = makeTube([[0.18, 1.18, 0.04], [0.1, 1.56, 0.05]], 0.052, mLeftWall, 12, 12);
  const branch2 = makeTube([[0.32, 1.3, -0.04], [0.32, 1.66, -0.04]], 0.046, mLeftWall, 12, 12);
  const branch3 = makeTube([[0.48, 1.24, -0.14], [0.56, 1.58, -0.16]], 0.046, mLeftWall, 12, 12);
  gAorta.add(aorta, branch1, branch2, branch3);

  // Pulmonary Artery bifurcation
  const pulmMain = makeTube([[-0.22, 0.06, 0.28], [-0.18, 0.72, 0.32], [-0.45, 0.96, 0.16]], 0.11, mPulm, 26, 16);
  const pulmL = makeTube([[-0.42, 0.94, 0.16], [-0.95, 1.02, 0.06]], 0.085, mPulm, 16, 14);
  const pulmR = makeTube([[-0.38, 0.92, 0.16], [0.22, 0.94, -0.18]], 0.082, mPulm, 16, 14);
  gPulm.add(pulmMain, pulmL, pulmR);

  ctx.dynamicHooks.push((t) => {
    const phase = (t * 1.15) % 1;
    const p =
      1 +
      (phase < 0.16
        ? Math.sin((phase / 0.16) * Math.PI) * 0.068
        : phase > 0.24 && phase < 0.38
          ? Math.sin(((phase - 0.24) / 0.14) * Math.PI) * 0.04
          : 0);
    gLeft.scale.setScalar(p);
    gRight.scale.setScalar(1 + (p - 1) * 0.85);
  });
}

function buildHighBrain(ctx: BuildContext, scene: Model3DScene) {
  const exp = scene.layerExplode ?? {};
  const gFront = addLayerGroup(ctx, 'frontal', exp.frontal ?? [0, 0.35, 0.95]);
  const gPar = addLayerGroup(ctx, 'parietal', exp.parietal ?? [0, 0.85, -0.25]);
  const gTemp = addLayerGroup(ctx, 'temporal', exp.temporal ?? [0, -0.1, 0]);
  const gOcc = addLayerGroup(ctx, 'occipital', exp.occipital ?? [0, 0.1, -0.95]);
  const gCere = addLayerGroup(ctx, 'cerebellum', exp.cerebellum ?? [0, -0.75, -0.55]);
  const gLimbic = addLayerGroup(ctx, 'limbic', exp.limbic ?? [0, 0, 0]);

  const mFront = regMat(ctx, pbr('#f43f5e', { roughness: 0.45, clearcoat: 0.35, side: THREE.DoubleSide }));
  const mPar = regMat(ctx, pbr('#3b82f6', { roughness: 0.45, clearcoat: 0.35, side: THREE.DoubleSide }));
  const mTemp = regMat(ctx, pbr('#10b981', { roughness: 0.45, clearcoat: 0.35, side: THREE.DoubleSide }));
  const mOcc = regMat(ctx, pbr('#a855f7', { roughness: 0.45, clearcoat: 0.35, side: THREE.DoubleSide }));
  const mCere = regMat(ctx, pbr('#f59e0b', { roughness: 0.5, clearcoat: 0.2, side: THREE.DoubleSide }));
  const mStem = regMat(ctx, pbr('#cbd5e1', { roughness: 0.5, side: THREE.DoubleSide }));
  const mHippo = regMat(ctx, pbr('#eab308', { roughness: 0.25, emissive: '#ca8a04', emissiveIntensity: 0.45 }), false);
  const mAmyg = regMat(ctx, pbr('#ef4444', { roughness: 0.22, emissive: '#dc2626', emissiveIntensity: 0.65 }), false);

  for (const side of [-1, 1]) {
    const f = new THREE.Mesh(makeCorticalGeometry(0.48, 0.52, 0.62, 0.052, 11, side + 1), mFront);
    f.position.set(side * 0.46, 0.24, 0.64);
    gFront.add(f);

    const p = new THREE.Mesh(makeCorticalGeometry(0.5, 0.52, 0.58, 0.052, 11, side + 3), mPar);
    p.position.set(side * 0.48, 0.56, -0.18);
    gPar.add(p);

    const tp = new THREE.Mesh(makeCorticalGeometry(0.36, 0.34, 0.6, 0.048, 12, side + 5), mTemp);
    tp.position.set(side * 0.8, -0.16, 0.06);
    tp.rotation.z = side * -0.15;
    gTemp.add(tp);

    const oc = new THREE.Mesh(makeCorticalGeometry(0.42, 0.4, 0.42, 0.05, 11.5, side + 7), mOcc);
    oc.position.set(side * 0.4, 0.06, -0.92);
    gOcc.add(oc);

    // Cerebellum with finer horizontal folia texture
    const cb = new THREE.Mesh(makeCorticalGeometry(0.38, 0.28, 0.34, 0.045, 22, side + 9), mCere);
    cb.position.set(side * 0.38, -0.58, -0.66);
    gCere.add(cb);

    // Inner Limbic C-arch (Hippocampus + Amygdala)
    const hippoPts: Vec3[] = [];
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI * 1.25 - 0.35;
      hippoPts.push([side * (0.28 + Math.sin(a) * 0.14), -0.04 + Math.sin(a) * 0.32, Math.cos(a) * 0.48]);
    }
    gLimbic.add(makeTube(hippoPts, 0.075, mHippo, 28, 12));
    const amyg = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), mAmyg);
    amyg.position.set(side * 0.3, -0.18, 0.38);
    gLimbic.add(amyg);
  }

  // Brainstem (Pons + Medulla)
  const stem = makeTube([[0, -0.15, -0.2], [0, -0.62, -0.26], [0, -1.25, -0.36]], 0.17, mStem, 20, 16);
  const pons = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 18), mStem);
  pons.position.set(0, -0.52, -0.22);
  gCere.add(stem, pons);
}

function buildHighCell(ctx: BuildContext, scene: Model3DScene) {
  const exp = scene.layerExplode ?? {};
  const gMem = addLayerGroup(ctx, 'membrane', exp.membrane ?? [0, 0.75, 0]);
  const gNuc = addLayerGroup(ctx, 'nucleus', exp.nucleus ?? [0, 0, 0]);
  const gMito = addLayerGroup(ctx, 'mito', exp.mito ?? [0.75, -0.3, 0.4]);
  const gEr = addLayerGroup(ctx, 'er', exp.er ?? [-0.65, 0.25, 0.3]);
  const gRibo = addLayerGroup(ctx, 'ribo', exp.ribo ?? [0, -0.65, 0]);

  // Cutaway glass outer membrane bowl + translucent upper dome
  const mMemLower = regMat(ctx, pbr('#0284c7', { opacity: 0.24, roughness: 0.15, clearcoat: 0.85, side: THREE.DoubleSide }));
  const mMemRim = regMat(ctx, pbr('#38bdf8', { roughness: 0.25, emissive: '#0ea5e9', emissiveIntensity: 0.35 }));
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(1.56, 48, 32, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52), mMemLower);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.56, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.48), mMemLower);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.032, 14, 72), mMemRim);
  rim.rotation.x = Math.PI / 2;
  gMem.add(bowl, dome, rim);

  // Nucleus + Nucleolus + glowing nuclear pore dots
  const mNuc = regMat(ctx, pbr('#8b5cf6', { opacity: 0.78, roughness: 0.28, clearcoat: 0.5, side: THREE.DoubleSide }));
  const mNucCore = regMat(ctx, pbr('#d8b4fe', { roughness: 0.25, emissive: '#a855f7', emissiveIntensity: 0.55 }));
  const mPore = regMat(ctx, pbr('#f5d0fe', { roughness: 0.3 }));
  const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.56, 36, 28), mNuc);
  nuc.position.set(-0.14, 0.14, 0);
  const nucleolus = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 20), mNucCore);
  nucleolus.position.set(-0.1, 0.18, 0.08);
  gNuc.add(nuc, nucleolus);
  for (let i = 0; i < 12; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 12);
    const th = Math.PI * (1 + Math.sqrt(5)) * i;
    const pore = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), mPore);
    pore.position.set(
      -0.14 + Math.sin(phi) * Math.cos(th) * 0.56,
      0.14 + Math.cos(phi) * 0.56,
      Math.sin(phi) * Math.sin(th) * 0.56,
    );
    gNuc.add(pore);
  }

  // Mitochondria (translucent outer capsule + inner glowing Cristae tube!)
  const mMitoOuter = regMat(ctx, pbr('#f97316', { opacity: 0.62, roughness: 0.25, clearcoat: 0.6 }));
  const mCristae = regMat(ctx, pbr('#fed7aa', { roughness: 0.35, emissive: '#ea580c', emissiveIntensity: 0.45 }));
  const mitoSpecs: { pos: Vec3; rot: Vec3 }[] = [
    { pos: [0.88, -0.22, 0.48], rot: [0.4, 0.3, -0.7] },
    { pos: [-0.75, -0.62, -0.35], rot: [-0.5, 0.6, 0.4] },
    { pos: [0.62, 0.68, -0.4], rot: [0.7, -0.4, 0.2] },
  ];
  for (const ms of mitoSpecs) {
    const sub = new THREE.Group();
    sub.position.set(...ms.pos);
    sub.rotation.set(...ms.rot);
    const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.32, 12, 22), mMitoOuter);
    const cristaPts: Vec3[] = [];
    for (let k = 0; k <= 10; k++) {
      const y = -0.18 + (k / 10) * 0.36;
      const x = (k % 2 === 0 ? 1 : -1) * 0.085;
      cristaPts.push([x, y, 0]);
    }
    sub.add(capsule, makeTube(cristaPts, 0.025, mCristae, 30, 8));
    gMito.add(sub);
  }

  // Endoplasmic Reticulum layered curved ribbons
  const mEr = regMat(ctx, pbr('#14b8a6', { roughness: 0.35, clearcoat: 0.3 }));
  for (let ring = 0; ring < 3; ring++) {
    const r = 0.72 + ring * 0.14;
    const pts: Vec3[] = [];
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI * 1.45 - 0.5;
      pts.push([-0.14 + Math.cos(a) * r, 0.1 + Math.sin(a * 3) * 0.16 + (ring - 1) * 0.12, Math.sin(a) * r]);
    }
    gEr.add(makeTube(pts, 0.048, mEr, 40, 10));
  }

  // Drifting ribosomes
  const mRibo = regMat(ctx, pbr('#facc15', { roughness: 0.25, emissive: '#eab308', emissiveIntensity: 0.35 }));
  const seeds: Vec3[] = [
    [-0.9, 0.55, 0.4],
    [0.2, -0.95, 0.35],
    [0.85, 0.15, -0.75],
    [-0.35, 0.92, -0.35],
    [0.1, -0.4, -0.95],
    [-0.65, -0.1, 0.85],
    [-0.25, -0.78, 0.52],
  ];
  const riboMeshes = seeds.map((p) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), mRibo);
    m.position.set(...p);
    gRibo.add(m);
    return { m, baseY: p[1] };
  });

  ctx.dynamicHooks.push((t) => {
    riboMeshes.forEach((it, idx) => {
      it.m.position.y = it.baseY + Math.sin(t * 1.8 + idx) * 0.045;
    });
  });
}

function buildHighMotor(ctx: BuildContext, scene: Model3DScene) {
  const exp = scene.layerExplode ?? {};
  const gStator = addLayerGroup(ctx, 'stator', exp.stator ?? [0, 0.7, 0]);
  const gRotor = addLayerGroup(ctx, 'rotor', exp.rotor ?? [0, 0, 0]);
  const gComm = addLayerGroup(ctx, 'commutator', exp.commutator ?? [0, 0, 0.9]);
  const gField = addLayerGroup(ctx, 'field', exp.field ?? [0, -0.5, 0]);

  const mNorth = regMat(ctx, pbr('#ef4444', { roughness: 0.38, metalness: 0.25 }));
  const mSouth = regMat(ctx, pbr('#3b82f6', { roughness: 0.38, metalness: 0.25 }));
  const mCopper = regMat(ctx, pbr('#f97316', { roughness: 0.22, metalness: 0.82, clearcoat: 0.5 }));
  const mSteel = regMat(ctx, pbr('#cbd5e1', { roughness: 0.2, metalness: 0.9 }));
  const mBrass = regMat(ctx, pbr('#eab308', { roughness: 0.24, metalness: 0.85 }));
  const mBrush = regMat(ctx, pbr('#334155', { roughness: 0.7 }));
  const mField = regMat(ctx, pbr('#38bdf8', { opacity: 0.5, roughness: 0.2, emissive: '#0ea5e9', emissiveIntensity: 0.5 }));
  const mForce = regMat(ctx, pbr('#22c55e', { roughness: 0.25, emissive: '#16a34a', emissiveIntensity: 0.6 }));

  // Stator North & South blocks
  const boxGeom = new THREE.BoxGeometry(0.45, 1.35, 1.85);
  const north = new THREE.Mesh(boxGeom, mNorth);
  north.position.set(-1.52, 0, 0);
  const south = new THREE.Mesh(boxGeom, mSouth);
  south.position.set(1.52, 0, 0);
  gStator.add(north, south);

  // Magnetic B-Field lines (N -> S)
  for (const y of [-0.52, 0, 0.52]) {
    for (const z of [-0.45, 0.45]) {
      gField.add(tagPart(makeArrowBetween([-1.2, y, z], [1.2, y, z], 0.022, mField), 'lorentz'));
    }
  }

  // Rotating Rotor + Lorentz Force group
  const rotorSpin = new THREE.Group();
  gRotor.add(rotorSpin);
  const shaft = makeCylinderBetween([0, 0, -1.65], [0, 0, 1.55], 0.075, mSteel, 18);
  if (shaft) rotorSpin.add(shaft);
  const coil = makeTube(
    [[0.78, 0, -0.92], [0.78, 0, 0.92], [-0.78, 0, 0.92], [-0.78, 0, -0.92]],
    0.07,
    mCopper,
    40,
    14,
    true,
  );
  rotorSpin.add(coil);

  // Commutator split halves & carbon brushes
  const commRot = new THREE.Group();
  gComm.add(commRot);
  const half1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 24, 1, false, 0.15, Math.PI - 0.3), mBrass);
  half1.rotation.x = Math.PI / 2;
  half1.position.z = 1.2;
  const half2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 24, 1, false, Math.PI + 0.15, Math.PI - 0.3), mBrass);
  half2.rotation.x = Math.PI / 2;
  half2.position.z = 1.2;
  commRot.add(half1, half2);

  const brushGeom = new THREE.BoxGeometry(0.22, 0.14, 0.24);
  const bL = new THREE.Mesh(brushGeom, mBrush);
  bL.position.set(-0.34, 0, 1.2);
  const bR = new THREE.Mesh(brushGeom, mBrush);
  bR.position.set(0.34, 0, 1.2);
  gComm.add(bL, bR);

  // Lorentz Force Vectors spinning with rotor
  const forceGroup = tagPart(new THREE.Group(), 'lorentz');
  gField.add(forceGroup);
  forceGroup.add(makeArrowBetween([0.78, 0, 0], [0.78, 0.65, 0], 0.042, mForce));
  forceGroup.add(makeArrowBetween([-0.78, 0, 0], [-0.78, -0.65, 0], 0.042, mForce));

  ctx.dynamicHooks.push((t) => {
    const a = t * 1.9;
    rotorSpin.rotation.z = a;
    commRot.rotation.z = a;
    forceGroup.rotation.z = a;
  });
}

function buildHighEarth(ctx: BuildContext, scene: Model3DScene) {
  const exp = scene.layerExplode ?? {};
  const gCrust = addLayerGroup(ctx, 'crust', exp.crust ?? [0, 0.7, 0]);
  const gMantle = addLayerGroup(ctx, 'mantle', exp.mantle ?? [0.55, 0, 0]);
  const gCore = addLayerGroup(ctx, 'core', exp.core ?? [0, 0, 0]);
  const gField = addLayerGroup(ctx, 'field', exp.field ?? [0, -0.5, 0]);

  const earthTex = makePlanetTexture('earth');
  const mCrust = regMat(ctx, pbr('#ffffff', { map: earthTex, roughness: 0.45, opacity: 0.85, side: THREE.DoubleSide }));
  const mMantle = regMat(ctx, pbr('#ea580c', { roughness: 0.4, opacity: 0.88, side: THREE.DoubleSide }));
  const mCore = regMat(ctx, pbr('#facc15', { roughness: 0.22, emissive: '#f59e0b', emissiveIntensity: 0.75 }));
  const mAxis = regMat(ctx, pbr('#e2e8f0', { roughness: 0.3, metalness: 0.6 }));
  const mField = regMat(ctx, pbr('#14b8a6', { opacity: 0.72, roughness: 0.2, emissive: '#0d9488', emissiveIntensity: 0.35 }));

  gCrust.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 36), mCrust));
  gMantle.add(new THREE.Mesh(new THREE.SphereGeometry(0.68, 36, 28), mMantle));
  gCore.add(new THREE.Mesh(new THREE.SphereGeometry(0.35, 32, 24), mCore));
  const axis = makeCylinderBetween([0, -1.32, 0], [0, 1.32, 0], 0.04, mAxis);
  if (axis) gCore.add(axis);

  for (let k = 0; k < 8; k++) {
    const phi = (k / 8) * Math.PI * 2;
    const pts: Vec3[] = [];
    const L = k % 2 === 0 ? 1.92 : 1.48;
    for (let i = 0; i <= 30; i++) {
      const th = 0.22 + (i / 30) * (Math.PI - 0.44);
      const r = L * Math.sin(th) * Math.sin(th);
      pts.push([r * Math.sin(th) * Math.cos(phi), r * Math.cos(th), r * Math.sin(th) * Math.sin(phi)]);
    }
    gField.add(makeTube(pts, 0.022, mField, 36, 8));
  }
}

function buildHighSolar(ctx: BuildContext) {
  const gRoot = addLayerGroup(ctx, 'solar');
  const mSun = regMat(ctx, pbr('#f59e0b', { roughness: 0.2, emissive: '#f97316', emissiveIntensity: 1.0 }));
  const mOrbit = regMat(ctx, pbr('#94a3b8', { opacity: 0.32, roughness: 0.5 }));
  gRoot.add(tagPart(new THREE.Mesh(new THREE.SphereGeometry(0.38, 36, 28), mSun), 'sun'));

  const planetSpecs = [
    { id: 'merkur', r: 0.62, sz: 0.078, speed: 1.6, inc: 0.12, tex: makePlanetTexture('mercury'), col: '#94a3b8' },
    { id: 'venus', r: 0.88, sz: 0.115, speed: 1.15, inc: 0.06, tex: makePlanetTexture('venus'), col: '#fbbf24' },
    { id: 'erde', r: 1.18, sz: 0.13, speed: 0.85, inc: 0.0, tex: makePlanetTexture('earth'), col: '#38bdf8', hasMoon: true },
    { id: 'mars', r: 1.48, sz: 0.098, speed: 0.62, inc: -0.05, tex: makePlanetTexture('mars'), col: '#ef4444' },
    { id: 'saturn', r: 1.92, sz: 0.21, speed: 0.36, inc: 0.08, tex: makePlanetTexture('saturn'), col: '#eab308', ringed: true },
  ];

  const mMoon = regMat(ctx, pbr('#e2e8f0', { roughness: 0.65 }));
  const mRing = regMat(ctx, pbr('#fde047', { opacity: 0.72, roughness: 0.35, side: THREE.DoubleSide }));

  const movers: { id: string; group: THREE.Group; r: number; speed: number; inc: number; moon?: THREE.Mesh }[] = [];
  for (const pl of planetSpecs) {
    const orbPts: Vec3[] = [];
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * Math.PI * 2;
      orbPts.push([Math.cos(a) * pl.r, Math.sin(a) * pl.r * pl.inc, Math.sin(a) * pl.r]);
    }
    gRoot.add(tagPart(makeTube(orbPts, 0.01, mOrbit, 56, 6, true), pl.id));

    const pGrp = tagPart(new THREE.Group(), pl.id);
    const pMat = regMat(ctx, pbr(pl.tex ? '#ffffff' : pl.col, { map: pl.tex, roughness: 0.5 }));
    const body = tagPart(new THREE.Mesh(new THREE.SphereGeometry(pl.sz, 32, 24), pMat), pl.id);
    pGrp.add(body);

    let moon: THREE.Mesh | undefined;
    if (pl.hasMoon) {
      moon = tagPart(new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), mMoon), pl.id);
      pGrp.add(moon);
    }
    if (pl.ringed) {
      const ring = tagPart(new THREE.Mesh(new THREE.RingGeometry(0.27, 0.43, 56), mRing), pl.id);
      ring.rotation.x = Math.PI / 2 - 0.42;
      pGrp.add(ring);
    }
    gRoot.add(pGrp);
    movers.push({ id: pl.id, group: pGrp, r: pl.r, speed: pl.speed, inc: pl.inc, moon });
  }

  ctx.dynamicHooks.push((t) => {
    for (const mv of movers) {
      const ang = t * mv.speed + mv.r * 3;
      mv.group.position.set(Math.cos(ang) * mv.r, Math.sin(ang) * mv.r * mv.inc, Math.sin(ang) * mv.r);
      if (mv.moon) {
        const ma = t * 3.8;
        mv.moon.position.set(Math.cos(ma) * 0.22, 0.04, Math.sin(ma) * 0.22);
      }
    }
  });
}

function buildHighDna(ctx: BuildContext, scene: Model3DScene) {
  const exp = scene.layerExplode ?? {};
  const gBack = addLayerGroup(ctx, 'backbone', exp.backbone ?? [0, 0.35, 0]);
  const gAt = addLayerGroup(ctx, 'at', exp.at ?? [0.55, 0, 0]);
  const gGc = addLayerGroup(ctx, 'gc', exp.gc ?? [-0.55, 0, 0]);

  const dnaSpin = new THREE.Group();
  const mBackA = regMat(ctx, pbr('#7c3aed', { roughness: 0.28, clearcoat: 0.55 }));
  const mBackB = regMat(ctx, pbr('#a855f7', { roughness: 0.28, clearcoat: 0.55 }));
  const mP = regMat(ctx, pbr('#c084fc', { roughness: 0.25, metalness: 0.15 }));
  const mA = regMat(ctx, pbr('#16a39a', { roughness: 0.3 }));
  const mT = regMat(ctx, pbr('#f59e0b', { roughness: 0.3 }));
  const mG = regMat(ctx, pbr('#3b82f6', { roughness: 0.3 }));
  const mC = regMat(ctx, pbr('#e11d74', { roughness: 0.3 }));

  const strandA: Vec3[] = [];
  const strandB: Vec3[] = [];
  const rungs = 16;
  const radius = 0.8;
  const height = 3.2;

  for (let i = 0; i < rungs; i++) {
    const u = i / (rungs - 1);
    const y = (u - 0.5) * height;
    const ang = u * Math.PI * 3.2;
    const pA: Vec3 = [Math.cos(ang) * radius, y, Math.sin(ang) * radius];
    const pB: Vec3 = [-pA[0], y, -pA[2]];
    strandA.push(pA);
    strandB.push(pB);

    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), mP);
    s1.position.set(...pA);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), mP);
    s2.position.set(...pB);
    ctx.atomMeshes.push({ mesh: s1, baseR: 1 }, { mesh: s2, baseR: 1 });
    gBack.add(s1, s2);

    const isAT = i % 2 === 0;
    const targetGrp = isAT ? gAt : gGc;
    const b1 = makeCylinderBetween(pA, [0, y, 0], 0.055, isAT ? mA : mG, 12);
    const b2 = makeCylinderBetween([0, y, 0], pB, 0.055, isAT ? mT : mC, 12);
    if (b1) targetGrp.add(b1);
    if (b2) targetGrp.add(b2);
  }
  gBack.add(makeTube(strandA, 0.068, mBackA, 60, 12));
  gBack.add(makeTube(strandB, 0.068, mBackB, 60, 12));
  ctx.root.add(dnaSpin);

  ctx.dynamicHooks.push((t) => {
    ctx.root.rotation.y = t * 0.25;
  });
}

function buildHighAtom(ctx: BuildContext, scene: Model3DScene, variantId = 'orbitals2p') {
  const exp = scene.layerExplode ?? {};
  const gNuc = addLayerGroup(ctx, 'nucleus', exp.nucleus ?? [0, 0, 0]);
  const gS1 = addLayerGroup(ctx, 'shell1', exp.shell1 ?? [0, 0.45, 0]);
  const gS2 = addLayerGroup(ctx, 'shell2', exp.shell2 ?? [0, -0.45, 0]);

  const mProton = regMat(ctx, pbr('#ef4444', { roughness: 0.28, clearcoat: 0.5 }));
  const mNeutron = regMat(ctx, pbr('#94a3b8', { roughness: 0.35, metalness: 0.2 }));
  const nucOffsets: [Vec3, boolean][] = [
    [[0.1, 0.08, 0.06], true], [[-0.1, -0.07, 0.08], false], [[0.06, -0.1, -0.08], true],
    [[-0.08, 0.1, -0.06], false], [[0, 0, 0.12], true], [[0, 0, -0.12], false],
  ];
  for (const [pos, proton] of nucOffsets) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), proton ? mProton : mNeutron);
    sp.position.set(...pos);
    gNuc.add(sp);
  }

  if (variantId === 'bohr') {
    const shells = [
      { r: 0.85, n: 2, speed: 2.1, tilt: 0.35, grp: gS1, col: '#38bdf8' },
      { r: 1.55, n: 4, speed: 1.15, tilt: -0.45, grp: gS2, col: '#a855f7' },
    ];
    const electrons: { mesh: THREE.Mesh; r: number; speed: number; tilt: number; phase: number }[] = [];
    for (const sh of shells) {
      const mRing = regMat(ctx, pbr(sh.col, { opacity: 0.48, roughness: 0.3, emissive: sh.col, emissiveIntensity: 0.25 }));
      const mElec = regMat(ctx, pbr(sh.col, { roughness: 0.2, emissive: sh.col, emissiveIntensity: 0.75 }));
      const pts: Vec3[] = [];
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        pts.push([Math.cos(a) * sh.r, Math.sin(a) * sh.r * Math.sin(sh.tilt), Math.sin(a) * sh.r * Math.cos(sh.tilt)]);
      }
      sh.grp.add(makeTube(pts, 0.02, mRing, 48, 8, true));
      for (let k = 0; k < sh.n; k++) {
        const em = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 16), mElec);
        sh.grp.add(em);
        electrons.push({ mesh: em, r: sh.r, speed: sh.speed, tilt: sh.tilt, phase: (k / sh.n) * Math.PI * 2 });
      }
    }
    ctx.dynamicHooks.push((t) => {
      for (const el of electrons) {
        const a = t * el.speed + el.phase;
        el.mesh.position.set(
          Math.cos(a) * el.r,
          Math.sin(a) * el.r * Math.sin(el.tilt),
          Math.sin(a) * el.r * Math.cos(el.tilt),
        );
      }
    });
  } else if (variantId === 'orbitals3d') {
    const mPlus = regMat(ctx, pbr('#38bdf8', { opacity: 0.56, roughness: 0.2, emissive: '#0284c7', emissiveIntensity: 0.4 }));
    const mMinus = regMat(ctx, pbr('#f43f5e', { opacity: 0.56, roughness: 0.2, emissive: '#e11d48', emissiveIntensity: 0.4 }));
    const lobes: [Vec3, THREE.Material][] = [
      [[0.85, 0.85, 0], mPlus],
      [[-0.85, -0.85, 0], mPlus],
      [[-0.85, 0.85, 0], mMinus],
      [[0.85, -0.85, 0], mMinus],
    ];
    for (const [dir, mat] of lobes) {
      const m = tagPart(new THREE.Mesh(new THREE.SphereGeometry(0.46, 32, 24), mat), 'd3');
      m.scale.set(0.68, 1.38, 0.68);
      m.position.set(dir[0] * 0.85, dir[1] * 0.85, 0);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize());
      gS2.add(m);
    }
  } else {
    const mS1 = regMat(ctx, pbr('#14b8a6', { opacity: 0.34, roughness: 0.2, emissive: '#0d9488', emissiveIntensity: 0.28 }));
    gS1.add(tagPart(new THREE.Mesh(new THREE.SphereGeometry(0.54, 32, 24), mS1), 's1'));
    const axes: [Vec3, string][] = [
      [[1, 0, 0], '#38bdf8'],
      [[0, 1, 0], '#f43f5e'],
      [[0, 0, 1], '#a855f7'],
    ];
    for (const [dir, col] of axes) {
      const mat = regMat(ctx, pbr(col, { opacity: 0.48, roughness: 0.22, emissive: col, emissiveIntensity: 0.35 }));
      const u = new THREE.Vector3(...dir).normalize();
      for (const sign of [-1, 1]) {
        const lobe = tagPart(new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 22), mat), 'p2');
        lobe.scale.set(0.68, 1.38, 0.68);
        lobe.position.set(dir[0] * sign * 0.85, dir[1] * sign * 0.85, dir[2] * sign * 0.85);
        lobe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u);
        gS2.add(lobe);
      }
    }
  }
}

function buildHighSurface(ctx: BuildContext, variantId = 'saddle') {
  const grp = addLayerGroup(ctx, 'surface');
  const N = 34;
  const span = 1.5;

  const evalY = (x: number, z: number, t: number) => {
    if (variantId === 'wave') {
      const r = Math.hypot(x, z) * 3.4;
      return (r < 0.001 ? 1 : Math.sin(r - t * 1.8) / (0.65 + r * 0.55)) * 0.85;
    }
    if (variantId === 'gauss') {
      return Math.exp(-(x * x + z * z) * 1.25) * 1.35 - 0.35;
    }
    return (x * x - z * z) * 0.48;
  };

  const geom = new THREE.PlaneGeometry(span * 2, span * 2, N, N);
  geom.rotateX(-Math.PI / 2);
  const pos = geom.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const cLow = new THREE.Color('#6366f1');
  const cMid = new THREE.Color('#0ea5e9');
  const cHigh = new THREE.Color('#f59e0b');
  const tmp = new THREE.Color();

  const updateSurf = (t: number) => {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = evalY(x, z, t);
      pos.setY(i, y);
      const norm = THREE.MathUtils.clamp((y + 0.7) / 1.5, 0, 1);
      if (norm < 0.5) tmp.lerpColors(cLow, cMid, norm * 2);
      else tmp.lerpColors(cMid, cHigh, (norm - 0.5) * 2);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    pos.needsUpdate = true;
    (geom.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    geom.computeVertexNormals();
  };

  updateSurf(0);
  const surfMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.45,
    side: THREE.DoubleSide,
  });
  regMat(ctx, surfMat, false);
  const mesh = tagPart(new THREE.Mesh(geom, surfMat), 'surface');
  const wireMat = new THREE.MeshBasicMaterial({ color: '#0f172a', wireframe: true, transparent: true, opacity: 0.16 });
  ctx.materials.push({ mat: wireMat, baseOpacity: 0.16, baseTransparent: true, baseDepthWrite: false, baseEmissiveHex: 0x000000, baseEmissiveIntensity: 0, isWire: true });
  const wireMesh = new THREE.Mesh(geom, wireMat);
  grp.add(mesh, wireMesh);

  // RGB Axis Arrows
  const mAxX = regMat(ctx, pbr('#ef4444', { roughness: 0.3 }), false);
  const mAxY = regMat(ctx, pbr('#22c55e', { roughness: 0.3 }), false);
  const mAxZ = regMat(ctx, pbr('#3b82f6', { roughness: 0.3 }), false);
  grp.add(
    tagPart(makeArrowBetween([-1.75, 0, 0], [1.75, 0, 0], 0.022, mAxX), 'axes'),
    tagPart(makeArrowBetween([0, -1.1, 0], [0, 1.4, 0], 0.022, mAxY), 'axes'),
    tagPart(makeArrowBetween([0, 0, -1.75], [0, 0, 1.75], 0.022, mAxZ), 'axes'),
  );

  if (variantId === 'wave') {
    ctx.dynamicHooks.push((t) => updateSurf(t));
  }
}

function buildHighKidney(ctx: BuildContext, scene: Model3DScene) {
  const exp = scene.layerExplode ?? {};
  const gCortex = addLayerGroup(ctx, 'cortex', exp.cortex ?? [0.4, 0, 0]);
  const gMedulla = addLayerGroup(ctx, 'medulla', exp.medulla ?? [0.15, 0, 0.3]);
  const gPelvis = addLayerGroup(ctx, 'pelvis', exp.pelvis ?? [-0.25, -0.1, 0.2]);
  const gVessels = addLayerGroup(ctx, 'vessels', exp.vessels ?? [-0.55, 0.15, -0.2]);

  const mCortex = regMat(ctx, pbr('#b45309', { roughness: 0.42, opacity: 0.9, clearcoat: 0.55 }));
  const mMedulla = regMat(ctx, pbr('#e11d48', { roughness: 0.38, clearcoat: 0.35 }));
  const mPelvis = regMat(ctx, pbr('#f59e0b', { roughness: 0.3, clearcoat: 0.55 }));
  const mUreter = regMat(ctx, pbr('#fbbf24', { roughness: 0.34, clearcoat: 0.4 }));
  const mArtery = regMat(ctx, pbr('#ef4444', { roughness: 0.28, clearcoat: 0.6 }));
  const mVein = regMat(ctx, pbr('#3b82f6', { roughness: 0.3, clearcoat: 0.55 }));

  // Sculpted C-curved renal cortex lobes
  for (let i = 0; i < 13; i++) {
    const a = -1.2 + (2.4 * i) / 12;
    const x = Math.cos(a) * 0.92 - 0.14;
    const y = Math.sin(a) * 1.28;
    const r = 0.43 - Math.abs(i - 6) * 0.022;
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 20), mCortex);
    lobe.position.set(x, y, 0);
    lobe.scale.set(1.05, 1.0, 0.72);
    gCortex.add(lobe);
  }

  // Tapered renal pyramids radiating toward the pelvis
  for (let i = 0; i < 6; i++) {
    const a = -0.92 + (1.84 * i) / 5;
    const ox = Math.cos(a) * 0.72 - 0.12;
    const oy = Math.sin(a) * 0.94;
    const ix = Math.cos(a) * 0.22 - 0.34;
    const iy = Math.sin(a) * 0.32;
    const va = new THREE.Vector3(ox, oy, 0.05);
    const vb = new THREE.Vector3(ix, iy, 0.05);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const len = dir.length();
    const pyr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, len, 18), mMedulla);
    pyr.position.copy(va).add(vb).multiplyScalar(0.5);
    pyr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    gMedulla.add(pyr);
  }

  // Renal pelvis + minor calyces + descending ureter
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 20), mPelvis);
  pelvis.position.set(-0.42, 0, 0.08);
  pelvis.scale.set(0.9, 1.18, 0.75);
  const ureter = makeTube(
    [
      [-0.44, -0.1, 0.08],
      [-0.58, -0.58, 0.1],
      [-0.68, -1.08, 0.12],
      [-0.72, -1.58, 0.14],
    ],
    0.085,
    mUreter,
    36,
    14,
  );
  gPelvis.add(pelvis, ureter);

  // Renal artery & vein entering the hilum with gentle pulse
  const artery = makeTube(
    [
      [-1.55, 0.28, 0.18],
      [-0.95, 0.22, 0.16],
      [-0.45, 0.14, 0.12],
    ],
    0.068,
    mArtery,
    28,
    12,
  );
  const vein = makeTube(
    [
      [-1.55, -0.08, -0.06],
      [-0.95, -0.06, -0.05],
      [-0.44, -0.04, -0.04],
    ],
    0.078,
    mVein,
    28,
    12,
  );
  gVessels.userData.partId = 'artery';
  gVessels.add(tagPart(artery, 'artery'), tagPart(vein, 'artery'));

  ctx.dynamicHooks.push((t) => {
    const s = 1 + Math.sin(t * 2.6) * 0.045;
    artery.scale.set(1, s, s);
  });
}

function buildHighEye(ctx: BuildContext, scene: Model3DScene) {
  const exp = scene.layerExplode ?? {};
  const gSclera = addLayerGroup(ctx, 'sclera', exp.sclera ?? [0, 0.3, 0]);
  const gOptics = addLayerGroup(ctx, 'optics', exp.optics ?? [0, 0, 0.7]);
  const gRetina = addLayerGroup(ctx, 'retina', exp.retina ?? [0, 0, -0.65]);

  const mSclera = regMat(ctx, pbr('#f8fafc', { opacity: 0.32, roughness: 0.18, clearcoat: 0.8 }));
  const mCornea = regMat(ctx, pbr('#e0f2fe', { opacity: 0.28, roughness: 0.06, clearcoat: 1.0 }));
  const mIris = regMat(ctx, pbr('#0284c7', { roughness: 0.32, clearcoat: 0.45 }));
  const mPupil = regMat(ctx, pbr('#090d16', { roughness: 0.15 }));
  const mLens = regMat(ctx, pbr('#a5f3fc', { opacity: 0.84, roughness: 0.08, clearcoat: 0.95 }));
  const mVitreous = regMat(ctx, pbr('#38bdf8', { opacity: 0.16, roughness: 0.12 }));
  const mRetina = regMat(ctx, pbr('#fb7185', { roughness: 0.42, clearcoat: 0.25, side: THREE.DoubleSide }));
  const mFovea = regMat(ctx, pbr('#facc15', { roughness: 0.35 }));
  const mNerve = regMat(ctx, pbr('#facc15', { roughness: 0.38, clearcoat: 0.3 }));

  // Outer sclera globe & anterior transparent cornea dome
  const sclera = tagPart(new THREE.Mesh(new THREE.SphereGeometry(1.06, 36, 28), mSclera), 'sclera');
  const cornea = tagPart(new THREE.Mesh(new THREE.SphereGeometry(0.48, 28, 22), mCornea), 'cornea');
  cornea.position.set(0, 0, 0.92);
  cornea.scale.set(1, 1, 0.62);
  gSclera.add(sclera, cornea);

  // Optical apparatus: Iris torus ring, dark pupil & accommodating biconvex lens
  const irisRing = tagPart(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.12, 18, 40), mIris), 'cornea');
  irisRing.position.set(0, 0, 0.86);
  irisRing.scale.set(1, 1, 0.28);
  const pupil = tagPart(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 28), mPupil), 'cornea');
  pupil.rotation.x = Math.PI / 2;
  pupil.position.set(0, 0, 0.865);
  const lens = tagPart(new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 22), mLens), 'lens');
  lens.position.set(0, 0, 0.6);
  lens.scale.set(1, 1, 0.52);
  gOptics.add(irisRing, pupil, lens);

  // Inner vitreous humor, hemispherical retina lining, macula & optic nerve
  const vitreous = tagPart(new THREE.Mesh(new THREE.SphereGeometry(0.86, 28, 22), mVitreous), 'retina');
  vitreous.position.set(0, 0, -0.04);
  const retinaCup = tagPart(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 36, 24, 0, Math.PI * 2, 0.32 * Math.PI, 0.68 * Math.PI),
      mRetina,
    ),
    'retina',
  );
  retinaCup.rotation.x = Math.PI / 2;
  const fovea = tagPart(new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 14), mFovea), 'retina');
  fovea.position.set(-0.08, 0.06, -0.86);
  const nerve = tagPart(
    makeTube(
      [
        [0.2, -0.1, -0.88],
        [0.3, -0.16, -1.28],
        [0.42, -0.24, -1.68],
      ],
      0.135,
      mNerve,
      24,
      14,
    ),
    'nerve',
  );
  gRetina.add(vitreous, retinaCup, fovea, nerve);

  ctx.dynamicHooks.push((t) => {
    const k = 1 + Math.sin(t * 1.5) * 0.1;
    lens.scale.set(1, 1, 0.52 * k);
  });
}

function makeGearMesh(radius: number, teeth: number, thickness: number, boreRadius: number, mat: THREE.Material): THREE.Group {
  const gear = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, Math.max(20, teeth * 2)), mat);
  body.rotation.x = Math.PI / 2;
  gear.add(body);
  if (boreRadius > 0) {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(boreRadius, boreRadius, thickness * 1.18, 18), mat);
    hub.rotation.x = Math.PI / 2;
    gear.add(hub);
  }
  const toothH = radius * 0.22;
  const toothW = (Math.PI * 2 * radius) / (teeth * 2.25);
  const toothGeom = new THREE.BoxGeometry(toothW, toothH, thickness * 0.92);
  for (let i = 0; i < teeth; i++) {
    const a = (Math.PI * 2 * i) / teeth;
    const tooth = new THREE.Mesh(toothGeom, mat);
    tooth.position.set(Math.cos(a) * (radius + toothH * 0.42), Math.sin(a) * (radius + toothH * 0.42), 0);
    tooth.rotation.z = a - Math.PI / 2;
    gear.add(tooth);
  }
  return gear;
}

function buildHighGearbox(ctx: BuildContext, scene: Model3DScene) {
  const exp = scene.layerExplode ?? {};
  const gSun = addLayerGroup(ctx, 'sun', exp.sun ?? [0, 0, 0.5]);
  const gPlanets = addLayerGroup(ctx, 'planets', exp.planets ?? [0, 0, 0.1]);
  const gRing = addLayerGroup(ctx, 'ring', exp.ring ?? [0, 0, -0.5]);

  const mSun = regMat(ctx, pbr('#f59e0b', { metalness: 0.72, roughness: 0.25, clearcoat: 0.35 }));
  const mPlanet = regMat(ctx, pbr('#38bdf8', { metalness: 0.68, roughness: 0.28, clearcoat: 0.3 }));
  const mCarrier = regMat(ctx, pbr('#94a3b8', { metalness: 0.78, roughness: 0.26 }));
  const mRing = regMat(ctx, pbr('#6366f1', { metalness: 0.68, roughness: 0.28, clearcoat: 0.3 }));

  const sunGear = makeGearMesh(0.42, 12, 0.26, 0.14, mSun);
  gSun.add(sunGear);

  const carrier = new THREE.Group();
  const planetGears: THREE.Group[] = [];
  for (let p = 0; p < 3; p++) {
    const a = (Math.PI * 2 * p) / 3;
    const cx = Math.cos(a) * 0.8;
    const cy = Math.sin(a) * 0.8;
    const pGear = makeGearMesh(0.27, 8, 0.22, 0.08, mPlanet);
    pGear.position.set(cx, cy, 0);
    carrier.add(pGear);
    planetGears.push(pGear);

    const arm = makeCylinderBetween([0, 0, 0.22], [cx, cy, 0.22], 0.045, mCarrier, 12);
    if (arm) carrier.add(arm);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 14), mCarrier);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(cx, cy, 0.08);
    carrier.add(pin);
  }
  const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 18), mCarrier);
  centerHub.rotation.x = Math.PI / 2;
  centerHub.position.set(0, 0, 0.12);
  carrier.add(centerHub);
  gPlanets.add(carrier);

  // Outer hollow ring gear with inward-facing teeth
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.14, 18, 48), mRing);
  outerRing.scale.set(1, 1, 0.9);
  gRing.add(outerRing);
  const rToothGeom = new THREE.BoxGeometry(0.08, 0.12, 0.22);
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * 2 * i) / 24;
    const rt = new THREE.Mesh(rToothGeom, mRing);
    rt.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0);
    rt.rotation.z = a - Math.PI / 2;
    gRing.add(rt);
  }

  ctx.dynamicHooks.push((t) => {
    sunGear.rotation.z = t * 1.65;
    carrier.rotation.z = t * 0.52;
    for (const pg of planetGears) pg.rotation.z = -t * 1.13;
  });
}

/** Converts any generic Primitive3D scene (e.g., molecules, crystals, geometry, or imported PDB/XYZ/OBJ) into Three.js meshes. */
function buildFromScenePrimitives(ctx: BuildContext, scene: Model3DScene, isMolecular: boolean) {
  const exp = scene.layerExplode ?? {};
  const byLayer = new Map<string, THREE.Group>();
  const layerOf = (key?: string) => {
    const lk = key ?? 'base';
    let grp = byLayer.get(lk);
    if (!grp) {
      grp = addLayerGroup(ctx, lk, exp[lk] ?? [0, 0, 0]);
      byLayer.set(lk, grp);
    }
    return grp;
  };

  const matCache = new Map<string, THREE.Material>();
  const getMat = (color: string, alpha = 1, glow = false) => {
    const key = `${color}_${alpha.toFixed(2)}_${glow ? 1 : 0}`;
    const hit = matCache.get(key);
    if (hit) return hit;
    const mat = regMat(
      ctx,
      pbr(color, {
        opacity: alpha,
        roughness: alpha < 0.9 ? 0.16 : 0.3,
        clearcoat: alpha < 0.9 ? 0.85 : 0.4,
        ...(glow ? { emissive: color, emissiveIntensity: 0.48 } : {}),
      }),
    );
    matCache.set(key, mat);
    return mat;
  };

  for (const pr of scene.primitives) {
    const pTag = pr.partId ?? pr.layer ?? 'base';
    const grp = layerOf(pr.layer ?? pr.partId);
    if (pr.kind === 'sphere') {
      const m = tagPart(
        new THREE.Mesh(
          new THREE.SphereGeometry(pr.r, pr.r > 0.35 ? 36 : 24, pr.r > 0.35 ? 26 : 18),
          getMat(pr.color, pr.alpha ?? 1, pr.glow),
        ),
        pTag,
      );
      m.position.set(...pr.pos);
      if (isMolecular && (pr.alpha ?? 1) > 0.8) {
        ctx.atomMeshes.push({ mesh: m, baseR: 1 });
      }
      grp.add(m);
      if (pr.ring) {
        const ring = tagPart(
          new THREE.Mesh(
            new THREE.RingGeometry(pr.ring.rInner, pr.ring.rOuter, 48),
            getMat(pr.ring.color, 0.72),
          ),
          pTag,
        );
        ring.position.set(...pr.pos);
        ring.rotation.x = Math.PI / 2 - pr.ring.tilt;
        grp.add(ring);
      }
    } else if (pr.kind === 'bond') {
      const mat = getMat(pr.color, pr.alpha ?? 1);
      if (pr.double) {
        const va = new THREE.Vector3(...pr.a);
        const vb = new THREE.Vector3(...pr.b);
        const d = new THREE.Vector3().subVectors(vb, va).normalize();
        const perp = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 0, 1));
        if (perp.length() < 0.01) perp.crossVectors(d, new THREE.Vector3(0, 1, 0));
        perp.normalize().multiplyScalar(pr.radius * 1.15);
        for (const sgn of [-1, 1]) {
          const p1: Vec3 = [va.x + perp.x * sgn, va.y + perp.y * sgn, va.z + perp.z * sgn];
          const p2: Vec3 = [vb.x + perp.x * sgn, vb.y + perp.y * sgn, vb.z + perp.z * sgn];
          const c = makeCylinderBetween(p1, p2, pr.radius * 0.72, mat, 12);
          if (c) {
            tagPart(c, pTag);
            grp.add(c);
            if (isMolecular) ctx.bondMeshes.push(c);
          }
        }
      } else {
        const c = makeCylinderBetween(pr.a, pr.b, pr.radius, mat, 14);
        if (c) {
          tagPart(c, pTag);
          grp.add(c);
          if (isMolecular) ctx.bondMeshes.push(c);
        }
      }
    } else if (pr.kind === 'curve' && pr.pts.length >= 2) {
      const mat = getMat(pr.color, pr.alpha ?? 1, false);
      const tube = tagPart(makeTube(pr.pts, Math.max(0.012, pr.width * 0.008), mat, Math.min(64, pr.pts.length * 2), 10), pTag);
      grp.add(tube);
    } else if (pr.kind === 'face' && pr.pts.length >= 3) {
      const positions: number[] = [];
      for (let k = 1; k < pr.pts.length - 1; k++) {
        positions.push(...pr.pts[0], ...pr.pts[k], ...pr.pts[k + 1]);
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.computeVertexNormals();
      const mat = regMat(
        ctx,
        pbr(pr.fill, { opacity: pr.alpha ?? 0.65, roughness: 0.25, clearcoat: 0.6, side: THREE.DoubleSide }),
      );
      const mesh = tagPart(new THREE.Mesh(geom, mat), pTag);
      grp.add(mesh);
      if (pr.stroke) {
        const edgeMat = new THREE.LineBasicMaterial({ color: pr.stroke, transparent: true, opacity: 0.75 });
        const linePts = [...pr.pts, pr.pts[0]].map((p) => new THREE.Vector3(...p));
        const lineGeom = new THREE.BufferGeometry().setFromPoints(linePts);
        grp.add(new THREE.Line(lineGeom, edgeMat));
      }
    }
  }
}

// ---------- Universal Custom File Importer (.glb/.gltf/.stl/.obj/.pdb/.xyz) ----------

export async function loadCustom3DFile(
  file: File,
): Promise<{ name: string; group: THREE.Group; hotspots: Hotspot3D[] }> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.glb') || lower.endsWith('.gltf')) {
    const loader = new GLTFLoader();
    const buf = await file.arrayBuffer();
    const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
      loader.parse(buf, '', resolve, reject);
    });
    const wrapper = normalizeImportedGroup(gltf.scene);
    const meshCount = countMeshes(wrapper);
    return {
      name: file.name,
      group: wrapper,
      hotspots: [
        {
          id: 'gltf',
          label: `3D-Modell (${meshCount} Mesh-Teile)`,
          note: `${file.name} — direkt lokal als glTF/GLB mit Three.js PBR gerendert.`,
          pos: [0, 0, 0],
          color: '#38bdf8',
        },
      ],
    };
  }

  if (lower.endsWith('.stl')) {
    const loader = new STLLoader();
    const buf = await file.arrayBuffer();
    const geom = loader.parse(buf);
    geom.computeVertexNormals();
    const mat = pbr('#38bdf8', { roughness: 0.28, metalness: 0.15, clearcoat: 0.45, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geom, mat);
    const holder = new THREE.Group();
    holder.add(mesh);
    const wrapper = normalizeImportedGroup(holder);
    const tris = Math.round((geom.attributes.position?.count ?? 0) / 3);
    return {
      name: file.name,
      group: wrapper,
      hotspots: [
        {
          id: 'stl',
          label: `STL-Geometrie (~${tris.toLocaleString('de-DE')} Dreiecke)`,
          note: `${file.name} — als 3D-Druck-/CAD-Mesh lokal gerendert.`,
          pos: [0, 0, 0],
          color: '#38bdf8',
        },
      ],
    };
  }

  // Fallback to pure .obj / .pdb / .xyz parser
  const text = await file.text();
  const scene = parseCustom3DFile(file.name, text);
  const grp = new THREE.Group();
  const tmpCtx: BuildContext = {
    root: grp,
    layers: [],
    materials: [],
    dynamicHooks: [],
    clipPlane: new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100),
    clipTargets: [],
    spaceFilling: false,
    atomMeshes: [],
    bondMeshes: [],
  };
  buildFromScenePrimitives(tmpCtx, scene, lower.endsWith('.pdb') || lower.endsWith('.xyz'));
  return { name: file.name, group: grp, hotspots: scene.hotspots };
}

function countMeshes(obj: THREE.Object3D): number {
  let n = 0;
  obj.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) n++;
  });
  return n;
}

function normalizeImportedGroup(rawGroup: THREE.Group): THREE.Group {
  const box = new THREE.Box3().setFromObject(rawGroup);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = 3.1 / maxDim;
  rawGroup.position.sub(center);
  const outer = new THREE.Group();
  outer.scale.setScalar(scale);
  outer.add(rawGroup);
  return outer;
}

// ---------- Main ThreeStudioEngine ----------

export class ThreeStudioEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private root: THREE.Group;
  private clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 2.5);
  private layers: LayerEntry[] = [];
  private materials: MaterialMeta[] = [];
  private dynamicHooks: DynamicHook[] = [];
  private atomMeshes: { mesh: THREE.Mesh; baseR: number }[] = [];
  private bondMeshes: THREE.Object3D[] = [];
  private currentHotspots: Hotspot3D[] = [];
  private lastProjected: ProjectedHotspot[] = [];
  private currentModelKey = '';
  private currentCustomId = '';
  private targetCameraLook: THREE.Vector3 | null = null;
  private raycaster = new THREE.Raycaster();
  private highlightBeacon: THREE.Mesh;
  private highlightBeaconMat: THREE.MeshBasicMaterial;
  private highlightActive = false;
  private xrayActive = false;
  private raf = 0;
  private disposed = false;
  private dirty = true;
  private autoSpin = false;
  private controlsActive = false;
  private cachedW = 600;
  private cachedH = 380;
  private resizeObserver: ResizeObserver | null = null;
  private lastCamPos = new THREE.Vector3();
  private lastCamTarget = new THREE.Vector3();
  private startMs = performance.now();
  private reducedMotion =
    typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  private onHotspotsProjected?: (spots: ProjectedHotspot[], width?: number, height?: number) => void;

  static create(
    host: HTMLElement,
    onHotspotsProjected?: (spots: ProjectedHotspot[], width?: number, height?: number) => void,
  ): ThreeStudioEngine | null {
    try {
      return new ThreeStudioEngine(host, onHotspotsProjected);
    } catch {
      return null;
    }
  }

  private constructor(host: HTMLElement, onHotspotsProjected?: (spots: ProjectedHotspot[], width?: number, height?: number) => void) {
    this.onHotspotsProjected = onHotspotsProjected;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.localClippingEnabled = true;
    this.renderer.domElement.className = 'm3d-canvas m3d-gl-canvas';
    host.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = new RoomEnvironment();
    this.envRT = this.pmrem.fromScene(env, 0.04);
    env.dispose();
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.72;

    const rect = host.getBoundingClientRect();
    this.cachedW = Math.max(240, Math.round(rect.width || 600));
    this.cachedH = Math.max(220, Math.round(rect.height || 380));
    this.camera = new THREE.PerspectiveCamera(40, this.cachedW / this.cachedH, 0.1, 100);
    this.camera.position.set(0, 0.5, 5.4);
    this.renderer.setSize(this.cachedW, this.cachedH, false);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        const rw = Math.max(240, Math.round(entry.contentRect.width || 600));
        const rh = Math.max(220, Math.round(entry.contentRect.height || 380));
        if (rw === this.cachedW && rh === this.cachedH) return;
        this.cachedW = rw;
        this.cachedH = rh;
        this.camera.aspect = rw / rh;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(rw, rh, false);
        this.markDirty();
      });
      this.resizeObserver.observe(host);
    }

    // 3-point key + cool fill + rim lighting
    const key = new THREE.DirectionalLight(0xfff8ed, 1.35);
    key.position.set(-4, 6, 5);
    const fill = new THREE.DirectionalLight(0xbae6fd, 0.65);
    fill.position.set(5, -2, 3);
    const rim = new THREE.DirectionalLight(0xe0f2fe, 0.75);
    rim.position.set(0, 3, -6);
    const hemi = new THREE.HemisphereLight(0xf0f9ff, 0x1e293b, 0.55);
    this.scene.add(key, fill, rim, hemi);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.highlightBeaconMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.highlightBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 18), this.highlightBeaconMat);
    this.highlightBeacon.visible = false;
    this.highlightBeacon.renderOrder = 20;
    this.scene.add(this.highlightBeacon);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableRotate = true;
    this.controls.enableZoom = true;
    this.controls.enablePan = true;
    this.controls.rotateSpeed = 0.85;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 9.5;
    this.controls.autoRotateSpeed = 0.85;
    this.controls.addEventListener('start', () => {
      this.targetCameraLook = null;
      this.controlsActive = true;
      this.markDirty();
    });
    this.controls.addEventListener('change', () => {
      this.markDirty();
    });
    this.controls.addEventListener('end', () => {
      this.controlsActive = false;
      this.markDirty();
    });

    this.markDirty();
  }

  private scheduleFrame() {
    if (this.raf || this.disposed) return;
    this.raf = requestAnimationFrame(this.tick);
  }

  private markDirty() {
    this.dirty = true;
    this.scheduleFrame();
  }

  private tick = (nowMs: number) => {
    this.raf = 0;
    if (this.disposed) return;
    const t = this.reducedMotion ? 0 : (nowMs - this.startMs) / 1000;
    const continuous =
      (this.autoSpin && !this.reducedMotion) ||
      (this.dynamicHooks.length > 0 && !this.reducedMotion) ||
      (this.highlightActive && !this.reducedMotion);

    if (this.dynamicHooks.length > 0) {
      for (const hook of this.dynamicHooks) hook(t);
    }
    if (this.highlightActive) {
      const pulse = 1 + Math.sin(t * 7.5) * 0.24;
      this.highlightBeacon.scale.setScalar(pulse);
      this.highlightBeaconMat.opacity = 0.28 + Math.sin(t * 7.5) * 0.16;
    }
    if (this.targetCameraLook) {
      this.controls.target.lerp(this.targetCameraLook, 0.1);
      if (this.controls.target.distanceTo(this.targetCameraLook) < 0.01) {
        this.controls.target.copy(this.targetCameraLook);
        this.targetCameraLook = null;
      }
      this.dirty = true;
    }

    this.lastCamPos.copy(this.camera.position);
    this.lastCamTarget.copy(this.controls.target);
    const prevZoom = this.camera.zoom;

    this.controls.update();

    const camMoved =
      this.lastCamPos.distanceToSquared(this.camera.position) > 1e-8 ||
      this.lastCamTarget.distanceToSquared(this.controls.target) > 1e-8 ||
      Math.abs(prevZoom - this.camera.zoom) > 1e-6;

    if (this.dirty || continuous || camMoved || this.controlsActive || this.targetCameraLook) {
      this.dirty = false;
      this.renderer.render(this.scene, this.camera);
      if (this.onHotspotsProjected) {
        this.projectHotspots(this.cachedW, this.cachedH);
      }
    }

    if (continuous || camMoved || this.controlsActive || this.targetCameraLook || this.dirty) {
      this.scheduleFrame();
    }
  };

  get domElement(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  zoomBy(scaleFactor: number) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.multiplyScalar(scaleFactor);
    const dist = THREE.MathUtils.clamp(offset.length(), 2.4, 9.5);
    offset.setLength(dist);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
    this.markDirty();
  }

  resetCamera(defaultRot: [number, number] = [0.28, 0.5]) {
    const dist = 5.4;
    const rx = defaultRot[0];
    const ry = defaultRot[1];
    this.targetCameraLook = null;
    this.controls.target.set(0, 0, 0);
    this.camera.position.set(
      Math.sin(ry) * Math.cos(rx) * dist,
      Math.sin(rx) * dist + 0.15,
      Math.cos(ry) * Math.cos(rx) * dist,
    );
    this.controls.update();
    this.markDirty();
  }

  focusHotspot(pos: Vec3) {
    this.targetCameraLook = new THREE.Vector3(pos[0] * 0.42, pos[1] * 0.42, pos[2] * 0.42);
    this.markDirty();
  }

  /** Resolves a clicked 3D mesh's raw partId (e.g. "planet-0", "ureter", "iris") to a matching hotspot id if present. */
  private resolveHotspotId(rawPartId: string, hitWorld: THREE.Vector3): string | null {
    const spots = this.currentHotspots;
    const direct = spots.find((h) => h.id === rawPartId);
    if (direct) return direct.id;

    const aliases: Record<string, string> = {
      'sun-tooth': 'sun',
      ureter: 'pelvis',
      vein: 'artery',
      vessels: 'artery',
      iris: 'cornea',
      pupil: 'cornea',
      vitreous: 'retina',
      stem: 'cerebellum',
      field: 'lorentz',
      axis: 'core',
    };
    const mapped = rawPartId.startsWith('planet-') || rawPartId.startsWith('arm-') ? 'planets' : aliases[rawPartId];
    if (mapped && spots.some((h) => h.id === mapped)) return mapped;

    // Fallback: closest visible hotspot in 3D world space (within generous 1.35 unit radius)
    let bestId: string | null = null;
    let bestDist = 1.35;
    const v = new THREE.Vector3();
    for (const hs of spots) {
      const layer = this.layers.find((l) => l.layerKey === (hs.layer ?? hs.id));
      if (layer && !layer.group.visible) continue;
      v.set(hs.pos[0], hs.pos[1], hs.pos[2]);
      if (layer) v.add(layer.group.position);
      v.applyMatrix4(this.root.matrixWorld);
      const d = v.distanceTo(hitWorld);
      if (d < bestDist) {
        bestDist = d;
        bestId = hs.id;
      }
    }
    return bestId;
  }

  /** Checks whether an object and all its ancestors up to root are visible. */
  private isObjectVisible(obj: THREE.Object3D): boolean {
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }

  /** Finds the nearest userData.partId walking up from a hit mesh. */
  private findPartIdOnObject(obj: THREE.Object3D): string | null {
    let cur: THREE.Object3D | null = obj;
    while (cur && cur !== this.scene) {
      if (typeof cur.userData?.partId === 'string' && cur.userData.partId) {
        return cur.userData.partId as string;
      }
      cur = cur.parent;
    }
    return null;
  }

  /**
   * Raycasts a screen pointer click directly against 3D meshes in the scene (respecting hidden layers,
   * live cross-section clipping plane, and X-Ray pass-through), falling back to 2D projected hotspots.
   */
  raycastPart(clientX: number, clientY: number): RaycastPartHit | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return null;
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    const ndc = new THREE.Vector2((mx / rect.width) * 2 - 1, -(my / rect.height) * 2 + 1);

    this.root.updateMatrixWorld(true);
    this.camera.updateMatrixWorld(true);
    this.raycaster.setFromCamera(ndc, this.camera);

    const hits = this.raycaster.intersectObjects(this.root.children, true);
    const validHits = hits.filter((hit) => {
      const mesh = hit.object as THREE.Mesh;
      if (!mesh.isMesh || !this.isObjectVisible(mesh)) return false;
      const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      if (mat && (mat as THREE.MeshBasicMaterial).wireframe) return false;
      if (this.renderer.localClippingEnabled && this.clipPlane.distanceToPoint(hit.point) < -1e-3) {
        return false;
      }
      return true;
    });

    if (validHits.length > 0) {
      // In X-Ray mode, prefer hitting an inner solid/non-shell mesh behind a translucent shell
      let chosen = validHits[0];
      if (this.xrayActive && validHits.length > 1) {
        const inner = validHits.find((h) => {
          const m = (h.object as THREE.Mesh).material;
          const mat = (Array.isArray(m) ? m[0] : m) as THREE.MeshPhysicalMaterial | undefined;
          const pId = this.findPartIdOnObject(h.object);
          const isShell = pId === 'sclera' || pId === 'membrane' || pId === 'crust' || pId === 'cortex';
          return !isShell && (!mat || mat.opacity > 0.15);
        });
        if (inner) chosen = inner;
      }
      const rawPart = this.findPartIdOnObject(chosen.object) ?? 'base';
      const hotspotId = this.resolveHotspotId(rawPart, chosen.point);
      return {
        partId: hotspotId ?? rawPart,
        hotspotId,
        point: [chosen.point.x, chosen.point.y, chosen.point.z],
      };
    }

    // Fallback: 2D projected hotspot proximity (for thin tubes / small planets)
    let bestSpot: ProjectedHotspot | null = null;
    let bestD = 28;
    for (const s of this.lastProjected) {
      if (!s.visible) continue;
      const d = Math.hypot(s.x - mx, s.y - my);
      if (d < bestD) {
        bestD = d;
        bestSpot = s;
      }
    }
    if (bestSpot) {
      return { partId: bestSpot.id, hotspotId: bestSpot.id, point: bestSpot.pos };
    }
    return null;
  }

  private clearRoot() {
    this.root.rotation.set(0, 0, 0);
    for (const m of this.materials) {
      const mm = m.mat as THREE.MeshPhysicalMaterial;
      mm.map?.dispose();
      mm.dispose();
    }
    this.root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
    });
    this.root.clear();
    this.layers = [];
    this.materials = [];
    this.dynamicHooks = [];
    this.atomMeshes = [];
    this.bondMeshes = [];
  }

  updateState(st: ThreeViewState) {
    this.autoSpin = st.autoSpin;
    this.controls.autoRotate = st.autoSpin && !this.reducedMotion;
    const modelKey = st.custom ? `custom:${st.custom.id}` : `${st.modelId}:${st.variantId ?? ''}`;

    if (modelKey !== this.currentModelKey || (st.custom && st.custom.id !== this.currentCustomId)) {
      this.clearRoot();
      this.currentModelKey = modelKey;
      this.currentCustomId = st.custom?.id ?? '';

      if (st.custom) {
        const clone = st.custom.group.clone(true);
        clone.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh && m.material) {
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            for (const mat of mats) {
              mat.clippingPlanes = [this.clipPlane];
              this.materials.push({
                mat,
                baseOpacity: mat.opacity ?? 1,
                baseTransparent: !!mat.transparent,
                baseDepthWrite: mat.depthWrite ?? true,
                baseEmissiveHex: (mat as THREE.MeshStandardMaterial).emissive?.getHex() ?? 0x000000,
                baseEmissiveIntensity: (mat as THREE.MeshStandardMaterial).emissiveIntensity ?? 0,
              });
            }
          }
        });
        this.root.add(clone);
        this.layers = [{ group: clone, layerKey: 'custom', explodeDir: [0, 0, 0] }];
        this.currentHotspots = st.custom.hotspots;
        this.resetCamera([0.32, 0.55]);
      } else {
        const def = findModel3D(st.modelId) ?? MODELS_3D[0];
        const staticScene = def.build(0, st.variantId);
        this.currentHotspots = staticScene.hotspots;

        const ctx: BuildContext = {
          root: this.root,
          layers: [],
          materials: [],
          dynamicHooks: [],
          clipPlane: this.clipPlane,
          clipTargets: [],
          spaceFilling: st.spaceFilling,
          atomMeshes: [],
          bondMeshes: [],
        };

        switch (def.id) {
          case 'heart':
            buildHighHeart(ctx, staticScene);
            break;
          case 'brain':
            buildHighBrain(ctx, staticScene);
            break;
          case 'cell':
            buildHighCell(ctx, staticScene);
            break;
          case 'motor':
            buildHighMotor(ctx, staticScene);
            break;
          case 'earth':
            buildHighEarth(ctx, staticScene);
            break;
          case 'solar':
            buildHighSolar(ctx);
            break;
          case 'dna':
            buildHighDna(ctx, staticScene);
            break;
          case 'atom':
            buildHighAtom(ctx, staticScene, st.variantId);
            break;
          case 'surfaces':
            buildHighSurface(ctx, st.variantId);
            break;
          case 'kidney':
            buildHighKidney(ctx, staticScene);
            break;
          case 'eye':
            buildHighEye(ctx, staticScene);
            break;
          case 'gearbox':
            buildHighGearbox(ctx, staticScene);
            break;
          default:
            buildFromScenePrimitives(ctx, staticScene, def.id === 'molecules' || def.id === 'crystal');
            break;
        }
        this.layers = ctx.layers;
        this.materials = ctx.materials;
        this.dynamicHooks = ctx.dynamicHooks;
        this.atomMeshes = ctx.atomMeshes;
        this.bondMeshes = ctx.bondMeshes;
        this.resetCamera(def.defaultRot);
      }
    }

    // Apply layer visibility + explosion offset
    for (const l of this.layers) {
      l.group.visible = !st.hiddenLayers.has(l.layerKey);
      l.group.position.set(
        l.explodeDir[0] * st.explode,
        l.explodeDir[1] * st.explode,
        l.explodeDir[2] * st.explode,
      );
    }

    this.xrayActive = st.xray;

    // Collect materials belonging to highlighted partId (for 3D-Chirurg green/red emissive feedback)
    const highlightedMats = new Set<THREE.Material>();
    if (st.highlightPart?.partId) {
      const targetId = st.highlightPart.partId;
      this.root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        const pId = this.findPartIdOnObject(mesh);
        if (pId === targetId) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mt of mats) highlightedMats.add(mt);
        }
      });
    }

    const hiHex =
      st.highlightPart?.tone === 'ok'
        ? 0x22c55e
        : st.highlightPart?.tone === 'bad'
          ? 0xef4444
          : 0x38bdf8;

    // Apply X-Ray translucency, 3D-Chirurg glow highlight & Space-Filling (Kalotten) mode
    for (const meta of this.materials) {
      if (meta.isWire) continue;
      const m = meta.mat as THREE.MeshPhysicalMaterial;
      const prevTransparent = m.transparent;
      const isHi = highlightedMats.has(meta.mat);
      if (st.xray && meta.baseOpacity > 0.45 && !isHi) {
        m.transparent = true;
        m.opacity = 0.24;
        m.depthWrite = false;
        if (m.emissive) m.emissive.setHex(meta.baseEmissiveHex);
        m.emissiveIntensity = Math.max(meta.baseEmissiveIntensity, 0.22);
      } else {
        m.transparent = meta.baseTransparent;
        m.opacity = meta.baseOpacity;
        m.depthWrite = meta.baseDepthWrite;
        if (m.emissive) {
          m.emissive.setHex(isHi ? hiHex : meta.baseEmissiveHex);
        }
        m.emissiveIntensity = isHi ? 0.88 : meta.baseEmissiveIntensity;
      }
      if (m.transparent !== prevTransparent) {
        m.needsUpdate = true;
      }
    }

    // Position pulsing 3D glow beacon at highlighted hotspot (works even when materials are shared)
    if (st.highlightPart?.partId) {
      const hs = this.currentHotspots.find((h) => h.id === st.highlightPart!.partId);
      if (hs) {
        const layer = this.layers.find((l) => l.layerKey === (hs.layer ?? hs.id));
        const pos = new THREE.Vector3(hs.pos[0], hs.pos[1], hs.pos[2]);
        if (layer) pos.add(layer.group.position);
        this.root.updateMatrixWorld(true);
        pos.applyMatrix4(this.root.matrixWorld);
        this.highlightBeacon.position.copy(pos);
        this.highlightBeaconMat.color.setHex(hiHex);
        this.highlightBeacon.visible = true;
        this.highlightActive = true;
      } else {
        this.highlightBeacon.visible = false;
        this.highlightActive = false;
      }
    } else {
      this.highlightBeacon.visible = false;
      this.highlightActive = false;
    }

    for (const am of this.atomMeshes) {
      am.mesh.scale.setScalar(st.spaceFilling ? 1.85 : am.baseR);
    }
    for (const bm of this.bondMeshes) {
      bm.visible = !st.spaceFilling;
    }

    // Clipping plane cross-section
    if (st.clip > 0.01) {
      this.clipPlane.constant = THREE.MathUtils.lerp(1.9, -1.6, st.clip);
      this.renderer.localClippingEnabled = true;
    } else {
      this.clipPlane.constant = 100;
      this.renderer.localClippingEnabled = false;
    }
    this.markDirty();
  }

  private projectHotspots(w: number, h: number) {
    if (!this.onHotspotsProjected) return;
    const out: ProjectedHotspot[] = [];
    const vec = new THREE.Vector3();
    for (const hs of this.currentHotspots) {
      const layer = this.layers.find((l) => l.layerKey === (hs.layer ?? hs.id));
      if (layer && !layer.group.visible) continue;
      vec.set(hs.pos[0], hs.pos[1], hs.pos[2]);
      if (layer) vec.add(layer.group.position);
      vec.applyMatrix4(this.root.matrixWorld);
      vec.project(this.camera);
      const visible = vec.z >= -1 && vec.z <= 1;
      out.push({
        ...hs,
        x: (vec.x * 0.5 + 0.5) * w,
        y: (-vec.y * 0.5 + 0.5) * h,
        visible,
      });
    }
    this.lastProjected = out;
    this.onHotspotsProjected(out, w, h);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.clearRoot();
    this.highlightBeacon.geometry.dispose();
    this.highlightBeaconMat.dispose();
    this.controls.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
