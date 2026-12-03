/**
 * Composite 3D Island Dioramas, Game-Synced Landmarks, & Explorer Wonder Bunny Builder
 * Mirrors the exact 5 worlds & featured mini-games from Wonder World Kids Learning.
 */

import * as THREE from 'three';
import {
  BunnyCreationType,
  BunnyNpcId,
  BunnyNpcMeta,
  ShopkeeperId,
  ShopkeeperMeta,
} from '../data/bunnySandboxState';

export interface IslandLandmarkPortal {
  gameId: string;
  title: string;
  worldId: string;
  localOffset: [number, number, number];
  ringColorHex: string;
}

export interface CollectibleStarRef {
  id: string;
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
  collected: boolean;
  worldId: string;
}

export interface IslandGroupResult {
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  stars: THREE.Mesh[];
  portalRings: THREE.Mesh[];
  animate: (elapsed: number) => void;
}

export interface WonderBunnyRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftEar: THREE.Group;
  rightEar: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftFoot: THREE.Mesh;
  rightFoot: THREE.Mesh;
  shadowBlob: THREE.Mesh;
}

export function createStarShape(outerR: number, innerR: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function createGearShape(outerR: number, innerR: number, teeth = 10): THREE.Shape {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / (teeth * 2);
  for (let i = 0; i < teeth * 2; i++) {
    const a1 = i * step;
    const a2 = (i + 0.55) * step;
    const r = i % 2 === 0 ? outerR : innerR;
    const x1 = Math.cos(a1) * r;
    const y1 = Math.sin(a1) * r;
    const x2 = Math.cos(a2) * r;
    const y2 = Math.sin(a2) * r;
    if (i === 0) shape.moveTo(x1, y1);
    else shape.lineTo(x1, y1);
    shape.lineTo(x2, y2);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR * 0.42, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

export function createLetterBlockTexture(
  glyph: string,
  bgHex: string,
  borderHex: string,
  maxAniso: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 22;
    ctx.strokeRect(16, 16, 224, 224);
    ctx.fillStyle = '#0F294A';
    ctx.font = 'bold 148px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, 128, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createClockDialTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 14;
    ctx.stroke();

    ctx.fillStyle = '#0F294A';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90, i % 3 === 0 ? 8 : 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Clock hands (10:10 happy smile)
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(84, 92);
    ctx.stroke();

    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(186, 86);
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(128, 128, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createPixelArtTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(0, 0, 256, 256);
    const palette = ['#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#F43F5E'];
    const size = 32;
    for (let r = 1; r < 7; r++) {
      for (let c = 1; c < 7; c++) {
        ctx.fillStyle = palette[(r * 3 + c * 2) % palette.length];
        ctx.fillRect(c * size + 2, r * size + 2, size - 4, size - 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createGlobeTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const ocean = ctx.createLinearGradient(0, 0, 0, 256);
    ocean.addColorStop(0, '#38BDF8');
    ocean.addColorStop(0.5, '#0284C7');
    ocean.addColorStop(1, '#0369A1');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#22C55E';
    const blobs: Array<[number, number, number, number]> = [
      [105, 86, 48, 34],
      [135, 162, 28, 42],
      [258, 78, 44, 28],
      [272, 145, 36, 46],
      [352, 92, 62, 36],
      [410, 178, 34, 24],
    ];
    for (const [cx, cy, rx, ry] of blobs) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 240, 512, 16);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    for (const y of [64, 128, 192]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
    grad.addColorStop(0, 'rgba(15, 41, 74, 0.34)');
    grad.addColorStop(0.55, 'rgba(15, 41, 74, 0.14)');
    grad.addColorStop(1, 'rgba(15, 41, 74, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the articulated Explorer Wonder Bunny matching WonderBunnyCompanion.tsx
 * (white fur, pink inner ears, rosy cheeks, signature golden bow tie, explorer backpack).
 */
export function buildWonderBunnyAvatar(shadowTex: THREE.CanvasTexture): WonderBunnyRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.02 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.48, metalness: 0.05 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18, metalness: 0.15 });
  const goldBowMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.28,
    metalness: 0.55,
    emissive: 0xd97706,
    emissiveIntensity: 0.18,
  });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.55 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.5 });

  // Torso + Explorer Vest
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.24, 6, 14), furMat);
  torso.position.y = 0.48;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.265, 0.26, 16), vestMat);
  vest.position.y = 0.46;
  vest.castShadow = true;
  bodyGroup.add(vest);

  // Cute Explorer Backpack + Gold Star Patch
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.16), packMat);
  pack.position.set(0, 0.48, -0.22);
  pack.castShadow = true;
  bodyGroup.add(pack);

  const packStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.065, 0),
    goldBowMat
  );
  packStar.position.set(0, 0.5, -0.31);
  bodyGroup.add(packStar);

  // Fluffy Cottontail
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), furMat);
  tail.position.set(0, 0.34, -0.25);
  bodyGroup.add(tail);

  // Golden Bow Tie (iconic Wonder Bunny emblem)
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), goldBowMat);
  bowCenter.position.set(0, 0.65, 0.25);
  bodyGroup.add(bowCenter);
  const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.12, 4), goldBowMat);
  bowL.rotation.z = -Math.PI / 2;
  bowL.position.set(-0.075, 0.65, 0.25);
  bodyGroup.add(bowL);
  const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.12, 4), goldBowMat);
  bowR.rotation.z = Math.PI / 2;
  bowR.position.set(0.075, 0.65, 0.25);
  bodyGroup.add(bowR);

  // Articulated Feet
  const footGeo = new THREE.CapsuleGeometry(0.085, 0.12, 4, 8);
  const leftFoot = new THREE.Mesh(footGeo, furMat);
  leftFoot.rotation.x = Math.PI / 2;
  leftFoot.position.set(-0.13, 0.1, 0.04);
  leftFoot.castShadow = true;
  bodyGroup.add(leftFoot);

  const rightFoot = new THREE.Mesh(footGeo, furMat);
  rightFoot.rotation.x = Math.PI / 2;
  rightFoot.position.set(0.13, 0.1, 0.04);
  rightFoot.castShadow = true;
  bodyGroup.add(rightFoot);

  // Articulated Arms
  const armGeo = new THREE.CapsuleGeometry(0.065, 0.18, 4, 8);
  const leftArm = new THREE.Mesh(armGeo, furMat);
  leftArm.position.set(-0.3, 0.48, 0.02);
  leftArm.rotation.z = 0.26;
  leftArm.castShadow = true;
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, furMat);
  rightArm.position.set(0.3, 0.48, 0.02);
  rightArm.rotation.z = -0.26;
  rightArm.castShadow = true;
  bodyGroup.add(rightArm);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.9, 0.02);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 16), furMat);
  head.scale.set(1.06, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Soft Cream Muzzle Pad & Expressive Eyes (White Sclera + Dark Pupil + Catchlight Sparkle)
  const muzzlePad = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.5 })
  );
  muzzlePad.scale.set(1.25, 0.85, 0.72);
  muzzlePad.position.set(0, -0.055, 0.235);
  headGroup.add(muzzlePad);

  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const side of [-1, 1]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), scleraMat);
    sclera.scale.set(0.95, 1.15, 0.55);
    sclera.position.set(side * 0.11, 0.035, 0.252);
    headGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), eyeMat);
    pupil.position.set(side * 0.11, 0.032, 0.272);
    headGroup.add(pupil);

    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), catchMat);
    catchlight.position.set(side * 0.11 + 0.012, 0.048, 0.298);
    headGroup.add(catchlight);
  }

  const cheekGeo = new THREE.SphereGeometry(0.046, 8, 8);
  const cheekL = new THREE.Mesh(cheekGeo, pinkMat);
  cheekL.position.set(-0.175, -0.045, 0.225);
  cheekL.scale.set(1, 0.7, 0.6);
  headGroup.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, pinkMat);
  cheekR.position.set(0.175, -0.045, 0.225);
  cheekR.scale.set(1, 0.7, 0.6);
  headGroup.add(cheekR);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), pinkMat);
  nose.position.set(0, -0.025, 0.292);
  headGroup.add(nose);

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.04, 0.011, 6, 12, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 })
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.07, 0.286);
  headGroup.add(smile);

  // Long Lop/Perky Bunny Ears
  const buildEar = (tiltX: number) => {
    const ear = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), furMat);
    outer.position.y = 0.22;
    outer.castShadow = true;
    ear.add(outer);

    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.24, 4, 8), pinkMat);
    inner.position.set(0, 0.21, 0.038);
    ear.add(inner);

    ear.rotation.z = tiltX;
    ear.rotation.x = -0.1;
    return ear;
  };

  const leftEar = buildEar(0.16);
  leftEar.position.set(-0.13, 0.24, -0.02);
  headGroup.add(leftEar);

  const rightEar = buildEar(-0.16);
  rightEar.position.set(0.13, 0.24, -0.02);
  headGroup.add(rightEar);

  // Soft Ground Contact Shadow under Bunny
  const shadowBlob = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 1.1),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    })
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.02;
  root.add(shadowBlob);

  return {
    root,
    bodyGroup,
    headGroup,
    leftEar,
    rightEar,
    leftArm,
    rightArm,
    leftFoot,
    rightFoot,
    shadowBlob,
  };
}

/**
 * Helper to create a glowing activity game portal plinth inside an island
 */
export function buildActivityPortal(
  colorHex: number,
  worldId: string,
  pickTargets: THREE.Object3D[]
): { portalGroup: THREE.Group; ringMesh: THREE.Mesh } {
  const portalGroup = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.08 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.14, 24), baseMat);
  base.position.y = 0.07;
  base.receiveShadow = true;
  portalGroup.add(base);

  const ringMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.35,
  });
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 12, 28), ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.16;
  portalGroup.add(ringMesh);

  // Transparent click hitbox on Layer 1
  const hitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 1.8, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitbox.position.y = 0.9;
  hitbox.layers.set(1);
  hitbox.userData.worldId = worldId;
  portalGroup.add(hitbox);
  pickTargets.push(hitbox);

  return { portalGroup, ringMesh };
}

/**
 * Shared sculptural island terrain pedestal:
 * Sandy beach ring + grass lush plateau + underwater rocky cliff base
 */
export function buildIslandTerrainBase(
  radius: number,
  plateauHeight: number,
  topColorHex: number,
  cliffColorHex: number,
  accentHex: number,
  worldId: string,
  pickTargets: THREE.Object3D[],
  shadowTex: THREE.CanvasTexture
): { terrainGroup: THREE.Group; ringMesh: THREE.Mesh } {
  const terrainGroup = new THREE.Group();

  // Underwater rocky taper down to seabed
  const cliffMat = new THREE.MeshStandardMaterial({ color: cliffColorHex, roughness: 0.88, metalness: 0.04 });
  const cliff = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.96, radius * 1.16, plateauHeight + 0.7, 36),
    cliffMat
  );
  cliff.position.y = (plateauHeight - 0.7) / 2;
  cliff.receiveShadow = true;
  cliff.castShadow = true;
  terrainGroup.add(cliff);

  // Warm Sandy Beach Rim sitting right at shoreline
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85, metalness: 0.02 });
  const beach = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.04, radius * 1.24, 0.34, 40),
    sandMat
  );
  beach.position.y = 0.08;
  beach.receiveShadow = true;
  terrainGroup.add(beach);

  // Lush Vibrant Grass Meadow Top
  const topMat = new THREE.MeshStandardMaterial({ color: topColorHex, roughness: 0.76, metalness: 0.03 });
  const meadow = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.94, radius * 0.98, 0.24, 40),
    topMat
  );
  meadow.position.y = plateauHeight - 0.06;
  meadow.receiveShadow = true;
  terrainGroup.add(meadow);

  // Center Cobblestone Welcome Plaza
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.44, radius * 0.46, 0.05, 32),
    new THREE.MeshStandardMaterial({ color: 0xfdf8ee, roughness: 0.52 })
  );
  plaza.position.y = plateauHeight + 0.05;
  plaza.receiveShadow = true;
  terrainGroup.add(plaza);

  // Glowing World Selection Beacon Ring
  const ringMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.25,
    roughness: 0.25,
    metalness: 0.35,
  });
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.45, 0.065, 14, 48), ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = plateauHeight + 0.09;
  terrainGroup.add(ringMesh);

  // Soft shore water foam ring at waterline y = 0.025
  const foamRing = new THREE.Mesh(
    new THREE.RingGeometry(radius * 1.18, radius * 1.34, 48),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  foamRing.rotation.x = -Math.PI / 2;
  foamRing.position.y = 0.025;
  terrainGroup.add(foamRing);

  // Contact shadow disc on plateau center
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 1.4, radius * 1.4),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.45 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = plateauHeight + 0.065;
  terrainGroup.add(shadowPlane);

  // Click/Hover Hitbox on Layer 1
  const hitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.05, radius * 1.15, plateauHeight + 3.2, 20),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitbox.position.y = plateauHeight + 1.1;
  hitbox.layers.set(1);
  hitbox.userData.worldId = worldId;
  terrainGroup.add(hitbox);
  pickTargets.push(hitbox);

  return { terrainGroup, ringMesh };
}

/**
 * Adds 3 Age-Band Progression Stars soaring above an island monument
 */
export function buildAgeBeaconStars(
  group: THREE.Group,
  starMat: THREE.MeshStandardMaterial,
  baseY: number
): THREE.Mesh[] {
  const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.24, 0.11, 5), {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  starGeo.center();

  const offsets: Array<[number, number, number]> = [
    [-0.78, baseY, -0.35],
    [0, baseY + 0.34, -0.5],
    [0.78, baseY, -0.35],
  ];

  return offsets.map(([x, y, z]) => {
    const star = new THREE.Mesh(starGeo, starMat.clone());
    star.position.set(x, y, z);
    star.castShadow = true;
    group.add(star);
    return star;
  });
}

// =========================================================================
// WORLD 1: MATH MAGIC VALLEY (Dino Addition, Fraction Pizza, Clockwork Owl, Abacus)
// =========================================================================
export function buildMathMagicIsland(
  center: THREE.Vector3,
  radius: number,
  plateauH: number,
  maxAniso: number,
  texturesToDispose: THREE.Texture[],
  pickTargets: THREE.Object3D[],
  shadowTex: THREE.CanvasTexture,
  starMat: THREE.MeshStandardMaterial
): IslandGroupResult {
  const { terrainGroup, ringMesh } = buildIslandTerrainBase(
    radius,
    plateauH,
    0x6ee7b7, // bright mint-emerald grass matching math valley
    0x3b82f6, // crisp sapphire cliff accent
    0x3b82f6,
    'world_math',
    pickTargets,
    shadowTex
  );
  terrainGroup.position.copy(center);

  // 1) Composite Friendly Dino (Dino Addition 🦕)
  const dinoGroup = new THREE.Group();
  dinoGroup.position.set(-1.75, plateauH + 0.05, 0.9);
  dinoGroup.rotation.y = 0.55;
  const dinoMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45, metalness: 0.05 });
  const spineMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.38 });
  const dinoBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.55, 6, 14), dinoMat);
  dinoBody.rotation.z = Math.PI / 2.2;
  dinoBody.position.y = 0.45;
  dinoBody.castShadow = true;
  dinoGroup.add(dinoBody);
  const dinoNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.72, 12), dinoMat);
  dinoNeck.position.set(0.36, 0.85, 0);
  dinoNeck.rotation.z = -0.3;
  dinoNeck.castShadow = true;
  dinoGroup.add(dinoNeck);
  const dinoHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), dinoMat);
  dinoHead.scale.set(1.25, 0.95, 0.95);
  dinoHead.position.set(0.52, 1.22, 0);
  dinoHead.castShadow = true;
  dinoGroup.add(dinoHead);
  for (let i = 0; i < 4; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 6), spineMat);
    spike.position.set(-0.22 + i * 0.18, 0.82 + i * 0.06, 0);
    dinoGroup.add(spike);
  }
  terrainGroup.add(dinoGroup);

  // 2) Wooden Counting Abacus beside center plaza
  const abacusGroup = new THREE.Group();
  abacusGroup.position.set(0, plateauH + 0.08, -1.65);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
  const frameL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 10), woodMat);
  frameL.position.set(-0.72, 0.6, 0);
  abacusGroup.add(frameL);
  const frameR = frameL.clone();
  frameR.position.set(0.72, 0.6, 0);
  abacusGroup.add(frameR);
  const frameTop = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.62, 10), woodMat);
  frameTop.rotation.z = Math.PI / 2;
  frameTop.position.set(0, 1.18, 0);
  abacusGroup.add(frameTop);

  const beadColors = [0xef4444, 0xf59e0b, 0x3b82f6];
  const animBeads: THREE.Mesh[] = [];
  for (let row = 0; row < 3; row++) {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.44, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 })
    );
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, 0.38 + row * 0.3, 0);
    abacusGroup.add(rod);
    const bMat = new THREE.MeshStandardMaterial({ color: beadColors[row], roughness: 0.25, metalness: 0.1 });
    for (let b = 0; b < 4; b++) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), bMat);
      bead.position.set(-0.42 + b * 0.28, 0.38 + row * 0.3, 0);
      bead.userData.baseX = bead.position.x;
      bead.userData.row = row;
      abacusGroup.add(bead);
      animBeads.push(bead);
    }
  }
  terrainGroup.add(abacusGroup);

  // 3) Fraction Pizza Party Pavilion (🍕)
  const pizzaGroup = new THREE.Group();
  pizzaGroup.position.set(1.8, plateauH + 0.06, 0.9);
  const crustMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 });
  const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.45 });
  const sliceTable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.65, 0.28, 20),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
  );
  sliceTable.position.y = 0.14;
  pizzaGroup.add(sliceTable);
  for (let s = 0; s < 5; s++) {
    const slice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 0.09, 6, 1, false, (s * Math.PI) / 3, Math.PI / 3.4),
      cheeseMat
    );
    slice.position.y = 0.33;
    pizzaGroup.add(slice);
  }
  const crustRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 8, 24), crustMat);
  crustRing.rotation.x = Math.PI / 2;
  crustRing.position.y = 0.34;
  pizzaGroup.add(crustRing);
  terrainGroup.add(pizzaGroup);

  // 4) Clockwork Owl Tower (🦉)
  const clockTex = createClockDialTexture(maxAniso);
  texturesToDispose.push(clockTex);
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.46, 1.55, 12),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.55 })
  );
  tower.position.set(-1.9, plateauH + 0.75, -1.4);
  tower.castShadow = true;
  terrainGroup.add(tower);
  const towerRoof = new THREE.Mesh(
    new THREE.ConeGeometry(0.48, 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 })
  );
  towerRoof.position.set(-1.9, plateauH + 1.78, -1.4);
  terrainGroup.add(towerRoof);
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 20),
    new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.35 })
  );
  dial.position.set(-1.9, plateauH + 1.15, -0.96);
  terrainGroup.add(dial);

  // 5) 1-2-3 Math Number Cubes
  ['1', '2', '3'].forEach((num, idx) => {
    const tex = createLetterBlockTexture(num, '#EFF6FF', '#3B82F6', maxAniso);
    texturesToDispose.push(tex);
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 })
    );
    cube.position.set(1.65 + (idx - 1) * 0.48, plateauH + 0.25 + (idx === 1 ? 0.36 : 0), -1.35);
    cube.rotation.y = (idx - 1) * 0.22;
    cube.castShadow = true;
    terrainGroup.add(cube);
  });

  // Portal Rings inside island
  const p1 = buildActivityPortal(0x3b82f6, 'world_math', pickTargets);
  p1.portalGroup.position.set(-1.25, plateauH + 0.04, 1.85);
  terrainGroup.add(p1.portalGroup);

  const stars = buildAgeBeaconStars(terrainGroup, starMat, plateauH + 2.45);

  return {
    group: terrainGroup,
    ringMesh,
    stars,
    portalRings: [p1.ringMesh],
    animate: (elapsed) => {
      dinoGroup.position.y = plateauH + 0.05 + Math.sin(elapsed * 2.1) * 0.04;
      animBeads.forEach((b, i) => {
        b.position.x = b.userData.baseX + Math.sin(elapsed * 1.9 + b.userData.row + i * 0.4) * 0.1;
      });
      p1.ringMesh.rotation.z = elapsed * 0.9;
    },
  };
}

// =========================================================================
// WORLD 2: ENGLISH & PHONICS JUNGLE (Word Builder Bee, ABC Blocks, Storybook Arch)
// =========================================================================
export function buildPhonicsJungleIsland(
  center: THREE.Vector3,
  radius: number,
  plateauH: number,
  maxAniso: number,
  texturesToDispose: THREE.Texture[],
  pickTargets: THREE.Object3D[],
  shadowTex: THREE.CanvasTexture,
  starMat: THREE.MeshStandardMaterial
): IslandGroupResult {
  const { terrainGroup, ringMesh } = buildIslandTerrainBase(
    radius,
    plateauH,
    0x34d399, // rich jungle green
    0x059669, // emerald rock cliff
    0x10b981,
    'world_phonics',
    pickTargets,
    shadowTex
  );
  terrainGroup.position.copy(center);

  // 1) Honeycomb Gazebo + Flying Word Builder Bee (🐝)
  const hiveMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.42, metalness: 0.15 });
  const hive = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 1.05, 6), hiveMat);
  hive.position.set(-1.5, plateauH + 0.52, -1.1);
  hive.castShadow = true;
  terrainGroup.add(hive);
  const hiveCap = new THREE.Mesh(
    new THREE.ConeGeometry(0.84, 0.62, 6),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5 })
  );
  hiveCap.position.set(-1.5, plateauH + 1.32, -1.1);
  terrainGroup.add(hiveCap);

  // Flying Composite Bee
  const beeGroup = new THREE.Group();
  beeGroup.position.set(-1.1, plateauH + 1.85, -0.3);
  const beeBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.14, 0.22, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
  );
  beeBody.rotation.z = Math.PI / 2;
  beeGroup.add(beeBody);
  const beeStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
  );
  beeStripe.rotation.z = Math.PI / 2;
  beeGroup.add(beeStripe);
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.78,
    roughness: 0.1,
  });
  const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), wingMat);
  wingL.scale.set(0.6, 0.15, 1.2);
  wingL.position.set(0, 0.16, 0.12);
  beeGroup.add(wingL);
  const wingR = wingL.clone();
  wingR.position.z = -0.12;
  beeGroup.add(wingR);
  terrainGroup.add(beeGroup);

  // 2) ABC Alphabet Letter Blocks (A, B, C)
  const blockDefs: Array<{ letter: string; pos: [number, number, number]; bg: string; border: string }> = [
    { letter: 'A', pos: [1.45, plateauH + 0.34, -0.65], bg: '#FEF3C7', border: '#F59E0B' },
    { letter: 'B', pos: [2.08, plateauH + 0.34, -0.45], bg: '#DCFCE7', border: '#10B981' },
    { letter: 'C', pos: [1.76, plateauH + 0.94, -0.55], bg: '#E0F2FE', border: '#0EA5E9' },
  ];
  blockDefs.forEach((b, i) => {
    const tex = createLetterBlockTexture(b.letter, b.bg, b.border, maxAniso);
    texturesToDispose.push(tex);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.56, 0.56),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 })
    );
    mesh.position.set(...b.pos);
    mesh.rotation.y = (i - 1) * 0.25;
    mesh.castShadow = true;
    terrainGroup.add(mesh);
  });

  // 3) Storybook Canopy Trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.68 });
  [
    [-2.2, 1.3],
    [2.1, 1.4],
    [0.15, -2.2],
  ].forEach(([tx, tz], idx) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.15, 8), trunkMat);
    trunk.position.set(tx, plateauH + 0.55, tz);
    trunk.castShadow = true;
    terrainGroup.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.56 - idx * 0.05, 12, 10), leafMat);
    crown.position.set(tx, plateauH + 1.25, tz);
    crown.castShadow = true;
    terrainGroup.add(crown);
  });

  // 4) Portal Ring (Word Builder Bee)
  const p1 = buildActivityPortal(0x10b981, 'world_phonics', pickTargets);
  p1.portalGroup.position.set(0.1, plateauH + 0.04, 1.75);
  terrainGroup.add(p1.portalGroup);

  const stars = buildAgeBeaconStars(terrainGroup, starMat, plateauH + 2.45);

  return {
    group: terrainGroup,
    ringMesh,
    stars,
    portalRings: [p1.ringMesh],
    animate: (elapsed) => {
      beeGroup.position.x = -0.6 + Math.cos(elapsed * 1.4) * 0.85;
      beeGroup.position.z = -0.4 + Math.sin(elapsed * 1.4) * 0.75;
      beeGroup.position.y = plateauH + 1.75 + Math.sin(elapsed * 4.5) * 0.1;
      beeGroup.rotation.y = -elapsed * 1.4;
      wingL.rotation.x = Math.sin(elapsed * 26) * 0.45;
      wingR.rotation.x = -Math.sin(elapsed * 26) * 0.45;
      p1.ringMesh.rotation.z = elapsed * 0.9;
    },
  };
}

// =========================================================================
// WORLD 3: WORLD GEOGRAPHY & CULTURES (Globe Spinner, Landmark Builder, Sailboat)
// =========================================================================
export function buildGeographyIsland(
  center: THREE.Vector3,
  radius: number,
  plateauH: number,
  maxAniso: number,
  texturesToDispose: THREE.Texture[],
  pickTargets: THREE.Object3D[],
  shadowTex: THREE.CanvasTexture,
  starMat: THREE.MeshStandardMaterial
): IslandGroupResult {
  const { terrainGroup, ringMesh } = buildIslandTerrainBase(
    radius,
    plateauH,
    0xfcd34d, // sunlit golden sand-amber savanna
    0xd97706, // terracotta cliff
    0xf59e0b,
    'world_geography',
    pickTargets,
    shadowTex
  );
  terrainGroup.position.copy(center);

  // 1) Rotating Textured Earth Globe on Brass Gimbal (🌐 Globe Spinner)
  const globeTex = createGlobeTexture(maxAniso);
  texturesToDispose.push(globeTex);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.8 });
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 0.45, 16), brassMat);
  pedestal.position.set(0, plateauH + 0.22, -0.4);
  terrainGroup.add(pedestal);
  const gimbal = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.05, 10, 36), brassMat);
  gimbal.position.set(0, plateauH + 1.32, -0.4);
  gimbal.rotation.z = 0.3;
  terrainGroup.add(gimbal);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 28, 20),
    new THREE.MeshStandardMaterial({ map: globeTex, roughness: 0.38, metalness: 0.08 })
  );
  globe.position.set(0, plateauH + 1.32, -0.4);
  globe.castShadow = true;
  terrainGroup.add(globe);

  // 2) Landmark Builder Miniatures (Step Pyramid + Eiffel Spire)
  const pyramid = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 1.05, 4),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.65 })
  );
  pyramid.position.set(-1.95, plateauH + 0.52, 0.55);
  pyramid.rotation.y = Math.PI / 4;
  pyramid.castShadow = true;
  terrainGroup.add(pyramid);

  const spireBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.46, 1.35, 4),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45, metalness: 0.45 })
  );
  spireBase.position.set(1.95, plateauH + 0.68, 0.45);
  spireBase.rotation.y = Math.PI / 4;
  spireBase.castShadow = true;
  terrainGroup.add(spireBase);

  // 3) Wooden Sailboat on the Cove Edge
  const boatGroup = new THREE.Group();
  boatGroup.position.set(-2.35, 0.14, 3.0);
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.24, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 })
  );
  boatGroup.add(hull);
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 })
  );
  mast.position.y = 0.5;
  boatGroup.add(mast);
  const sail = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.72, 3),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
  );
  sail.position.set(0.05, 0.56, 0);
  sail.scale.set(0.9, 1, 0.2);
  boatGroup.add(sail);
  terrainGroup.add(boatGroup);

  const p1 = buildActivityPortal(0xf59e0b, 'world_geography', pickTargets);
  p1.portalGroup.position.set(0, plateauH + 0.04, 1.8);
  terrainGroup.add(p1.portalGroup);

  const stars = buildAgeBeaconStars(terrainGroup, starMat, plateauH + 2.55);

  return {
    group: terrainGroup,
    ringMesh,
    stars,
    portalRings: [p1.ringMesh],
    animate: (elapsed) => {
      globe.rotation.y = elapsed * 0.42;
      boatGroup.position.y = 0.12 + Math.sin(elapsed * 2.2) * 0.06;
      boatGroup.rotation.z = Math.sin(elapsed * 1.6) * 0.07;
      p1.ringMesh.rotation.z = elapsed * 0.9;
    },
  };
}

// =========================================================================
// WORLD 4: ANIMAL KINGDOM & SCIENCE (Rocket, Ringed Planet, Woodland Blooms)
// =========================================================================
export function buildAnimalScienceIsland(
  center: THREE.Vector3,
  radius: number,
  plateauH: number,
  pickTargets: THREE.Object3D[],
  shadowTex: THREE.CanvasTexture,
  starMat: THREE.MeshStandardMaterial
): IslandGroupResult {
  const { terrainGroup, ringMesh } = buildIslandTerrainBase(
    radius,
    plateauH,
    0xf9a8d4, // rosy blossom meadow
    0xdb2777, // deep rose cliff
    0xec4899,
    'world_science',
    pickTargets,
    shadowTex
  );
  terrainGroup.position.copy(center);

  // 1) Science & Space Discovery Rocket (🚀)
  const rocketGroup = new THREE.Group();
  rocketGroup.position.set(1.45, plateauH + 0.05, -0.95);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.25 });
  const coralMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.6 });

  const rocketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.1, 16), bodyMat);
  rocketBody.position.y = 0.72;
  rocketBody.castShadow = true;
  rocketGroup.add(rocketBody);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.56, 16), coralMat);
  nose.position.y = 1.54;
  rocketGroup.add(nose);
  const windowPort = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), glassMat);
  windowPort.position.set(0, 0.85, 0.28);
  rocketGroup.add(windowPort);
  for (let f = 0; f < 3; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.32), coralMat);
    const a = (f * Math.PI * 2) / 3;
    fin.position.set(Math.sin(a) * 0.34, 0.28, Math.cos(a) * 0.34);
    fin.rotation.y = a;
    rocketGroup.add(fin);
  }
  terrainGroup.add(rocketGroup);

  // 2) Orbiting Ringed Pastel Planet
  const planetGroup = new THREE.Group();
  planetGroup.position.set(-1.55, plateauH + 1.45, -0.75);
  const planetCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.35 })
  );
  planetGroup.add(planetCore);
  const planetRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.78, 0.08, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.35, metalness: 0.25 })
  );
  planetRing.rotation.x = 1.15;
  planetGroup.add(planetRing);
  terrainGroup.add(planetGroup);

  // 3) Storybook Toadstools & Pond (Animal Kingdom)
  const capMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
  [
    [-1.75, 0.95, 0.42],
    [-2.18, 0.42, 0.3],
    [1.85, 1.1, 0.34],
  ].forEach(([mx, mz, scale]) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(scale * 0.26, scale * 0.34, scale, 10), stemMat);
    stem.position.set(mx, plateauH + scale * 0.5, mz);
    terrainGroup.add(stem);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(scale * 0.72, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      capMat
    );
    cap.position.set(mx, plateauH + scale * 0.92, mz);
    cap.castShadow = true;
    terrainGroup.add(cap);
  });

  const p1 = buildActivityPortal(0xec4899, 'world_science', pickTargets);
  p1.portalGroup.position.set(0, plateauH + 0.04, 1.75);
  terrainGroup.add(p1.portalGroup);

  const stars = buildAgeBeaconStars(terrainGroup, starMat, plateauH + 2.55);

  return {
    group: terrainGroup,
    ringMesh,
    stars,
    portalRings: [p1.ringMesh],
    animate: (elapsed) => {
      rocketGroup.position.y = plateauH + 0.05 + Math.sin(elapsed * 2.0) * 0.08;
      planetGroup.rotation.y = elapsed * 0.55;
      planetGroup.position.y = plateauH + 1.45 + Math.cos(elapsed * 1.7) * 0.09;
      p1.ringMesh.rotation.z = elapsed * 0.9;
    },
  };
}

// =========================================================================
// WORLD 5: LOGIC, BRAIN & CREATIVITY (Clockwork Gears, Hedge Maze, Pixel Easel, Crystal)
// =========================================================================
export function buildLogicBrainIsland(
  center: THREE.Vector3,
  radius: number,
  plateauH: number,
  maxAniso: number,
  texturesToDispose: THREE.Texture[],
  pickTargets: THREE.Object3D[],
  shadowTex: THREE.CanvasTexture,
  starMat: THREE.MeshStandardMaterial
): IslandGroupResult {
  const { terrainGroup, ringMesh } = buildIslandTerrainBase(
    radius,
    plateauH,
    0xc4b5fd, // pastel lavender courtyard
    0x7c3aed, // deep amethyst cliff
    0x8b5cf6,
    'world_logic',
    pickTargets,
    shadowTex
  );
  terrainGroup.position.copy(center);

  // 1) Rotating Gold Extruded Clockwork Gears
  const gearMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.7 });
  const gearGeo = new THREE.ExtrudeGeometry(createGearShape(0.62, 0.48, 10), {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  gearGeo.center();
  const gearLeft = new THREE.Mesh(gearGeo, gearMat);
  gearLeft.position.set(-1.45, plateauH + 0.95, -1.1);
  gearLeft.castShadow = true;
  terrainGroup.add(gearLeft);

  const gearRight = new THREE.Mesh(gearGeo, gearMat);
  gearRight.scale.setScalar(0.74);
  gearRight.position.set(-0.55, plateauH + 1.42, -1.1);
  gearRight.castShadow = true;
  terrainGroup.add(gearRight);

  // 2) Levitating Brain Logic Octahedron Crystal
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.46, 0),
    new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.3,
    })
  );
  crystal.position.set(0.1, plateauH + 1.55, -0.15);
  crystal.castShadow = true;
  terrainGroup.add(crystal);

  // 3) Pixel Art Coloring Easel (🎨)
  const artTex = createPixelArtTexture(maxAniso);
  texturesToDispose.push(artTex);
  const easelWood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
  const easelStand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.12), easelWood);
  easelStand.position.set(1.75, plateauH + 0.68, -0.95);
  easelStand.rotation.x = -0.2;
  terrainGroup.add(easelStand);
  const canvasBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.78, 0.07),
    new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.45 })
  );
  canvasBoard.position.set(1.75, plateauH + 0.96, -0.82);
  canvasBoard.rotation.x = -0.18;
  canvasBoard.rotation.y = -0.35;
  canvasBoard.castShadow = true;
  terrainGroup.add(canvasBoard);

  // 4) Miniature Hedge Maze Corner (🌀 Kids Maze Runner)
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.75 });
  [
    [-1.7, 0.95, 1.25, 0.22],
    [-2.2, 1.45, 0.22, 1.15],
    [-1.15, 1.45, 0.22, 1.15],
  ].forEach(([hx, hz, sx, sz]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.44, sz), hedgeMat);
    wall.position.set(hx, plateauH + 0.22, hz);
    wall.castShadow = true;
    terrainGroup.add(wall);
  });

  const p1 = buildActivityPortal(0x8b5cf6, 'world_logic', pickTargets);
  p1.portalGroup.position.set(0.95, plateauH + 0.04, 1.75);
  terrainGroup.add(p1.portalGroup);

  const stars = buildAgeBeaconStars(terrainGroup, starMat, plateauH + 2.55);

  return {
    group: terrainGroup,
    ringMesh,
    stars,
    portalRings: [p1.ringMesh],
    animate: (elapsed) => {
      gearLeft.rotation.z = elapsed * 0.7;
      gearRight.rotation.z = -elapsed * 0.95;
      crystal.rotation.y = elapsed * 0.95;
      crystal.position.y = plateauH + 1.55 + Math.sin(elapsed * 2.3) * 0.1;
      p1.ringMesh.rotation.z = elapsed * 0.9;
    },
  };
}

// =========================================================================
// BUILDABLE LIVING WORLD CREATIONS (Cottage, Picnic, Tree, Lantern, Flowerbed, Fountain)
// =========================================================================
export interface CreationMeshInstance {
  group: THREE.Group;
  warmMats: THREE.MeshStandardMaterial[];
  spinTarget?: THREE.Mesh;
  smokePuffs?: THREE.Mesh[];
}

export function buildBunnyCreationMesh(type: BunnyCreationType): CreationMeshInstance {
  const group = new THREE.Group();
  const warmMats: THREE.MeshStandardMaterial[] = [];
  let spinTarget: THREE.Mesh | undefined;
  let smokePuffs: THREE.Mesh[] | undefined;

  if (type === 'cottage') {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.55 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 });
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.4,
      roughness: 0.25,
    });
    warmMats.push(winMat);

    // Cozy Base + Rounded Storybook Walls
    const baseStep = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.78, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 })
    );
    baseStep.position.y = 0.06;
    baseStep.receiveShadow = true;
    group.add(baseStep);

    const walls = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.78, 16), wallMat);
    walls.position.y = 0.48;
    walls.castShadow = true;
    walls.receiveShadow = true;
    group.add(walls);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.68, 16), roofMat);
    roof.position.y = 1.18;
    roof.castShadow = true;
    group.add(roof);

    // Chimney + Cozy Drifting Smoke Puffs
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.36, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.6 })
    );
    chimney.position.set(0.32, 1.24, -0.15);
    chimney.castShadow = true;
    group.add(chimney);

    smokePuffs = [];
    for (let p = 0; p < 3; p++) {
      const puffMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.65,
        roughness: 0.9,
      });
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.08 + p * 0.02, 8, 8), puffMat);
      puff.position.set(0.32, 1.52 + p * 0.22, -0.15);
      puff.userData.phaseOffset = p * 0.33;
      group.add(puff);
      smokePuffs.push(puff);
    }

    // Wooden Front Door + Flower Window Box & Warm Glowing Side Windows
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.44, 0.08), doorMat);
    door.position.set(0, 0.34, 0.61);
    group.add(door);

    const doorKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.6 })
    );
    doorKnob.position.set(0.07, 0.34, 0.66);
    group.add(doorKnob);

    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(
        new THREE.CircleGeometry(0.16, 12),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 })
      );
      frame.position.set(side * 0.51, 0.56, 0.31);
      frame.rotation.y = side * 0.95;
      group.add(frame);

      const win = new THREE.Mesh(new THREE.CircleGeometry(0.125, 12), winMat);
      win.position.set(side * 0.525, 0.56, 0.32);
      win.rotation.y = side * 0.95;
      group.add(win);
    }
  } else if (type === 'my_shop') {
    // Player's Own Custom Bunny Boutique Shop (teal/gold canopy, counter, gift displays, spinning star emblem)
    const deck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.92, 0.1, 16),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
    );
    deck.position.y = 0.05;
    deck.receiveShadow = true;
    group.add(deck);

    const counterMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 0.68), counterMat);
    counter.position.set(0, 0.34, 0.05);
    counter.castShadow = true;
    group.add(counter);

    const topBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.08, 0.78),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 })
    );
    topBoard.position.set(0, 0.64, 0.05);
    group.add(topBoard);

    const postMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
    [
      [-0.64, -0.25],
      [0.64, -0.25],
      [-0.64, 0.32],
      [0.64, 0.32],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.25, 8), postMat);
      post.position.set(px, 0.92, pz);
      group.add(post);
    });

    const stripeA = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.42 });
    const stripeB = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.45 });
    for (let i = 0; i < 5; i++) {
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(0.31, 0.09, 0.94),
        i % 2 === 0 ? stripeA : stripeB
      );
      slat.position.set(-0.62 + i * 0.31, 1.54, 0.05);
      slat.rotation.x = 0.14;
      slat.castShadow = true;
      group.add(slat);
    }

    const giftPink = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.2, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 })
    );
    giftPink.position.set(-0.34, 0.78, 0.06);
    group.add(giftPink);

    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });
    warmMats.push(lampMat);
    const shopLamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), lampMat);
    shopLamp.position.set(0.4, 0.79, 0.12);
    group.add(shopLamp);

    const emblemGeo = new THREE.ExtrudeGeometry(createStarShape(0.26, 0.12, 5), {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    emblemGeo.center();
    const emblemMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.7,
    });
    warmMats.push(emblemMat);
    const emblem = new THREE.Mesh(emblemGeo, emblemMat);
    emblem.position.set(0, 1.92, 0.2);
    emblem.castShadow = true;
    group.add(emblem);
    spinTarget = emblem;
  } else if (type === 'custom_island') {
    // Player's Private Walkable Custom Lagoon Island (sandy beach + emerald meadow plateau + dock + banner torch)
    const beach = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.65, 0.56, 28),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85 })
    );
    beach.position.y = 0.22;
    beach.receiveShadow = true;
    group.add(beach);

    const grass = new THREE.Mesh(
      new THREE.CylinderGeometry(2.08, 2.22, 0.34, 28),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.74 })
    );
    grass.position.y = 0.62;
    grass.receiveShadow = true;
    group.add(grass);

    const dockWood = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 });
    const dock = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 1.15), dockWood);
    dock.position.set(0, 0.62, 2.35);
    dock.receiveShadow = true;
    group.add(dock);

    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    warmMats.push(rimMat);
    const flagPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 1.1, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 })
    );
    flagPole.position.set(-1.35, 1.3, -1.1);
    group.add(flagPole);

    const orbBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), rimMat);
    orbBeacon.position.set(-1.35, 1.9, -1.1);
    group.add(orbBeacon);
    spinTarget = orbBeacon;
  } else if (type === 'picnic') {
    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.04, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.78 })
    );
    blanket.position.y = 0.02;
    blanket.receiveShadow = true;
    group.add(blanket);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.46), woodMat);
    top.position.y = 0.34;
    top.castShadow = true;
    group.add(top);

    for (const lx of [-0.28, 0.28]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.38), woodMat);
      leg.position.set(lx, 0.17, 0);
      group.add(leg);
    }

    // Berry Basket + Warm Picnic Lantern
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });
    warmMats.push(lanternMat);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.16, 10), lanternMat);
    lantern.position.set(0.15, 0.46, 0.05);
    group.add(lantern);

    const teapot = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
    );
    teapot.position.set(-0.16, 0.44, -0.04);
    group.add(teapot);
  } else if (type === 'tree') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.18, 0.95, 10),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
    );
    trunk.position.y = 0.48;
    trunk.castShadow = true;
    group.add(trunk);

    const crownMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.62 });
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), crownMat);
    c1.position.set(0, 1.08, 0);
    c1.castShadow = true;
    group.add(c1);

    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), crownMat);
    c2.position.set(0.24, 0.96, 0.14);
    group.add(c2);

    const appleMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
    [
      [0.32, 1.0, 0.32],
      [-0.3, 1.14, 0.25],
      [0.05, 1.38, -0.22],
    ].forEach(([ax, ay, az]) => {
      const apple = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), appleMat);
      apple.position.set(ax, ay, az);
      group.add(apple);
    });
  } else if (type === 'lantern') {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.55 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.16, 10), poleMat);
    base.position.y = 0.08;
    group.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.08, 10), poleMat);
    pole.position.y = 0.64;
    pole.castShadow = true;
    group.add(pole);

    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.85,
      roughness: 0.15,
    });
    warmMats.push(glowMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), glowMat);
    bulb.position.y = 1.24;
    group.add(bulb);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 10), poleMat);
    cap.position.y = 1.4;
    group.add(cap);
  } else if (type === 'flowerbed') {
    const planter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.48, 0.18, 14),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 })
    );
    planter.position.y = 0.09;
    planter.receiveShadow = true;
    group.add(planter);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.06, 14),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 })
    );
    soil.position.y = 0.18;
    group.add(soil);

    const bloomColors = [0xf43f5e, 0xfbbf24, 0x38bdf8, 0xc084fc, 0x34d399];
    bloomColors.forEach((hex, idx) => {
      const a = (idx / bloomColors.length) * Math.PI * 2;
      const dist = idx === 0 ? 0 : 0.28;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.24, 6),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 })
      );
      stem.position.set(Math.cos(a) * dist, 0.3, Math.sin(a) * dist);
      group.add(stem);
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 10, 8),
        new THREE.MeshStandardMaterial({ color: hex, roughness: 0.35 })
      );
      bloom.position.set(Math.cos(a) * dist, 0.44, Math.sin(a) * dist);
      group.add(bloom);
    });
  } else {
    // Golden Star Monument Fountain
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.56, 0.24, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    plinth.position.y = 0.12;
    plinth.castShadow = true;
    group.add(plinth);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.22, 0.62, 12),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 })
    );
    pillar.position.y = 0.52;
    group.add(pillar);

    const goldStarMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.7,
    });
    warmMats.push(goldStarMat);
    const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.32, 0.15, 5), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    starGeo.center();
    const starMesh = new THREE.Mesh(starGeo, goldStarMat);
    starMesh.position.y = 1.08;
    starMesh.castShadow = true;
    group.add(starMesh);
    spinTarget = starMesh;
  }

  return { group, warmMats, spinTarget, smokePuffs };
}

// =========================================================================
// COMPOSITE 3D NPC CHARACTERS (Bella Bunny, Dino Rex, Barnaby Bear, Captain Pip, Luna Owl, Leo Fox)
// =========================================================================
export interface NpcCharacterRig {
  id: BunnyNpcId;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  ringMesh: THREE.Mesh;
  beaconOrb: THREE.Mesh;
}

export function buildNpcCharacterRig(
  meta: BunnyNpcMeta,
  shadowTex: THREE.CanvasTexture
): NpcCharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.16 });
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.52 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45 });
  const accentColor = new THREE.Color(meta.colorHex);
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.25,
    metalness: 0.55,
  });

  // Helper to attach crisp animated cartoon eyes (sclera + dark pupil + sparkle dot)
  const addClearEyes = (y: number, z: number, spacing: number, size = 0.044) => {
    for (const side of [-1, 1]) {
      const sc = new THREE.Mesh(new THREE.SphereGeometry(size * 1.25, 10, 10), scleraMat);
      sc.scale.set(0.95, 1.15, 0.55);
      sc.position.set(side * spacing, y, z);
      bodyGroup.add(sc);

      const pu = new THREE.Mesh(new THREE.SphereGeometry(size * 0.78, 10, 10), eyeMat);
      pu.position.set(side * spacing, y - 0.003, z + 0.018);
      bodyGroup.add(pu);

      const ca = new THREE.Mesh(new THREE.SphereGeometry(size * 0.28, 6, 6), catchMat);
      ca.position.set(side * spacing + 0.012, y + 0.014, z + 0.042);
      bodyGroup.add(ca);
    }
  };

  if (meta.id === 'npc_bella') {
    // Bella Bunny: pastel pink scalloped dress, pearl collar, arms, rosy cheeks, clear eyes, heart bow, flower
    const dress = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.34, 0.48, 16),
      new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.44 })
    );
    dress.position.y = 0.36;
    dress.castShadow = true;
    bodyGroup.add(dress);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 16), whiteMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.58;
    bodyGroup.add(collar);

    const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), goldMat);
    pendant.position.set(0, 0.56, 0.2);
    bodyGroup.add(pendant);

    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 4, 8), whiteMat);
      arm.position.set(side * 0.26, 0.48, 0.04);
      arm.rotation.z = -side * 0.32;
      bodyGroup.add(arm);

      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.1, 4, 8), pinkMat);
      foot.rotation.x = Math.PI / 2;
      foot.position.set(side * 0.12, 0.09, 0.04);
      bodyGroup.add(foot);
    }

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.275, 16, 14), whiteMat);
    head.scale.set(1.05, 0.96, 1.0);
    head.position.y = 0.82;
    head.castShadow = true;
    bodyGroup.add(head);

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), creamMat);
    muzzle.scale.set(1.2, 0.85, 0.72);
    muzzle.position.set(0, 0.77, 0.22);
    bodyGroup.add(muzzle);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), pinkMat);
    nose.position.set(0, 0.79, 0.28);
    bodyGroup.add(nose);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.3, 4, 8), whiteMat);
      ear.position.set(side * 0.13, 1.15, 0);
      ear.rotation.z = -side * 0.16;
      bodyGroup.add(ear);

      const earIn = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.22, 4, 6), pinkMat);
      earIn.position.set(side * 0.13, 1.14, 0.035);
      earIn.rotation.z = -side * 0.16;
      bodyGroup.add(earIn);

      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), pinkMat);
      cheek.scale.set(1, 0.7, 0.6);
      cheek.position.set(side * 0.16, 0.77, 0.22);
      bodyGroup.add(cheek);
    }
    addClearEyes(0.85, 0.245, 0.105, 0.042);

    // Golden Heart Bow + Held Tulip
    const bow = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), goldMat);
    bow.position.set(-0.18, 1.04, 0.11);
    bodyGroup.add(bow);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.24, 6),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 })
    );
    stem.position.set(0.31, 0.56, 0.12);
    stem.rotation.z = -0.2;
    bodyGroup.add(stem);

    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), pinkMat);
    bloom.position.set(0.34, 0.69, 0.12);
    bodyGroup.add(bloom);
  } else if (meta.id === 'npc_dino') {
    // Rexy Dino: emerald scales, cream belly, friendly dino snout + white teeth, dorsal spines & math slate
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45 });
    const spineMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.28, 6, 12), greenMat);
    body.position.y = 0.42;
    body.castShadow = true;
    bodyGroup.add(body);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), creamMat);
    belly.position.set(0, 0.42, 0.12);
    bodyGroup.add(belly);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 8), greenMat);
    tail.rotation.x = -Math.PI / 2.1;
    tail.position.set(0, 0.32, -0.34);
    bodyGroup.add(tail);

    for (let s = 0; s < 3; s++) {
      const spine = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), spineMat);
      spine.position.set(0, 0.72 - s * 0.16, -0.24 - s * 0.12);
      spine.rotation.x = -0.65;
      bodyGroup.add(spine);
    }

    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 16), accentMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.63;
    bodyGroup.add(scarf);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), greenMat);
    head.position.set(0, 0.85, 0.02);
    head.castShadow = true;
    bodyGroup.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.22), greenMat);
    snout.position.set(0, 0.81, 0.23);
    bodyGroup.add(snout);

    for (const tx of [-0.07, 0, 0.07]) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 5), whiteMat);
      tooth.rotation.x = Math.PI;
      tooth.position.set(tx, 0.73, 0.31);
      bodyGroup.add(tooth);
    }

    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.13, 4, 8), greenMat);
      arm.position.set(side * 0.26, 0.49, 0.14);
      arm.rotation.x = -0.7;
      bodyGroup.add(arm);
    }

    addClearEyes(0.92, 0.21, 0.115, 0.044);
  } else if (meta.id === 'npc_barnaby') {
    // Barnaby Bear: round honey bear with tan snout, black nose, ranger explorer hat & honey satchel
    const fur = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.56 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.26, 6, 12), accentMat);
    body.position.y = 0.42;
    body.castShadow = true;
    bodyGroup.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), fur);
    head.position.y = 0.83;
    head.castShadow = true;
    bodyGroup.add(head);

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), creamMat);
    muzzle.scale.set(1.15, 0.9, 0.9);
    muzzle.position.set(0, 0.78, 0.24);
    bodyGroup.add(muzzle);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
    nose.position.set(0, 0.81, 0.33);
    bodyGroup.add(nose);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), fur);
      ear.position.set(side * 0.21, 1.04, 0);
      bodyGroup.add(ear);

      const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), creamMat);
      earIn.position.set(side * 0.21, 1.04, 0.06);
      bodyGroup.add(earIn);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 4, 8), fur);
      arm.position.set(side * 0.3, 0.48, 0.04);
      arm.rotation.z = -side * 0.28;
      bodyGroup.add(arm);
    }

    // Ranger Explorer Hat + Honey Jar
    const hatBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.04, 14),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
    );
    hatBrim.position.y = 1.07;
    bodyGroup.add(hatBrim);
    const hatCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.21, 0.14, 14),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 })
    );
    hatCrown.position.y = 1.14;
    bodyGroup.add(hatCrown);

    const honeyPot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.16, 10), goldMat);
    honeyPot.position.set(0.32, 0.42, 0.16);
    bodyGroup.add(honeyPot);

    addClearEyes(0.87, 0.24, 0.11, 0.042);
  } else if (meta.id === 'npc_pip') {
    // Captain Pip: Sleek Penguin Admiral with white belly, crisp captain hat, wings, orange beak & brass spyglass
    const coat = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.25, 0.28, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38 })
    );
    coat.position.y = 0.42;
    coat.castShadow = true;
    bodyGroup.add(coat);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 12), whiteMat);
    belly.position.set(0, 0.42, 0.1);
    bodyGroup.add(belly);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
    );
    head.position.y = 0.82;
    head.castShadow = true;
    bodyGroup.add(head);

    const facePatch = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 12), whiteMat);
    facePatch.position.set(0, 0.8, 0.08);
    bodyGroup.add(facePatch);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.16, 6), accentMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.78, 0.31);
    bodyGroup.add(beak);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.12, 12), accentMat);
    cap.position.y = 1.06;
    bodyGroup.add(cap);
    const capPeak = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.16), eyeMat);
    capPeak.position.set(0, 1.0, 0.22);
    bodyGroup.add(capPeak);

    for (const side of [-1, 1]) {
      const flipper = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.28, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      flipper.position.set(side * 0.27, 0.46, 0.02);
      flipper.rotation.z = -side * 0.28;
      bodyGroup.add(flipper);
    }

    const spyglass = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.28, 8), goldMat);
    spyglass.rotation.x = Math.PI / 2.4;
    spyglass.position.set(0.28, 0.56, 0.2);
    bodyGroup.add(spyglass);

    addClearEyes(0.86, 0.24, 0.1, 0.04);
  } else if (meta.id === 'npc_luna') {
    // Professor Luna: Astro Owl with feathered ear-tufts, wings, luminous starry goggles & crescent star wand
    const owlMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.45 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.26, 6, 12), owlMat);
    body.position.y = 0.42;
    body.castShadow = true;
    bodyGroup.add(body);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), creamMat);
    chest.position.set(0, 0.42, 0.11);
    bodyGroup.add(chest);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), owlMat);
    head.position.y = 0.83;
    head.castShadow = true;
    bodyGroup.add(head);

    for (const side of [-1, 1]) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), owlMat);
      tuft.position.set(side * 0.18, 1.07, 0);
      tuft.rotation.z = -side * 0.35;
      bodyGroup.add(tuft);

      const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.22, 4, 8), owlMat);
      wing.position.set(side * 0.28, 0.48, 0);
      wing.rotation.z = -side * 0.35;
      bodyGroup.add(wing);

      const goggleRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.018, 8, 14),
        goldMat
      );
      goggleRim.position.set(side * 0.1, 0.86, 0.255);
      bodyGroup.add(goggleRim);
    }

    const owlBeak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 6), goldMat);
    owlBeak.rotation.x = Math.PI / 2;
    owlBeak.position.set(0, 0.8, 0.29);
    bodyGroup.add(owlBeak);

    const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), goldMat);
    wand.position.set(-0.31, 0.62, 0.14);
    wand.rotation.z = 0.25;
    bodyGroup.add(wand);
    const wandStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.07, 0),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.7 })
    );
    wandStar.position.set(-0.36, 0.84, 0.14);
    bodyGroup.add(wandStar);

    addClearEyes(0.86, 0.24, 0.1, 0.042);
  } else {
    // Maestro Leo: Creative Fox with pointed ears, fluffy white-tipped tail, cream muzzle, artist beret & paintbrush
    const foxMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.48 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.28, 6, 12), accentMat);
    body.position.y = 0.41;
    body.castShadow = true;
    bodyGroup.add(body);

    const foxTail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 8), foxMat);
    foxTail.rotation.x = -Math.PI / 2.2;
    foxTail.position.set(0, 0.34, -0.35);
    bodyGroup.add(foxTail);

    const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 8), whiteMat);
    tailTip.rotation.x = -Math.PI / 2.2;
    tailTip.position.set(0, 0.38, -0.58);
    bodyGroup.add(tailTip);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), foxMat);
    head.position.y = 0.82;
    head.castShadow = true;
    bodyGroup.add(head);

    const muzzle = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 8), creamMat);
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.set(0, 0.77, 0.26);
    bodyGroup.add(muzzle);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
    nose.position.set(0, 0.78, 0.36);
    bodyGroup.add(nose);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 6), foxMat);
      ear.position.set(side * 0.16, 1.05, 0);
      ear.rotation.z = -side * 0.25;
      bodyGroup.add(ear);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 4, 8), accentMat);
      arm.position.set(side * 0.26, 0.48, 0.04);
      arm.rotation.z = -side * 0.28;
      bodyGroup.add(arm);
    }

    const beret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.16, 0.09, 12),
      new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.48 })
    );
    beret.position.set(0.05, 1.04, 0);
    beret.rotation.z = -0.22;
    bodyGroup.add(beret);

    const brushHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.38, 6),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 })
    );
    brushHandle.position.set(0.3, 0.6, 0.14);
    brushHandle.rotation.z = -0.3;
    bodyGroup.add(brushHandle);
    const brushTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.1, 6),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
    );
    brushTip.position.set(0.36, 0.8, 0.14);
    bodyGroup.add(brushTip);

    addClearEyes(0.84, 0.23, 0.105, 0.042);
  }

  // Friend Interaction Floor Ring + Floating Speech Orb above NPC
  const ringMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.04, 10, 28), ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.05;
  root.add(ringMesh);

  const beaconOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    })
  );
  beaconOrb.position.set(0, 1.56, 0);
  root.add(beaconOrb);

  const shadowBlob = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 1.0),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.75 })
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.02;
  root.add(shadowBlob);

  return { id: meta.id, root, bodyGroup, ringMesh, beaconOrb };
}

// =========================================================================
// ISLAND SHOPKEEPER CHARACTERS & THEME-COLORED VILLAGE SHOP BOOTHS
// =========================================================================
export interface ShopkeeperRig {
  id: ShopkeeperId;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  beaconOrb: THREE.Mesh;
}

export function buildIslandShopBooth(
  accentHexStr: string = '#EC4899',
  stripeHexStr: string = '#FFFBEB'
): { group: THREE.Group; coinSign: THREE.Mesh } {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
  const creamMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(stripeHexStr), roughness: 0.45 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(accentHexStr), roughness: 0.4 });

  // Counter Base
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.62, 0.72), woodMat);
  counter.position.y = 0.31;
  counter.castShadow = true;
  counter.receiveShadow = true;
  group.add(counter);

  const counterTrim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.07, 0.78), creamMat);
  counterTrim.position.y = 0.63;
  group.add(counterTrim);

  // Corner Support Posts
  [
    [-0.64, -0.28],
    [0.64, -0.28],
    [-0.64, 0.28],
    [0.64, 0.28],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.35, 8), woodMat);
    post.position.set(px, 0.9, pz);
    group.add(post);
  });

  // Candy-Striped Market Canopy
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.1, 0.98),
      i % 2 === 0 ? stripeMat : creamMat
    );
    slat.position.set(-0.64 + i * 0.32, 1.56, 0.04);
    slat.rotation.x = 0.14;
    slat.castShadow = true;
    group.add(slat);
  }

  // Display Goods + Spinning Gold Star Coin Sign
  const giftBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.22, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
  );
  giftBox.position.set(-0.36, 0.77, 0.08);
  group.add(giftBox);

  const jar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.1, 0.2, 10),
    stripeMat
  );
  jar.position.set(0.35, 0.76, 0.08);
  group.add(jar);

  const coinSign = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.07, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.7,
    })
  );
  coinSign.rotation.x = Math.PI / 2;
  coinSign.position.set(0, 1.95, 0.25);
  group.add(coinSign);

  return { group, coinSign };
}

export function buildShopkeeperRig(
  keeper: ShopkeeperMeta,
  shadowTex: THREE.CanvasTexture
): ShopkeeperRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const furColors: Record<ShopkeeperMeta['species'], number> = {
    squirrel: 0xea580c,
    beaver: 0x92400e,
    koala: 0x94a3b8,
    otter: 0xb45309,
    kitty: 0xfda4af,
    duckling: 0xfacc15,
  };

  const furMat = new THREE.MeshStandardMaterial({ color: furColors[keeper.species], roughness: 0.5 });
  const apronMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(keeper.accentHex), roughness: 0.42 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.16 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.24, 6, 12), furMat);
  body.position.y = 0.38;
  body.castShadow = true;
  bodyGroup.add(body);

  // Market Apron + Crisp Trim
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.3, 12), apronMat);
  apron.position.y = 0.36;
  bodyGroup.add(apron);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), furMat);
  head.position.y = 0.74;
  head.castShadow = true;
  bodyGroup.add(head);

  // Species-specific Ears or Beak + Cap
  for (const side of [-1, 1]) {
    const ear =
      keeper.species === 'kitty'
        ? new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 6), furMat)
        : new THREE.Mesh(new THREE.SphereGeometry(keeper.species === 'koala' ? 0.1 : 0.07, 8, 8), furMat);
    ear.position.set(side * 0.17, 0.94, 0);
    bodyGroup.add(ear);

    const sc = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), whiteMat);
    sc.scale.set(1, 1.15, 0.55);
    sc.position.set(side * 0.09, 0.77, 0.2);
    bodyGroup.add(sc);

    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
    pu.position.set(side * 0.09, 0.768, 0.22);
    bodyGroup.add(pu);

    const ca = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), catchMat);
    ca.position.set(side * 0.09 + 0.01, 0.78, 0.238);
    bodyGroup.add(ca);

    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.14, 4, 8), furMat);
    arm.position.set(side * 0.24, 0.44, 0.05);
    arm.rotation.z = -side * 0.35;
    bodyGroup.add(arm);
  }

  if (keeper.species === 'duckling') {
    const bill = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.13, 6),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
    );
    bill.rotation.x = Math.PI / 2;
    bill.position.set(0, 0.71, 0.26);
    bodyGroup.add(bill);
  } else {
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
    );
    nose.position.set(0, 0.72, 0.23);
    bodyGroup.add(nose);
  }

  const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.07, 12), whiteMat);
  visor.position.y = 0.94;
  bodyGroup.add(visor);

  const beaconOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    })
  );
  beaconOrb.position.set(0, 1.32, 0);
  root.add(beaconOrb);

  const shadowBlob = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.85),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7 })
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.02;
  root.add(shadowBlob);

  return { id: keeper.id, root, bodyGroup, beaconOrb };
}

// =========================================================================
// DRIVEABLE BUNNY VEHICLES (Roadster Car, Blossom Scooter, Star Hoverboard)
// =========================================================================
export interface VehicleRigResult {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  headlightMats: THREE.MeshStandardMaterial[];
  passengerSeatOffset: THREE.Vector3;
}

export function buildBunnyCarRig(): VehicleRigResult {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const headlightMats: THREE.MeshStandardMaterial[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.25, metalness: 0.2 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.65,
    roughness: 0.1,
  });

  // Roadster Chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 1.85), bodyMat);
  chassis.position.y = 0.32;
  chassis.castShadow = true;
  group.add(chassis);

  // Cream Dual Seats + Racing Stripe
  const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.78), trimMat);
  hoodStripe.position.set(0, 0.5, 0.45);
  group.add(hoodStripe);

  const seatBench = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.62), seatMat);
  seatBench.position.set(0, 0.48, -0.15);
  group.add(seatBench);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.06), glassMat);
  windshield.position.set(0, 0.62, 0.36);
  windshield.rotation.x = -0.35;
  group.add(windshield);

  // Cute Rear Spoiler + Star Emblem
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.22), trimMat);
  spoiler.position.set(0, 0.64, -0.82);
  group.add(spoiler);

  // 4 Rotating Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.16, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  [
    [-0.64, 0.24, 0.58],
    [0.64, 0.24, 0.58],
    [-0.64, 0.24, -0.58],
    [0.64, 0.24, -0.58],
  ].forEach(([wx, wy, wz]) => {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.position.set(wx, wy, wz);
    tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 12), hubMat);
    hub.rotation.z = Math.PI / 2;
    tire.add(hub);
    group.add(tire);
    wheels.push(tire);
  });

  // Headlights
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.75,
    roughness: 0.15,
  });
  headlightMats.push(lightMat);
  for (const sx of [-0.38, 0.38]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), lightMat);
    hl.position.set(sx, 0.36, 0.92);
    group.add(hl);
  }

  return {
    group,
    wheels,
    headlightMats,
    passengerSeatOffset: new THREE.Vector3(0.32, 0.35, -0.15),
  };
}

export function buildBunnyScooterRig(): VehicleRigResult {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const headlightMats: THREE.MeshStandardMaterial[] = [];

  const tealMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.28, metalness: 0.2 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 1.32), tealMat);
  deck.position.y = 0.24;
  deck.castShadow = true;
  group.add(deck);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.76, 10), tealMat);
  stem.position.set(0, 0.62, 0.48);
  stem.rotation.x = -0.18;
  group.add(stem);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.64, 10), tireMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 0.98, 0.42);
  group.add(handle);

  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.8,
  });
  headlightMats.push(lightMat);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), lightMat);
  lamp.position.set(0, 0.85, 0.56);
  group.add(lamp);

  const wheelGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  [0.52, -0.52].forEach((wz) => {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(0, 0.2, wz);
    group.add(w);
    wheels.push(w);
  });

  return {
    group,
    wheels,
    headlightMats,
    passengerSeatOffset: new THREE.Vector3(-0.7, 0, -0.5),
  };
}

export function buildBunnyHoverRig(): VehicleRigResult {
  const group = new THREE.Group();
  const headlightMats: THREE.MeshStandardMaterial[] = [];

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.1, 1.38),
    new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.22, metalness: 0.45 })
  );
  board.position.y = 0.26;
  board.castShadow = true;
  group.add(board);

  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.9,
    roughness: 0.15,
  });
  headlightMats.push(glowMat);
  for (const bz of [-0.46, 0.46]) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 16), glowMat);
    pad.position.set(0, 0.19, bz);
    group.add(pad);
  }

  return {
    group,
    wheels: [],
    headlightMats,
    passengerSeatOffset: new THREE.Vector3(-0.8, 0.12, -0.5),
  };
}

// =========================================================================
// CENTRAL HUB WONDER VILLAGE SHOP BOOTH
// =========================================================================
export function buildVillageShopBooth(): { group: THREE.Group; coinSign: THREE.Mesh } {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.45 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.4 });

  // Counter Base
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.62, 0.72), woodMat);
  counter.position.y = 0.31;
  counter.castShadow = true;
  counter.receiveShadow = true;
  group.add(counter);

  // Corner Support Posts
  [
    [-0.64, -0.28],
    [0.64, -0.28],
    [-0.64, 0.28],
    [0.64, 0.28],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.35, 8), woodMat);
    post.position.set(px, 0.9, pz);
    group.add(post);
  });

  // Candy-Striped Market Canopy
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.1, 0.98),
      i % 2 === 0 ? stripeMat : creamMat
    );
    slat.position.set(-0.64 + i * 0.32, 1.56, 0.04);
    slat.rotation.x = 0.14;
    slat.castShadow = true;
    group.add(slat);
  }

  // Display Goods + Spinning Gold Star Coin Sign
  const giftBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.22, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
  );
  giftBox.position.set(-0.32, 0.73, 0.05);
  group.add(giftBox);

  const coinSign = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.07, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.7,
    })
  );
  coinSign.rotation.x = Math.PI / 2;
  coinSign.position.set(0, 1.95, 0.25);
  group.add(coinSign);

  return { group, coinSign };
}

// =========================================================================
// LIVING WORLD EXTRAS: HOT-AIR BALLOON, CRUISING LAGOON SAILBOAT & HUB SIGNPOSTS
// =========================================================================
export function buildSkyHotAirBalloon(): {
  group: THREE.Group;
  burnerGlowMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();

  // Multi-band colorful envelope
  const bandColors = [0xf43f5e, 0xfacc15, 0x38bdf8, 0x34d399];
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 18, 14),
    new THREE.MeshStandardMaterial({ color: bandColors[0], roughness: 0.5 })
  );
  crown.scale.set(1, 1.18, 1);
  crown.position.y = 2.15;
  crown.castShadow = true;
  group.add(crown);

  const belt = new THREE.Mesh(
    new THREE.TorusGeometry(0.99, 0.12, 10, 24),
    new THREE.MeshStandardMaterial({ color: bandColors[1], roughness: 0.45 })
  );
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 2.18;
  group.add(belt);

  const lowerBelt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.46, 0.68, 16),
    new THREE.MeshStandardMaterial({ color: bandColors[2], roughness: 0.5 })
  );
  lowerBelt.position.y = 1.32;
  group.add(lowerBelt);

  const rimRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.05, 8, 16),
    new THREE.MeshStandardMaterial({ color: bandColors[3], roughness: 0.45 })
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.98;
  group.add(rimRing);

  const burnerGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf97316,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), burnerGlowMat);
  flame.position.y = 0.88;
  group.add(flame);

  // Suspension ropes
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  [
    [-0.24, -0.24],
    [0.24, -0.24],
    [-0.24, 0.24],
    [0.24, 0.24],
  ].forEach(([rx, rz]) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.64, 6), ropeMat);
    rope.position.set(rx, 0.66, rz);
    group.add(rope);
  });

  // Wicker basket
  const basket = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.36, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 })
  );
  basket.position.y = 0.2;
  basket.castShadow = true;
  group.add(basket);

  return { group, burnerGlowMat };
}

export function buildLagoonSailboat(): THREE.Group {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.6 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.42 });
  const pennantMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 1.55), hullMat);
  hull.position.y = 0.12;
  hull.castShadow = true;
  group.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.6, 4), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(0.95, 0.55, 1);
  bow.position.set(0, 0.14, 0.98);
  group.add(bow);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 1.36), trimMat);
  deck.position.y = 0.28;
  group.add(deck);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.45, 8), trimMat);
  mast.position.set(0, 0.98, 0.05);
  group.add(mast);

  const mainSail = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.1, 3), sailMat);
  mainSail.scale.set(0.16, 1, 1.08);
  mainSail.position.set(0.04, 1.02, -0.08);
  group.add(mainSail);

  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.34), pennantMat);
  flag.position.set(0, 1.66, -0.14);
  group.add(flag);

  return group;
}

export function buildHubDirectionSignpost(
  destinations: Array<{ targetX: number; targetZ: number; colorHex: number }>
): THREE.Group {
  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });
  const signWoodMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.55, 10), postMat);
  post.position.y = 0.77;
  post.castShadow = true;
  group.add(post);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.55 })
  );
  cap.position.y = 1.58;
  group.add(cap);

  destinations.forEach((dest, idx) => {
    const yaw = Math.atan2(dest.targetX, dest.targetZ);
    const armHolder = new THREE.Group();
    armHolder.position.y = 1.38 - idx * 0.16;
    armHolder.rotation.y = yaw;

    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.52), signWoodMat);
    plank.position.set(0, 0, 0.24);
    armHolder.add(plank);

    const tipGem = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.18, 6),
      new THREE.MeshStandardMaterial({
        color: dest.colorHex,
        emissive: dest.colorHex,
        emissiveIntensity: 0.35,
        roughness: 0.3,
      })
    );
    tipGem.rotation.x = Math.PI / 2;
    tipGem.position.set(0, 0, 0.54);
    armHolder.add(tipGem);

    group.add(armHolder);
  });

  return group;
}
