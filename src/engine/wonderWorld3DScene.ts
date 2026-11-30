/**
 * Three.js Open-World 3D Wonder Archipelago Engine
 * Mirrors the exact 5 game worlds (Math Magic Valley, English & Phonics Jungle,
 * World Geography & Cultures, Animal Kingdom & Science, Logic & Brain) as a connected
 * lagoon archipelago with Aerial Orbit Mode AND Open-World 3rd-Person Explorer Dive Mode
 * featuring Wonder Bunny, walkable arched bridges, game portals, and collectible stars.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoomColourTheme } from '../data/roomThemes';
import {
  BUNNY_NPCS,
  BunnyCreationType,
  BunnyNpcId,
  BunnyVehicleType,
  PlacedBunnyCreation,
  WorldTimeOfDay,
} from '../data/bunnySandboxState';
import {
  buildAnimalScienceIsland,
  buildBunnyCarRig,
  buildBunnyCreationMesh,
  buildBunnyHoverRig,
  buildBunnyScooterRig,
  buildGeographyIsland,
  buildLogicBrainIsland,
  buildMathMagicIsland,
  buildNpcCharacterRig,
  buildPhonicsJungleIsland,
  buildVillageShopBooth,
  buildWonderBunnyAvatar,
  CollectibleStarRef,
  CreationMeshInstance,
  createContactShadowTexture,
  createStarShape,
  IslandGroupResult,
  NpcCharacterRig,
  VehicleRigResult,
} from './wonderIslandBuilders';

export type SimulatorAgeBand = '3-4' | '5-6' | '7-8';
export type SimulatorFocusId =
  | 'overview'
  | 'world_math'
  | 'world_phonics'
  | 'world_geography'
  | 'world_science'
  | 'world_logic';

export interface ProximityDiscovery {
  worldId: SimulatorFocusId;
  gameId?: string;
  gameTitle?: string;
  landmarkLabel?: string;
  nearCreationType?: BunnyCreationType | null;
  nearPortal?: boolean;
  nearNpcId?: BunnyNpcId | null;
  nearShop?: boolean;
}

export interface FloatingWorldAnchor {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  isNear: boolean;
}

export interface BuildPreviewStatus {
  valid: boolean;
  reason: string;
  snapEnabled: boolean;
  removeMode: boolean;
  angleDeg: number;
}

interface IslandSpec {
  id: Exclude<SimulatorFocusId, 'overview'>;
  center: [number, number];
  radius: number;
  plateauH: number;
  featuredGameId: string;
  featuredGameTitle: string;
  landmarkLabel: string;
  spawnOffset: [number, number];
  portalLocal: [number, number];
}

const HUB_CENTER: [number, number] = [0, 0];
const HUB_RADIUS = 3.7;
const HUB_HEIGHT = 0.72;

const ISLAND_SPECS: IslandSpec[] = [
  {
    id: 'world_math',
    center: [-10.5, 5.2],
    radius: 3.45,
    plateauH: 0.72,
    featuredGameId: 'game_dino_addition',
    featuredGameTitle: 'Dino Addition',
    landmarkLabel: 'Dino Valley & Fraction Pizza Plaza',
    spawnOffset: [1.3, -1.2],
    portalLocal: [-1.25, 1.85],
  },
  {
    id: 'world_phonics',
    center: [-6.8, -7.8],
    radius: 3.45,
    plateauH: 0.72,
    featuredGameId: 'game_word_builder_bee',
    featuredGameTitle: 'Word Builder Bee',
    landmarkLabel: 'Honeycomb Hive & ABC Canopy',
    spawnOffset: [0.6, 1.4],
    portalLocal: [0.1, 1.75],
  },
  {
    id: 'world_geography',
    center: [0, -11.8],
    radius: 3.55,
    plateauH: 0.72,
    featuredGameId: 'game_continent_jigsaw',
    featuredGameTitle: 'Continent Jigsaw',
    landmarkLabel: 'Spinning Earth Globe & Landmarks',
    spawnOffset: [0, 1.7],
    portalLocal: [0, 1.8],
  },
  {
    id: 'world_science',
    center: [6.8, -7.8],
    radius: 3.45,
    plateauH: 0.72,
    featuredGameId: 'game_animal_sound_memory',
    featuredGameTitle: 'Animal Sound Memory',
    landmarkLabel: 'Solar Launchpad & Woodland Blooms',
    spawnOffset: [-0.6, 1.4],
    portalLocal: [0, 1.75],
  },
  {
    id: 'world_logic',
    center: [10.5, 5.2],
    radius: 3.45,
    plateauH: 0.72,
    featuredGameId: 'game_color_shadow_match',
    featuredGameTitle: 'Color & Shadow Match',
    landmarkLabel: 'Clockwork Gears & Hedge Maze',
    spawnOffset: [-1.3, -1.2],
    portalLocal: [0.95, 1.75],
  },
];

// Connected bridges (Hub <-> every island + scenic outer island loop)
const BRIDGE_LINKS: Array<[ [number, number], [number, number], number ]> = [
  // Hub radial rainbow-wood bridges
  [[0, 0], [-10.5, 5.2], 0x3b82f6],
  [[0, 0], [-6.8, -7.8], 0x10b981],
  [[0, 0], [0, -11.8], 0xf59e0b],
  [[0, 0], [6.8, -7.8], 0xec4899],
  [[0, 0], [10.5, 5.2], 0x8b5cf6],
  // Outer coastal archipelago boardwalks
  [[-10.5, 5.2], [-6.8, -7.8], 0x14b8a6],
  [[-6.8, -7.8], [0, -11.8], 0x84cc16],
  [[0, -11.8], [6.8, -7.8], 0xf97316],
  [[6.8, -7.8], [10.5, 5.2], 0xa855f7],
];

interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<SimulatorFocusId, CameraPreset> = {
  overview: { position: [0, 14.2, 21.5], target: [0, 0.8, -2.5] },
  world_math: { position: [-13.2, 6.2, 12.2], target: [-10.5, 1.2, 5.2] },
  world_phonics: { position: [-9.2, 6.2, -1.2], target: [-6.8, 1.2, -7.8] },
  world_geography: { position: [0, 6.4, -4.4], target: [0, 1.3, -11.8] },
  world_science: { position: [9.2, 6.2, -1.2], target: [6.8, 1.2, -7.8] },
  world_logic: { position: [13.2, 6.2, 12.2], target: [10.5, 1.2, 5.2] },
};

function getResponsiveFov(aspect: number): number {
  if (aspect < 0.78) return 60;
  if (aspect < 1.05) return 53;
  return 45;
}

function getResponsivePreset(
  focus: SimulatorFocusId,
  aspect: number
): { pos: [number, number, number]; target: [number, number, number] } {
  const base = CAMERA_PRESETS[focus] || CAMERA_PRESETS.overview;
  if (aspect >= 1.0) {
    return { pos: base.position, target: base.target };
  }
  const distBoost = focus === 'overview' ? (aspect < 0.8 ? 1.42 : 1.26) : 1.22;
  const dx = base.position[0] - base.target[0];
  const dy = base.position[1] - base.target[1];
  const dz = base.position[2] - base.target[2];
  return {
    pos: [
      base.target[0] + dx * distBoost,
      base.target[1] + dy * (focus === 'overview' ? 1.15 : 1.1),
      base.target[2] + dz * distBoost,
    ],
    target: base.target,
  };
}

/**
 * Analytical walkable surface elevation across islands, beaches, arched bridges, and lagoon cove.
 */
function getBridgeSpanElevation(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
  startTrim: number,
  endTrim: number
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const totalLen = Math.hypot(vx, vz);
  if (totalLen < 0.001) return -99;
  const ux = vx / totalLen;
  const uz = vz / totalLen;
  const sx = ax + ux * startTrim;
  const sz = az + uz * startTrim;
  const ex = bx - ux * endTrim;
  const ez = bz - uz * endTrim;
  const spanLen = Math.hypot(ex - sx, ez - sz);
  if (spanLen < 0.1) return -99;

  const dx = ex - sx;
  const dz = ez - sz;
  const t = ((px - sx) * dx + (pz - sz) * dz) / (spanLen * spanLen);
  if (t < -0.04 || t > 1.04) return -99;
  const projX = sx + dx * Math.max(0, Math.min(1, t));
  const projZ = sz + dz * Math.max(0, Math.min(1, t));
  const perp = Math.hypot(px - projX, pz - projZ);
  if (perp > 0.88) return -99;
  const clampedT = Math.max(0, Math.min(1, t));
  return HUB_HEIGHT + 0.06 + Math.sin(clampedT * Math.PI) * 0.44;
}

function getTerrainHeightAt(x: number, z: number): number {
  let maxY = -0.18; // Shallow lagoon wading floor

  // Hub plateau + sandy taper
  const dHub = Math.hypot(x - HUB_CENTER[0], z - HUB_CENTER[1]);
  if (dHub <= HUB_RADIUS * 0.94) {
    maxY = Math.max(maxY, HUB_HEIGHT + 0.05);
  } else if (dHub <= HUB_RADIUS * 1.25) {
    const t = (dHub - HUB_RADIUS * 0.94) / (HUB_RADIUS * 0.31);
    maxY = Math.max(maxY, THREE.MathUtils.lerp(HUB_HEIGHT, -0.15, t));
  }

  // 5 Island plateaus + beaches
  for (const spec of ISLAND_SPECS) {
    const d = Math.hypot(x - spec.center[0], z - spec.center[1]);
    if (d <= spec.radius * 0.94) {
      maxY = Math.max(maxY, spec.plateauH + 0.06);
    } else if (d <= spec.radius * 1.24) {
      const t = (d - spec.radius * 0.94) / (spec.radius * 0.3);
      maxY = Math.max(maxY, THREE.MathUtils.lerp(spec.plateauH, -0.15, t));
    }
  }

  // Walkable bridges
  for (let i = 0; i < BRIDGE_LINKS.length; i++) {
    const [a, b] = BRIDGE_LINKS[i];
    const trimA = i < 5 ? HUB_RADIUS * 0.82 : 3.0;
    const trimB = 3.0;
    const by = getBridgeSpanElevation(x, z, a[0], a[1], b[0], b[1], trimA, trimB);
    if (by > maxY) maxY = by;
  }

  return maxY;
}

// Pre-allocated scratch variables (zero per-frame allocations)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _desiredChasePos = new THREE.Vector3();
const _desiredChaseLook = new THREE.Vector3();
const _skyTarget = new THREE.Color();
const _hemiTarget = new THREE.Color();
const _groundTarget = new THREE.Color();
const _ringTarget = new THREE.Color();
const _rayMouse = new THREE.Vector2();
const _moveDir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _projVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface WonderWorld3DController {
  setFocusWorld: (focus: SimulatorFocusId) => void;
  setAgeBand: (ageBand: SimulatorAgeBand) => void;
  setRoomTheme: (theme: RoomColourTheme) => void;
  setAutoRotate: (enabled: boolean) => void;
  setExploreMode: (enabled: boolean) => void;
  diveIntoWorld: (worldId: SimulatorFocusId) => void;
  navigateToWorld: (worldId: SimulatorFocusId) => void;
  navigateToNpc: (npcId: BunnyNpcId) => void;
  navigateToShop: () => void;
  setMoveInput: (x: number, z: number) => void;
  triggerJump: () => void;
  triggerBoost: () => void;
  nudgeCameraYaw: (deltaRad: number) => void;
  resetCollectibles: () => void;
  setBuildTool: (type: BunnyCreationType | null) => void;
  rotateBuildPreview: (deltaRad: number) => void;
  setBuildSnap: (enabled: boolean) => void;
  setRemoveMode: (enabled: boolean) => void;
  placeCreationAtBunny: (type: BunnyCreationType) => PlacedBunnyCreation | null;
  removeNearestCreation: () => PlacedBunnyCreation | null;
  undoLastCreation: () => void;
  syncCreations: (creations: PlacedBunnyCreation[]) => void;
  setTimeOfDay: (tod: WorldTimeOfDay) => void;
  triggerBunnyAction: (action: 'dance' | 'rest' | 'interact') => void;
  setVehicle: (vehicle: BunnyVehicleType) => void;
  setCompanionFollow: (enabled: boolean) => void;
  talkToNpc: (npcId: BunnyNpcId) => void;
  honkHorn: () => void;
  dispose: () => void;
}

export interface WonderWorld3DOptions {
  container: HTMLElement;
  initialRoomTheme: RoomColourTheme;
  initialFocus?: SimulatorFocusId;
  initialAgeBand?: SimulatorAgeBand;
  initialTimeOfDay?: WorldTimeOfDay;
  initialCreations?: PlacedBunnyCreation[];
  initialVehicle?: BunnyVehicleType;
  initialCompanionFollow?: boolean;
  onSelectWorld?: (worldId: SimulatorFocusId) => void;
  onHoverWorld?: (worldId: SimulatorFocusId | null) => void;
  onExploreModeChange?: (isExploring: boolean) => void;
  onProximityChange?: (discovery: ProximityDiscovery | null) => void;
  onStarCollected?: (collected: number, total: number, worldId: string) => void;
  onCreationsChange?: (creations: PlacedBunnyCreation[], meta?: { removed?: boolean }) => void;
  onBuildStatusChange?: (status: BuildPreviewStatus) => void;
  onWorldInteract?: (
    worldId: SimulatorFocusId,
    actionLabel: string,
    reward?: { coins?: number; hearts?: number; gifts?: number }
  ) => void;
  onNpcTalkRequest?: (npcId: BunnyNpcId) => void;
  onShopOpenRequest?: () => void;
  onSyncFloatingAnchors?: (anchors: FloatingWorldAnchor[]) => void;
  onContextLost?: () => void;
}

export function mountWonderWorld3DSimulator(
  options: WonderWorld3DOptions
): WonderWorld3DController {
  const {
    container,
    initialRoomTheme,
    initialFocus = 'overview',
    initialAgeBand = '5-6',
    initialTimeOfDay = 'day',
    initialCreations = [],
    initialVehicle = 'walk',
    initialCompanionFollow = false,
    onSelectWorld,
    onHoverWorld,
    onExploreModeChange,
    onProximityChange,
    onStarCollected,
    onCreationsChange,
    onBuildStatusChange,
    onWorldInteract,
    onNpcTalkRequest,
    onShopOpenRequest,
    onSyncFloatingAnchors,
    onContextLost,
  } = options;

  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(container.clientWidth || 800, 300);
  const height = Math.max(container.clientHeight || 460, 320);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);

  const scene = new THREE.Scene();
  _skyTarget.set(initialRoomTheme.threeSkyHex);
  _hemiTarget.set(initialRoomTheme.threeHemiSkyHex);
  _groundTarget.set(initialRoomTheme.threeGroundHex);
  _ringTarget.set(initialRoomTheme.threeRingHex);

  scene.background = new THREE.Color(initialRoomTheme.threeSkyHex);
  scene.fog = new THREE.FogExp2(initialRoomTheme.threeSkyHex, 0.011);

  // RoomEnvironment soft studio IBL (procedural, zero external HDR downloads)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.72;
  pmrem.dispose();

  const initAspect = width / height;
  const camera = new THREE.PerspectiveCamera(getResponsiveFov(initAspect), initAspect, 0.25, 160);
  const initPreset = getResponsivePreset(initialFocus, initAspect);
  camera.position.set(...initPreset.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 4.2;
  controls.maxDistance = initAspect < 1.0 ? 38 : 30;
  controls.maxPolarAngle = Math.PI * 0.455;
  controls.minPolarAngle = 0.22;
  controls.autoRotate = !isSoftwareGl;
  controls.autoRotateSpeed = 0.42;
  controls.target.set(...initPreset.target);

  // Lighting: Sun Key + Cool-Warm Sky Fill + Rim Accent
  const hemiLight = new THREE.HemisphereLight(
    new THREE.Color(initialRoomTheme.threeHemiSkyHex),
    new THREE.Color(0x0ea5e9),
    0.85
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4dd, 2.25);
  keyLight.position.set(16, 22, 14);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 64;
  keyLight.shadow.camera.left = -22;
  keyLight.shadow.camera.right = 22;
  keyLight.shadow.camera.top = 22;
  keyLight.shadow.camera.bottom = -22;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xbbe8ff, 0.65);
  fillLight.position.set(-16, 10, -14);
  scene.add(fillLight);

  // Track resources for zero-leak cleanup
  const textures: THREE.Texture[] = [];
  const pickTargets: THREE.Object3D[] = [];
  const walkTargets: THREE.Object3D[] = [];
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);

  // =========================================================================
  // OCEAN LAGOON & REEF FLOOR
  // =========================================================================
  const lagoonFloorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialRoomTheme.threeGroundHex),
    roughness: 0.9,
    metalness: 0.02,
  });
  const lagoonFloor = new THREE.Mesh(new THREE.CircleGeometry(46, 64), lagoonFloorMat);
  lagoonFloor.rotation.x = -Math.PI / 2;
  lagoonFloor.position.y = -0.45;
  lagoonFloor.receiveShadow = true;
  scene.add(lagoonFloor);

  // Sunlit turquoise lagoon water plane with subtle vertex wave animation
  const waterGeo = new THREE.CircleGeometry(42, 64);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15,
    transparent: true,
    opacity: 0.82,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = 0.0;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);
  walkTargets.push(waterMesh);

  // Outer Horizon Ring Accent synced to Room Colour
  const roomAccentRingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialRoomTheme.threeRingHex),
    emissive: new THREE.Color(initialRoomTheme.threeRingHex),
    emissiveIntensity: 0.18,
    roughness: 0.3,
    metalness: 0.3,
  });

  // =========================================================================
  // CENTRAL WONDER HUB PLAZA & RAINBOW SKY ARCH
  // =========================================================================
  const hubGroup = new THREE.Group();
  scene.add(hubGroup);

  const hubCliff = new THREE.Mesh(
    new THREE.CylinderGeometry(HUB_RADIUS * 0.96, HUB_RADIUS * 1.15, HUB_HEIGHT + 0.65, 36),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.82 })
  );
  hubCliff.position.y = (HUB_HEIGHT - 0.65) / 2;
  hubCliff.receiveShadow = true;
  hubGroup.add(hubCliff);

  const hubPlaza = new THREE.Mesh(
    new THREE.CylinderGeometry(HUB_RADIUS * 0.92, HUB_RADIUS * 0.96, 0.2, 40),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 })
  );
  hubPlaza.position.y = HUB_HEIGHT - 0.03;
  hubPlaza.receiveShadow = true;
  hubGroup.add(hubPlaza);
  walkTargets.push(hubPlaza);

  const hubFoam = new THREE.Mesh(
    new THREE.RingGeometry(HUB_RADIUS * 1.12, HUB_RADIUS * 1.28, 48),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  hubFoam.rotation.x = -Math.PI / 2;
  hubFoam.position.y = 0.025;
  hubGroup.add(hubFoam);

  const hubBorderRing = new THREE.Mesh(
    new THREE.TorusGeometry(HUB_RADIUS * 0.84, 0.08, 14, 56),
    roomAccentRingMat
  );
  hubBorderRing.rotation.x = Math.PI / 2;
  hubBorderRing.position.y = HUB_HEIGHT + 0.08;
  hubGroup.add(hubBorderRing);

  // Rainbow Arch over Hub welcoming families into Wonder World
  const rainbowColors = [0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6, 0x8b5cf6];
  rainbowColors.forEach((hex, idx) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(2.55 - idx * 0.13, 0.065, 10, 36, Math.PI),
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.14,
        roughness: 0.32,
      })
    );
    arc.position.set(0, HUB_HEIGHT + 0.04, -1.65);
    hubGroup.add(arc);
  });

  // Hub Compass Pedestal + Spinning Gold Wonder Star
  const compassPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.6, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f294a, roughness: 0.35 })
  );
  compassPedestal.position.set(0, HUB_HEIGHT + 0.25, 0);
  hubGroup.add(compassPedestal);

  const starMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.65,
  });
  const hubStarGeo = new THREE.ExtrudeGeometry(createStarShape(0.42, 0.2, 5), {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  hubStarGeo.center();
  const hubStar = new THREE.Mesh(hubStarGeo, starMat);
  hubStar.position.set(0, HUB_HEIGHT + 1.05, 0);
  hubStar.castShadow = true;
  hubGroup.add(hubStar);

  // Hub Click Hitbox to return to Aerial Overview
  const hubHitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(HUB_RADIUS * 0.9, HUB_RADIUS * 0.9, 2.6, 16),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hubHitbox.position.y = HUB_HEIGHT + 1.0;
  hubHitbox.layers.set(1);
  hubHitbox.userData.worldId = 'overview';
  hubGroup.add(hubHitbox);
  pickTargets.push(hubHitbox);

  // =========================================================================
  // ARCHED WOODEN RAINBOW BRIDGES CONNECTING ARCHIPELAGO
  // =========================================================================
  const plankWoodMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 });
  const postWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });

  BRIDGE_LINKS.forEach(([a, b, lanternHex], linkIdx) => {
    const vx = b[0] - a[0];
    const vz = b[1] - a[1];
    const totalLen = Math.hypot(vx, vz);
    const ux = vx / totalLen;
    const uz = vz / totalLen;
    const trimA = linkIdx < 5 ? HUB_RADIUS * 0.82 : 3.0;
    const trimB = 3.0;
    const sx = a[0] + ux * trimA;
    const sz = a[1] + uz * trimA;
    const ex = b[0] - ux * trimB;
    const ez = b[1] - uz * trimB;
    const spanLen = Math.hypot(ex - sx, ez - sz);
    const yaw = Math.atan2(ex - sx, ez - sz);

    const steps = Math.max(8, Math.round(spanLen * 2.1));
    const lanternMat = new THREE.MeshStandardMaterial({
      color: lanternHex,
      emissive: lanternHex,
      emissiveIntensity: 0.4,
      roughness: 0.25,
    });

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = THREE.MathUtils.lerp(sx, ex, t);
      const pz = THREE.MathUtils.lerp(sz, ez, t);
      const py = HUB_HEIGHT + 0.02 + Math.sin(t * Math.PI) * 0.44;

      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, spanLen / steps + 0.08), plankWoodMat);
      plank.position.set(px, py, pz);
      plank.rotation.y = yaw;
      plank.receiveShadow = true;
      plank.castShadow = true;
      scene.add(plank);
      walkTargets.push(plank);

      // Decorative glowing guide posts on quarter intervals
      if (s === 0 || s === Math.floor(steps / 2) || s === steps) {
        const rx = Math.cos(yaw) * 0.68;
        const rz = -Math.sin(yaw) * 0.68;
        for (const side of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, py + 0.55, 8), postWoodMat);
          post.position.set(px + rx * side, (py + 0.35) / 2, pz + rz * side);
          scene.add(post);

          const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), lanternMat);
          lantern.position.set(px + rx * side, py + 0.66, pz + rz * side);
          scene.add(lantern);
        }
      }
    }
  });

  // =========================================================================
  // BUILD THE 5 REAL GAME WORLDS
  // =========================================================================
  const worldIslands: Array<{ id: Exclude<SimulatorFocusId, 'overview'>; res: IslandGroupResult }> = [];

  for (const spec of ISLAND_SPECS) {
    const center = new THREE.Vector3(spec.center[0], 0, spec.center[1]);
    let res: IslandGroupResult;
    if (spec.id === 'world_math') {
      res = buildMathMagicIsland(
        center,
        spec.radius,
        spec.plateauH,
        maxAniso,
        textures,
        pickTargets,
        shadowTex,
        starMat
      );
    } else if (spec.id === 'world_phonics') {
      res = buildPhonicsJungleIsland(
        center,
        spec.radius,
        spec.plateauH,
        maxAniso,
        textures,
        pickTargets,
        shadowTex,
        starMat
      );
    } else if (spec.id === 'world_geography') {
      res = buildGeographyIsland(
        center,
        spec.radius,
        spec.plateauH,
        maxAniso,
        textures,
        pickTargets,
        shadowTex,
        starMat
      );
    } else if (spec.id === 'world_science') {
      res = buildAnimalScienceIsland(
        center,
        spec.radius,
        spec.plateauH,
        pickTargets,
        shadowTex,
        starMat
      );
    } else {
      res = buildLogicBrainIsland(
        center,
        spec.radius,
        spec.plateauH,
        maxAniso,
        textures,
        pickTargets,
        shadowTex,
        starMat
      );
    }
    scene.add(res.group);
    walkTargets.push(res.group);
    worldIslands.push({ id: spec.id, res });
  }

  // =========================================================================
  // INSTANCED ISLAND FLORA & TROPICAL BLOOMS (Performance Pattern + computeBoundingSphere)
  // =========================================================================
  const flowerGeo = new THREE.SphereGeometry(0.12, 8, 8);
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const flowerCount = 60;
  const flowerInstanced = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const dummy = new THREE.Object3D();
  const flowerColor = new THREE.Color();
  const flowerHexes = [0xfef08a, 0xf472b6, 0x38bdf8, 0x34d399, 0xc084fc];

  for (let i = 0; i < flowerCount; i++) {
    const spec = ISLAND_SPECS[i % ISLAND_SPECS.length];
    const angle = (i * 2.39996) % (Math.PI * 2);
    const dist = 2.0 + ((i * 7) % 10) * 0.11;
    const fx = spec.center[0] + Math.cos(angle) * dist;
    const fz = spec.center[1] + Math.sin(angle) * dist;
    dummy.position.set(fx, spec.plateauH + 0.08, fz);
    dummy.scale.setScalar(0.85 + (i % 4) * 0.18);
    dummy.updateMatrix();
    flowerInstanced.setMatrixAt(i, dummy.matrix);
    flowerColor.setHex(flowerHexes[i % flowerHexes.length]);
    flowerInstanced.setColorAt(i, flowerColor);
  }
  flowerInstanced.instanceMatrix.needsUpdate = true;
  if (flowerInstanced.instanceColor) flowerInstanced.instanceColor.needsUpdate = true;
  flowerInstanced.computeBoundingSphere();
  scene.add(flowerInstanced);

  // =========================================================================
  // COLLECTIBLE GOLDEN WONDER STARS ACROSS ISLANDS & BRIDGES (15 Stars)
  // =========================================================================
  const collectibleStarGeo = new THREE.ExtrudeGeometry(createStarShape(0.28, 0.13, 5), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  collectibleStarGeo.center();
  const collectibleMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.7,
  });

  const collectibles: CollectibleStarRef[] = [];
  const spawnPositions: Array<{ pos: [number, number]; worldId: string }> = [
    // Hub bridges + islands (3 per world region = 15 total stars)
    { pos: [-5.1, 2.5], worldId: 'world_math' },
    { pos: [-9.1, 3.8], worldId: 'world_math' },
    { pos: [-11.8, 6.4], worldId: 'world_math' },

    { pos: [-3.3, -3.8], worldId: 'world_phonics' },
    { pos: [-5.5, -6.2], worldId: 'world_phonics' },
    { pos: [-8.2, -9.0], worldId: 'world_phonics' },

    { pos: [0, -5.9], worldId: 'world_geography' },
    { pos: [0, -9.8], worldId: 'world_geography' },
    { pos: [1.5, -13.1], worldId: 'world_geography' },

    { pos: [3.3, -3.8], worldId: 'world_science' },
    { pos: [5.5, -6.2], worldId: 'world_science' },
    { pos: [8.2, -9.0], worldId: 'world_science' },

    { pos: [5.1, 2.5], worldId: 'world_logic' },
    { pos: [9.1, 3.8], worldId: 'world_logic' },
    { pos: [11.8, 6.4], worldId: 'world_logic' },
  ];

  spawnPositions.forEach((sp, idx) => {
    const sy = getTerrainHeightAt(sp.pos[0], sp.pos[1]) + 0.65;
    const mesh = new THREE.Mesh(collectibleStarGeo, collectibleMat);
    mesh.position.set(sp.pos[0], sy, sp.pos[1]);
    mesh.castShadow = true;
    scene.add(mesh);
    collectibles.push({
      id: `star_${idx}`,
      mesh,
      basePos: new THREE.Vector3(sp.pos[0], sy, sp.pos[1]),
      collected: false,
      worldId: sp.worldId,
    });
  });

  // =========================================================================
  // FLUFFY SKY CLOUDS & DISTANT FLOATING BALLOON
  // =========================================================================
  const cloudGroups: THREE.Group[] = [];
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 });
  const cloudCoords: Array<[number, number, number, number]> = [
    [-16, 10.5, -15, 1.35],
    [16, 11.2, -14, 1.25],
    [-4, 12.0, -21, 1.4],
    [12, 9.8, 13, 1.05],
    [-14, 9.6, 12, 1.0],
  ];
  for (const [cx, cy, cz, sc] of cloudCoords) {
    const cg = new THREE.Group();
    const parts: Array<[number, number, number, number]> = [
      [0, 0, 0, 0.9],
      [-0.75, -0.1, 0.1, 0.68],
      [0.78, -0.12, -0.05, 0.66],
    ];
    for (const [px, py, pz, r] of parts) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      puff.position.set(px, py, pz);
      cg.add(puff);
    }
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(sc);
    scene.add(cg);
    cloudGroups.push(cg);
  }

  // =========================================================================
  // WONDER BUNNY EXPLORER AVATAR, DRIVABLE VEHICLES & TAP-TO-WALK RING
  // =========================================================================
  const bunny = buildWonderBunnyAvatar(shadowTex);
  bunny.root.position.set(0, HUB_HEIGHT + 0.05, 1.65);
  scene.add(bunny.root);

  const carRig: VehicleRigResult = buildBunnyCarRig();
  const scooterRig: VehicleRigResult = buildBunnyScooterRig();
  const hoverRig: VehicleRigResult = buildBunnyHoverRig();
  carRig.group.visible = initialVehicle === 'car';
  scooterRig.group.visible = initialVehicle === 'scooter';
  hoverRig.group.visible = initialVehicle === 'hover';
  bunny.root.add(carRig.group);
  bunny.root.add(scooterRig.group);
  bunny.root.add(hoverRig.group);

  // =========================================================================
  // CENTRAL HUB WONDER VILLAGE SHOP BOOTH & 6 INTERACTIVE NPC FRIENDS
  // =========================================================================
  const shopCoords: [number, number] = [-2.25, -1.65];
  const shopY = getTerrainHeightAt(shopCoords[0], shopCoords[1]);
  const shopBooth = buildVillageShopBooth();
  shopBooth.group.position.set(shopCoords[0], shopY, shopCoords[1]);
  shopBooth.group.rotation.y = 0.65;
  scene.add(shopBooth.group);

  const shopHitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 2.2, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  shopHitbox.position.set(shopCoords[0], shopY + 1.0, shopCoords[1]);
  shopHitbox.layers.set(1);
  shopHitbox.userData.shopTrigger = true;
  scene.add(shopHitbox);
  pickTargets.push(shopHitbox);

  interface NpcEntry {
    meta: (typeof BUNNY_NPCS)[number];
    rig: NpcCharacterRig;
    homePos: THREE.Vector3;
    homeYaw: number;
  }
  const npcEntries: NpcEntry[] = BUNNY_NPCS.map((meta) => {
    const rig = buildNpcCharacterRig(meta, shadowTex);
    const ny = getTerrainHeightAt(meta.pos[0], meta.pos[1]);
    rig.root.position.set(meta.pos[0], ny, meta.pos[1]);
    const yaw = Math.atan2(-meta.pos[0], -meta.pos[1]);
    rig.root.rotation.y = yaw;
    scene.add(rig.root);

    const npcHit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 1.75, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    npcHit.position.y = 0.85;
    npcHit.layers.set(1);
    npcHit.userData.npcId = meta.id;
    rig.root.add(npcHit);
    pickTargets.push(npcHit);

    return {
      meta,
      rig,
      homePos: new THREE.Vector3(meta.pos[0], ny, meta.pos[1]),
      homeYaw: yaw,
    };
  });

  const waypointRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.5, 24),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  waypointRing.rotation.x = -Math.PI / 2;
  waypointRing.visible = false;
  scene.add(waypointRing);

  // =========================================================================
  // BUILDABLE LIVING BUNNY CREATIONS LAYER (Persisted Across Sessions)
  // =========================================================================
  const creationsGroup = new THREE.Group();
  scene.add(creationsGroup);

  interface RenderedCreation {
    data: PlacedBunnyCreation;
    instance: CreationMeshInstance;
    spawnProgress: number;
  }
  const renderedCreations: RenderedCreation[] = [];

  const detectNearestWorldId = (x: number, z: number): SimulatorFocusId => {
    for (const spec of ISLAND_SPECS) {
      if (Math.hypot(x - spec.center[0], z - spec.center[1]) <= spec.radius + 1.0) {
        return spec.id;
      }
    }
    return 'overview';
  };

  const disposeGroupResources = (grp: THREE.Object3D) => {
    grp.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) m?.dispose();
      }
    });
  };

  const addCreationMeshToScene = (record: PlacedBunnyCreation, animatePopIn: boolean) => {
    const inst = buildBunnyCreationMesh(record.type);
    inst.group.position.set(record.x, record.y, record.z);
    inst.group.rotation.y = record.rotationY;
    inst.group.scale.setScalar(animatePopIn ? 0.08 : 1.0);
    creationsGroup.add(inst.group);
    renderedCreations.push({
      data: record,
      instance: inst,
      spawnProgress: animatePopIn ? 0 : 1,
    });
  };

  const syncRenderedCreations = (list: PlacedBunnyCreation[]) => {
    while (renderedCreations.length > 0) {
      const old = renderedCreations.pop();
      if (old) {
        creationsGroup.remove(old.instance.group);
        disposeGroupResources(old.instance.group);
      }
    }
    for (const item of list) {
      addCreationMeshToScene(item, false);
    }
  };
  syncRenderedCreations(initialCreations);

  // Interactive Action Ripple Ring (feedback when placing builds or interacting)
  const actionBurstRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 28),
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  actionBurstRing.rotation.x = -Math.PI / 2;
  scene.add(actionBurstRing);

  // Pre-allocated 3D Sparkle Burst Pool (Zero per-frame GC allocations)
  interface SparkleParticle {
    mesh: THREE.Mesh;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    maxLife: number;
  }
  const sparkleGeo = new THREE.OctahedronGeometry(0.085, 0);
  const sparklePool: SparkleParticle[] = Array.from({ length: 18 }, () => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(sparkleGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.65 };
  });

  const emitSparkles = (x: number, y: number, z: number, colorHex: number = 0xfacc15) => {
    for (let i = 0; i < sparklePool.length; i++) {
      const sp = sparklePool[i];
      const angle = (i / sparklePool.length) * Math.PI * 2 + (i % 3) * 0.25;
      const spd = 1.6 + (i % 4) * 0.65;
      sp.mesh.position.set(x, y + 0.35, z);
      sp.vx = Math.cos(angle) * spd;
      sp.vy = 2.4 + (i % 5) * 0.55;
      sp.vz = Math.sin(angle) * spd;
      sp.life = 0.62;
      sp.maxLife = 0.62;
      const mat = sp.mesh.material as THREE.MeshBasicMaterial;
      mat.color.setHex(colorHex);
      mat.opacity = 1;
      sp.mesh.scale.setScalar(1);
      sp.mesh.visible = true;
    }
  };

  // =========================================================================
  // LIVE 3D OPEN-WORLD BUILDER BLUEPRINT HOLOGRAM & PACK-UP TARGET RING
  // =========================================================================
  const ghostRoot = new THREE.Group();
  ghostRoot.visible = false;
  scene.add(ghostRoot);

  const ghostRingMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ghostRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.86, 32), ghostRingMat);
  ghostRing.rotation.x = -Math.PI / 2;
  ghostRing.position.y = 0.05;
  ghostRoot.add(ghostRing);

  const ghostArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.28, 10),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9 })
  );
  ghostArrow.rotation.x = Math.PI / 2;
  ghostArrow.position.set(0, 0.16, 0.96);
  ghostRoot.add(ghostArrow);

  const ghostModelHolder = new THREE.Group();
  ghostRoot.add(ghostModelHolder);
  let ghostTypeLoaded: BunnyCreationType | null = null;
  const ghostTintMats: THREE.MeshStandardMaterial[] = [];

  const loadGhostBlueprint = (type: BunnyCreationType | null) => {
    if (ghostTypeLoaded === type) return;
    while (ghostModelHolder.children.length > 0) {
      const child = ghostModelHolder.children[0];
      ghostModelHolder.remove(child);
      disposeGroupResources(child);
    }
    ghostTintMats.length = 0;
    ghostTypeLoaded = type;
    if (!type) return;

    const preview = buildBunnyCreationMesh(type);
    preview.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = false;
        obj.receiveShadow = false;
        const hologramMat = new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x10b981,
          emissiveIntensity: 0.55,
          transparent: true,
          opacity: 0.56,
          depthWrite: false,
          roughness: 0.25,
        });
        const oldMats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const om of oldMats) om?.dispose?.();
        obj.material = hologramMat;
        ghostTintMats.push(hologramMat);
      }
    });
    ghostModelHolder.add(preview.group);
  };

  const removeHighlightRing = new THREE.Mesh(
    new THREE.RingGeometry(0.7, 0.92, 28),
    new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  removeHighlightRing.rotation.x = -Math.PI / 2;
  removeHighlightRing.visible = false;
  scene.add(removeHighlightRing);

  // =========================================================================
  // ENGINE STATE (Overview / Open-World Explore Mode, Build & Live Actions)
  // =========================================================================
  let currentFocus: SimulatorFocusId = initialFocus;
  let currentAgeBand: SimulatorAgeBand = initialAgeBand;
  let activeTimeOfDay: WorldTimeOfDay = initialTimeOfDay;
  let activeBuildTool: BunnyCreationType | null = null;
  let buildSnapEnabled = true;
  let buildRemoveMode = false;
  let buildYawOffset = 0;
  let pointerBuildAimPos: THREE.Vector3 | null = null;
  let lastBuildStatusKey = '';
  let highlightedRemoveIdx = -1;

  let activeVehicle: BunnyVehicleType = initialVehicle;
  let companionFollow = initialCompanionFollow;
  let hoveredWorld: SimulatorFocusId | null = null;
  let isDisposed = false;
  let frameId = 0;
  let flyActive = true;
  let exploreMode = false;
  let collectedCount = 0;
  let lastProximityKey = '';
  let activeRoomSkyHex = initialRoomTheme.threeSkyHex;
  let activeRoomHemiHex = initialRoomTheme.threeHemiSkyHex;
  let isUserDraggingOrbit = false;

  const bunnyPos = bunny.root.position;
  let velX = 0;
  let velZ = 0;
  let bunnyYaw = Math.PI; // Facing slightly inward toward center star
  let bunnyVertVel = 0;
  let isGrounded = true;
  let stridePhase = 0;
  let boostTimer = 0;
  let bunnyAnimState: 'none' | 'dance' | 'rest' = 'none';
  let bunnyAnimTimer = 0;
  let actionBurstTimer = 0;
  let currentNearCreation: BunnyCreationType | null = null;

  let walkTargetPos: THREE.Vector3 | null = null;
  const waypointQueue: THREE.Vector3[] = [];
  let onRouteArrive: (() => void) | null = null;
  let joyInputX = 0;
  let joyInputZ = 0;
  const pressedKeys = new Set<string>();

  const floatingAnchorPool: FloatingWorldAnchor[] = [
    ...npcEntries.map((n) => ({ id: n.meta.id, x: 0, y: 0, visible: false, isNear: false })),
    { id: 'shop_hub', x: 0, y: 0, visible: false, isNear: false },
    ...ISLAND_SPECS.map((s) => ({ id: `portal_${s.id}`, x: 0, y: 0, visible: false, isNear: false })),
  ];

  const handleContextLost = (ev: Event) => {
    ev.preventDefault();
    onContextLost?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  const stopFlyOnUserGrab = () => {
    flyActive = false;
    isUserDraggingOrbit = true;
  };
  const endUserGrab = () => {
    isUserDraggingOrbit = false;
  };
  controls.addEventListener('start', stopFlyOnUserGrab);
  controls.addEventListener('end', endUserGrab);

  // Keyboard movement + builder rotation shortcut ('R')
  const handleKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (
      exploreMode &&
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)
    ) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
      }
    }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      pressedKeys.add(code);
      walkTargetPos = null;
      waypointQueue.length = 0;
      onRouteArrive = null;
      pointerBuildAimPos = null;
      waypointRing.visible = false;
    }
    if (code === 'Space' && exploreMode && isGrounded) {
      bunnyVertVel = 5.4;
      isGrounded = false;
    }
    if (code === 'KeyR' && exploreMode && activeBuildTool && !buildRemoveMode) {
      buildYawOffset += Math.PI / 4;
    }
  };
  const handleKeyUp = (e: KeyboardEvent) => {
    pressedKeys.delete(e.code);
  };
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  // Raycasters: Layer 1 for Island picking, Layer 0 for Tap-to-Walk / Builder ground target
  const pickRaycaster = new THREE.Raycaster();
  pickRaycaster.layers.set(1);

  const groundRaycaster = new THREE.Raycaster();
  groundRaycaster.layers.set(0);

  let lastHoverCheck = 0;
  let pointerDownPos = { x: 0, y: 0 };

  const setRayFromPointer = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    return true;
  };

  const evaluateBuildPlacement = (
    rawX: number,
    rawZ: number
  ): { x: number; y: number; z: number; valid: boolean; reason: string } => {
    const gx = buildSnapEnabled ? Math.round(rawX * 2) / 2 : rawX;
    const gz = buildSnapEnabled ? Math.round(rawZ * 2) / 2 : rawZ;
    const gy = getTerrainHeightAt(gx, gz);
    if (gy < 0.15) {
      return { x: gx, y: 0.05, z: gz, valid: false, reason: 'Move onto island land' };
    }
    for (const rc of renderedCreations) {
      if (Math.hypot(gx - rc.data.x, gz - rc.data.z) < 0.95) {
        return { x: gx, y: gy, z: gz, valid: false, reason: 'Too close to another build' };
      }
    }
    if (Math.hypot(gx - shopCoords[0], gz - shopCoords[1]) < 1.25) {
      return { x: gx, y: gy, z: gz, valid: false, reason: 'Keep shop entrance clear' };
    }
    return { x: gx, y: gy, z: gz, valid: true, reason: 'Ready to build here' };
  };

  const findCreationAtPoint = (px: number, pz: number, maxDist: number = 1.15): number => {
    let bestIdx = -1;
    let bestD = maxDist;
    for (let i = 0; i < renderedCreations.length; i++) {
      const d = Math.hypot(px - renderedCreations[i].data.x, pz - renderedCreations[i].data.z);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const pickWorldAtEvent = (e: PointerEvent): SimulatorFocusId | null => {
    if (!setRayFromPointer(e)) return null;
    pickRaycaster.setFromCamera(_rayMouse, camera);
    const hits = pickRaycaster.intersectObjects(pickTargets, false);
    if (hits.length > 0) {
      return (hits[0].object.userData.worldId as SimulatorFocusId) || null;
    }
    return null;
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (exploreMode) {
      if (activeBuildTool) {
        const now = performance.now();
        if (now - lastHoverCheck < 35) return;
        lastHoverCheck = now;
        if (!setRayFromPointer(e)) return;
        groundRaycaster.setFromCamera(_rayMouse, camera);
        const hits = groundRaycaster.intersectObjects(walkTargets, true);
        if (hits.length > 0) {
          const pt = hits[0].point;
          const clampedLen = Math.hypot(pt.x, pt.z);
          const maxR = 17.5;
          const tx = clampedLen > maxR ? (pt.x / clampedLen) * maxR : pt.x;
          const tz = clampedLen > maxR ? (pt.z / clampedLen) * maxR : pt.z;
          if (buildRemoveMode) {
            highlightedRemoveIdx = findCreationAtPoint(tx, tz, 1.35);
            renderer.domElement.style.cursor = highlightedRemoveIdx >= 0 ? 'pointer' : 'crosshair';
          } else {
            pointerBuildAimPos = new THREE.Vector3(tx, pt.y, tz);
            renderer.domElement.style.cursor = 'crosshair';
          }
        }
        return;
      }
      renderer.domElement.style.cursor = 'grab';
      return;
    }
    const now = performance.now();
    if (now - lastHoverCheck < 50) return;
    lastHoverCheck = now;
    const hit = pickWorldAtEvent(e);
    if (hit !== hoveredWorld) {
      hoveredWorld = hit;
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      onHoverWorld?.(hit);
    }
  };

  const handlePointerDown = (e: PointerEvent) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  const triggerBurstAt = (x: number, y: number, z: number, colorHex: number = 0xfacc15) => {
    actionBurstRing.position.set(x, y + 0.08, z);
    actionBurstRing.scale.setScalar(0.5);
    actionBurstTimer = 0.75;
    emitSparkles(x, y, z, colorHex);
  };

  const spawnCreationAt = (
    type: BunnyCreationType,
    px: number,
    pz: number,
    rotY: number
  ): PlacedBunnyCreation | null => {
    const check = evaluateBuildPlacement(px, pz);
    if (!check.valid) return null;
    const record: PlacedBunnyCreation = {
      id: `crt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      x: Number(check.x.toFixed(2)),
      y: Number(check.y.toFixed(2)),
      z: Number(check.z.toFixed(2)),
      rotationY: Number(rotY.toFixed(2)),
      worldId: detectNearestWorldId(check.x, check.z),
      createdAt: Date.now(),
    };
    addCreationMeshToScene(record, true);
    triggerBurstAt(record.x, record.y, record.z, 0x34d399);
    onCreationsChange?.(renderedCreations.map((rc) => rc.data));
    return record;
  };

  const removeCreationByIndex = (idx: number): PlacedBunnyCreation | null => {
    if (idx < 0 || idx >= renderedCreations.length) return null;
    const [removed] = renderedCreations.splice(idx, 1);
    if (!removed) return null;
    creationsGroup.remove(removed.instance.group);
    disposeGroupResources(removed.instance.group);
    triggerBurstAt(removed.data.x, removed.data.y, removed.data.z, 0xfb7185);
    highlightedRemoveIdx = -1;
    onCreationsChange?.(
      renderedCreations.map((rc) => rc.data),
      { removed: true }
    );
    return removed.data;
  };

  const handlePointerUp = (e: PointerEvent) => {
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 8) return; // Ignore orbit drags

    if (exploreMode) {
      if (!setRayFromPointer(e)) return;

      // Check direct clicks on NPCs or Shop Booth first (unless actively bulldozing)
      if (!buildRemoveMode) {
        pickRaycaster.setFromCamera(_rayMouse, camera);
        const interactiveHits = pickRaycaster.intersectObjects(pickTargets, false);
        if (interactiveHits.length > 0) {
          const hitObj = interactiveHits[0].object;
          if (hitObj.userData.npcId) {
            onNpcTalkRequest?.(hitObj.userData.npcId as BunnyNpcId);
            return;
          }
          if (hitObj.userData.shopTrigger) {
            onShopOpenRequest?.();
            return;
          }
        }
      }

      groundRaycaster.setFromCamera(_rayMouse, camera);
      const hits = groundRaycaster.intersectObjects(walkTargets, true);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const clampedLen = Math.hypot(pt.x, pt.z);
        const maxR = 17.5;
        const tx = clampedLen > maxR ? (pt.x / clampedLen) * maxR : pt.x;
        const tz = clampedLen > maxR ? (pt.z / clampedLen) * maxR : pt.z;

        if (activeBuildTool) {
          if (buildRemoveMode) {
            const targetIdx = findCreationAtPoint(tx, tz, 1.45);
            if (targetIdx >= 0) {
              removeCreationByIndex(targetIdx);
            }
            return;
          }
          const rot = Math.atan2(bunnyPos.x - tx, bunnyPos.z - tz) + buildYawOffset;
          spawnCreationAt(activeBuildTool, tx, tz, rot);
          return;
        }

        const ty = getTerrainHeightAt(tx, tz);
        bunnyAnimState = 'none';
        walkTargetPos = new THREE.Vector3(tx, ty, tz);
        waypointRing.position.set(tx, ty + 0.08, tz);
        waypointRing.visible = true;
      }
      return;
    }

    const hit = pickWorldAtEvent(e);
    if (hit) {
      flyTo(hit);
      onSelectWorld?.(hit);
    }
  };

  renderer.domElement.addEventListener('pointermove', handlePointerMove);
  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  renderer.domElement.addEventListener('pointerup', handlePointerUp);

  const flyTo = (focus: SimulatorFocusId) => {
    currentFocus = focus;
    if (!exploreMode) {
      const preset = getResponsivePreset(focus, camera.aspect || 1);
      _camTargetPos.set(...preset.pos);
      _camTargetLook.set(...preset.target);
      flyActive = true;
    }
  };

  const setExplore = (enabled: boolean) => {
    exploreMode = enabled;
    onExploreModeChange?.(enabled);
    if (enabled) {
      controls.autoRotate = false;
      controls.minDistance = 2.8;
      controls.maxDistance = 11.5;
      controls.maxPolarAngle = Math.PI * 0.43;
      flyActive = false;
    } else {
      walkTargetPos = null;
      waypointQueue.length = 0;
      onRouteArrive = null;
      boostTimer = 0;
      activeBuildTool = null;
      buildRemoveMode = false;
      ghostRoot.visible = false;
      removeHighlightRing.visible = false;
      waypointRing.visible = false;
      camera.fov = getResponsiveFov(camera.aspect || 1);
      camera.updateProjectionMatrix();
      controls.minDistance = 4.2;
      controls.maxDistance = (camera.aspect || 1) < 1.0 ? 38 : 30;
      flyTo(currentFocus);
    }
  };

  const spawnAtWorld = (worldId: SimulatorFocusId) => {
    if (worldId === 'overview') {
      bunnyPos.set(0, getTerrainHeightAt(0, 1.7), 1.7);
      bunnyYaw = Math.PI;
    } else {
      const spec = ISLAND_SPECS.find((s) => s.id === worldId);
      if (spec) {
        const sx = spec.center[0] + spec.spawnOffset[0];
        const sz = spec.center[1] + spec.spawnOffset[1];
        bunnyPos.set(sx, getTerrainHeightAt(sx, sz), sz);
        bunnyYaw = Math.atan2(spec.center[0] - sx, spec.center[1] - sz);
        currentFocus = spec.id;
        onSelectWorld?.(spec.id);
      }
    }
    walkTargetPos = null;
    waypointQueue.length = 0;
    onRouteArrive = null;
    waypointRing.visible = false;

    // Position camera smoothly behind Wonder Bunny right away for open-world dive feel
    const behindDist = (camera.aspect || 1) < 0.85 ? 6.6 : 5.4;
    const heightOff = (camera.aspect || 1) < 0.85 ? 3.5 : 2.9;
    camera.position.set(
      bunnyPos.x - Math.sin(bunnyYaw) * behindDist,
      bunnyPos.y + heightOff,
      bunnyPos.z - Math.cos(bunnyYaw) * behindDist
    );
    controls.target.set(bunnyPos.x, bunnyPos.y + 0.9, bunnyPos.z);
  };

  flyTo(initialFocus);

  // ResizeObserver
  const handleResize = () => {
    if (isDisposed) return;
    const w = Math.max(container.clientWidth || 800, 280);
    const h = Math.max(container.clientHeight || 420, 300);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.fov = getResponsiveFov(aspect);
    if (!exploreMode) {
      controls.maxDistance = aspect < 1.0 ? 38 : 30;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (flyActive && !exploreMode) {
      const preset = getResponsivePreset(currentFocus, aspect);
      _camTargetPos.set(...preset.pos);
      _camTargetLook.set(...preset.target);
    }
  };
  const resizeObs = new ResizeObserver(handleResize);
  resizeObs.observe(container);

  // =========================================================================
  // ANIMATION LOOP (Zero-GC + Software WebGL afterDraw Pacing)
  // =========================================================================
  const clock = new THREE.Clock();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (isDisposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  const updateExplorerPhysics = (dt: number, elapsed: number) => {
    // Compute movement input relative to camera forward/right (supports 360° analog joystick + keyboard + tap-to-walk)
    let inX = joyInputX;
    let inZ = joyInputZ;
    if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) inX -= 1;
    if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) inX += 1;
    if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) inZ += 1;
    if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) inZ -= 1;

    _moveDir.set(0, 0, 0);
    let inputStrength = 0;

    if (exploreMode && (Math.abs(inX) > 0.04 || Math.abs(inZ) > 0.04)) {
      const mag = Math.min(1, Math.hypot(inX, inZ));
      camera.getWorldDirection(_camForward);
      _camForward.y = 0;
      if (_camForward.lengthSq() < 0.001) _camForward.set(0, 0, -1);
      _camForward.normalize();
      _camRight.crossVectors(_camForward, _upAxis).normalize();

      _moveDir.addScaledVector(_camRight, inX);
      _moveDir.addScaledVector(_camForward, inZ);
      if (_moveDir.lengthSq() > 0.001) {
        _moveDir.normalize();
        inputStrength = mag;
      }
    } else if (exploreMode && walkTargetPos) {
      const dx = walkTargetPos.x - bunnyPos.x;
      const dz = walkTargetPos.z - bunnyPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.28) {
        _moveDir.set(dx / dist, 0, dz / dist);
        inputStrength = dist < 0.9 ? Math.max(0.4, dist / 0.9) : 1;
      } else {
        if (waypointQueue.length > 0) {
          const nextWp = waypointQueue.shift()!;
          walkTargetPos = nextWp;
          waypointRing.position.set(nextWp.x, nextWp.y + 0.08, nextWp.z);
          waypointRing.visible = true;
          const ndx = walkTargetPos.x - bunnyPos.x;
          const ndz = walkTargetPos.z - bunnyPos.z;
          const nd = Math.hypot(ndx, ndz);
          if (nd > 0.05) {
            _moveDir.set(ndx / nd, 0, ndz / nd);
            inputStrength = 1;
          }
        } else {
          walkTargetPos = null;
          waypointRing.visible = false;
          if (onRouteArrive) {
            const cb = onRouteArrive;
            onRouteArrive = null;
            cb();
          }
        }
      }
    }

    if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
    const boostMult = boostTimer > 0 ? 1.65 : 1.0;

    const topSpeed =
      (activeVehicle === 'car'
        ? 8.4
        : activeVehicle === 'hover'
          ? 7.2
          : activeVehicle === 'scooter'
            ? 6.7
            : 5.1) * boostMult;

    const targetVX = _moveDir.x * topSpeed * inputStrength;
    const targetVZ = _moveDir.z * topSpeed * inputStrength;
    const dampRate = inputStrength > 0.05 ? 9.5 : 12.0;
    velX = THREE.MathUtils.damp(velX, targetVX, dampRate, dt);
    velZ = THREE.MathUtils.damp(velZ, targetVZ, dampRate, dt);

    const speed = Math.hypot(velX, velZ);
    const isMoving = speed > 0.18;

    if (speed > 0.02 && exploreMode) {
      const nextX = bunnyPos.x + velX * dt;
      const nextZ = bunnyPos.z + velZ * dt;
      const radialDist = Math.hypot(nextX, nextZ);
      if (radialDist <= 17.8) {
        bunnyPos.x = nextX;
        bunnyPos.z = nextZ;
      } else {
        velX = 0;
        velZ = 0;
      }

      if (speed > 0.25) {
        const desiredYaw = Math.atan2(velX, velZ);
        let angleDiff = desiredYaw - bunnyYaw;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        bunnyYaw += angleDiff * Math.min(1, dt * (activeVehicle === 'car' ? 9.5 : 12));
      }
      stridePhase += dt * (speed * 2.5);
    } else {
      stridePhase = 0;
    }

    // Terrain Gravity & Grounded Check
    const groundY = getTerrainHeightAt(bunnyPos.x, bunnyPos.z);
    if (!isGrounded || bunnyPos.y > groundY + 0.02) {
      bunnyVertVel -= 15.5 * dt;
      bunnyPos.y += bunnyVertVel * dt;
      if (bunnyPos.y <= groundY) {
        bunnyPos.y = groundY;
        bunnyVertVel = 0;
        isGrounded = true;
      }
    } else {
      bunnyPos.y = THREE.MathUtils.damp(bunnyPos.y, groundY, 16, dt);
    }

    bunny.root.rotation.y = bunnyYaw;

    // Spin wheels & animate vehicle headlights
    const currentRig =
      activeVehicle === 'car' ? carRig : activeVehicle === 'scooter' ? scooterRig : hoverRig;
    if (activeVehicle !== 'walk') {
      for (const w of currentRig.wheels) {
        w.rotation.x += speed * dt * 4.4;
      }
      const headBoost = activeTimeOfDay === 'night' ? 1.9 : activeTimeOfDay === 'sunset' ? 1.2 : 0.65;
      for (const hm of currentRig.headlightMats) {
        hm.emissiveIntensity = headBoost;
      }
    }

    // Bunny Posture: Seated in Roadster Car, Riding Scooter/Hoverboard, Walking, Dancing, or Resting
    if (activeVehicle === 'car') {
      bunnyAnimState = 'none';
      const driveSide = companionFollow ? -0.26 : 0;
      bunny.bodyGroup.position.set(driveSide, 0.26 + (isMoving ? Math.sin(elapsed * 22) * 0.012 : 0), -0.15);
      bunny.bodyGroup.rotation.y = 0;
      bunny.leftFoot.position.z = 0.14;
      bunny.rightFoot.position.z = 0.14;
      bunny.leftArm.rotation.x = -0.65;
      bunny.rightArm.rotation.x = -0.65;
      bunny.leftEar.rotation.x = -0.15 - Math.min(0.45, speed * 0.05);
      bunny.rightEar.rotation.x = -0.15 - Math.min(0.45, speed * 0.05);
    } else if (activeVehicle === 'scooter') {
      bunnyAnimState = 'none';
      bunny.bodyGroup.position.set(0, 0.24, -0.05);
      bunny.bodyGroup.rotation.y = 0;
      bunny.leftArm.rotation.x = -0.78;
      bunny.rightArm.rotation.x = -0.78;
      bunny.leftFoot.position.z = 0.08;
      bunny.rightFoot.position.z = -0.06;
      bunny.leftEar.rotation.x = -0.18 - Math.min(0.4, speed * 0.045);
      bunny.rightEar.rotation.x = -0.18 - Math.min(0.4, speed * 0.045);
    } else if (activeVehicle === 'hover') {
      bunnyAnimState = 'none';
      const bob = Math.sin(elapsed * 4.2) * 0.07;
      hoverRig.group.position.y = bob;
      bunny.bodyGroup.position.set(0, 0.28 + bob, 0);
      bunny.bodyGroup.rotation.y = 0.25;
      bunny.leftArm.rotation.z = 0.48;
      bunny.rightArm.rotation.z = -0.48;
      bunny.leftEar.rotation.x = -0.25;
      bunny.rightEar.rotation.x = -0.25;
    } else {
      bunny.bodyGroup.position.x = 0;
      bunny.bodyGroup.position.z = 0;
      if (isMoving && isGrounded) {
        bunnyAnimState = 'none';
        const swing = Math.sin(stridePhase);
        bunny.bodyGroup.position.y = Math.abs(swing) * 0.1;
        bunny.bodyGroup.rotation.y = 0;
        bunny.leftFoot.position.z = 0.04 + swing * 0.14;
        bunny.rightFoot.position.z = 0.04 - swing * 0.14;
        bunny.leftArm.rotation.x = -swing * 0.55;
        bunny.rightArm.rotation.x = swing * 0.55;
        bunny.leftEar.rotation.x = -0.25 + Math.cos(stridePhase) * 0.18;
        bunny.rightEar.rotation.x = -0.25 - Math.cos(stridePhase) * 0.18;
      } else if (bunnyAnimState === 'dance') {
        bunnyAnimTimer -= dt;
        bunny.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 9)) * 0.24;
        bunny.bodyGroup.rotation.y = (2.2 - Math.max(0, bunnyAnimTimer)) * Math.PI * 2;
        bunny.leftArm.rotation.z = 1.2 + Math.sin(elapsed * 12) * 0.45;
        bunny.rightArm.rotation.z = -1.2 - Math.sin(elapsed * 12) * 0.45;
        if (bunnyAnimTimer <= 0) {
          bunnyAnimState = 'none';
          bunny.bodyGroup.rotation.y = 0;
          bunny.leftArm.rotation.z = 0.26;
          bunny.rightArm.rotation.z = -0.26;
        }
      } else if (bunnyAnimState === 'rest') {
        bunny.bodyGroup.position.y = -0.14 + Math.sin(elapsed * 2.2) * 0.025;
        bunny.leftEar.rotation.x = -0.45;
        bunny.rightEar.rotation.x = -0.45;
      } else {
        bunny.bodyGroup.position.y = Math.sin(elapsed * 2.5) * 0.025;
        bunny.bodyGroup.rotation.y = THREE.MathUtils.damp(bunny.bodyGroup.rotation.y, 0, 10, dt);
        bunny.leftFoot.position.z = THREE.MathUtils.damp(bunny.leftFoot.position.z, 0.04, 10, dt);
        bunny.rightFoot.position.z = THREE.MathUtils.damp(bunny.rightFoot.position.z, 0.04, 10, dt);
        bunny.leftArm.rotation.x = THREE.MathUtils.damp(bunny.leftArm.rotation.x, 0, 10, dt);
        bunny.rightArm.rotation.x = THREE.MathUtils.damp(bunny.rightArm.rotation.x, 0, 10, dt);
        bunny.leftArm.rotation.z = THREE.MathUtils.damp(bunny.leftArm.rotation.z, 0.26, 10, dt);
        bunny.rightArm.rotation.z = THREE.MathUtils.damp(bunny.rightArm.rotation.z, -0.26, 10, dt);
        bunny.leftEar.rotation.x = -0.1 + Math.sin(elapsed * 2.2) * 0.05;
        bunny.rightEar.rotation.x = -0.1 + Math.cos(elapsed * 2.2) * 0.05;
      }
    }

    // Animate 6 Interactive NPC Friends + Bella Bunny Hang-Out / Car Passenger Ride-Along
    npcEntries.forEach((npc, idx) => {
      npc.rig.beaconOrb.rotation.y = elapsed * 2.0 + idx;
      npc.rig.beaconOrb.position.y = 1.48 + Math.sin(elapsed * 2.6 + idx) * 0.09;

      if (npc.meta.id === 'npc_bella' && companionFollow && exploreMode) {
        if (activeVehicle === 'car') {
          // Sit adorably inside the Roadster passenger seat beside Wonder Bunny
          const off = carRig.passengerSeatOffset;
          const sinY = Math.sin(bunnyYaw);
          const cosY = Math.cos(bunnyYaw);
          const worldSeatX = bunnyPos.x + off.x * cosY + off.z * sinY;
          const worldSeatZ = bunnyPos.z - off.x * sinY + off.z * cosY;
          npc.rig.root.position.set(worldSeatX, bunnyPos.y + off.y, worldSeatZ);
          npc.rig.root.rotation.y = bunnyYaw;
          npc.rig.root.scale.setScalar(0.84);
          npc.rig.ringMesh.visible = false;
          npc.rig.beaconOrb.visible = false;
          npc.rig.bodyGroup.position.y = 0;
        } else {
          // Walk/hop behind Wonder Bunny smoothly across islands & bridges
          npc.rig.root.scale.setScalar(1.0);
          npc.rig.ringMesh.visible = true;
          npc.rig.beaconOrb.visible = true;
          const followDist = 1.28;
          const targetX = bunnyPos.x - Math.sin(bunnyYaw) * followDist + Math.cos(bunnyYaw) * 0.35;
          const targetZ = bunnyPos.z - Math.cos(bunnyYaw) * followDist - Math.sin(bunnyYaw) * 0.35;
          npc.rig.root.position.x = THREE.MathUtils.damp(npc.rig.root.position.x, targetX, 4.8, dt);
          npc.rig.root.position.z = THREE.MathUtils.damp(npc.rig.root.position.z, targetZ, 4.8, dt);
          const bellaY = getTerrainHeightAt(npc.rig.root.position.x, npc.rig.root.position.z);
          npc.rig.root.position.y = THREE.MathUtils.damp(npc.rig.root.position.y, bellaY, 12, dt);

          const toBunnyDist = Math.hypot(
            bunnyPos.x - npc.rig.root.position.x,
            bunnyPos.z - npc.rig.root.position.z
          );
          const lookYaw = Math.atan2(
            bunnyPos.x - npc.rig.root.position.x,
            bunnyPos.z - npc.rig.root.position.z
          );
          npc.rig.root.rotation.y = lookYaw;
          npc.rig.bodyGroup.position.y =
            toBunnyDist > 1.45 ? Math.abs(Math.sin(elapsed * 9)) * 0.08 : Math.sin(elapsed * 2.5) * 0.03;
        }
      } else {
        npc.rig.root.scale.setScalar(1.0);
        npc.rig.ringMesh.visible = true;
        npc.rig.beaconOrb.visible = true;
        npc.rig.root.position.x = THREE.MathUtils.damp(npc.rig.root.position.x, npc.homePos.x, 4, dt);
        npc.rig.root.position.z = THREE.MathUtils.damp(npc.rig.root.position.z, npc.homePos.z, 4, dt);
        npc.rig.root.position.y = THREE.MathUtils.damp(npc.rig.root.position.y, npc.homePos.y, 10, dt);
        npc.rig.bodyGroup.position.y = Math.sin(elapsed * 2.2 + idx * 1.1) * 0.035;

        // Turn gently toward Wonder Bunny when nearby
        const distToBunny = Math.hypot(
          bunnyPos.x - npc.rig.root.position.x,
          bunnyPos.z - npc.rig.root.position.z
        );
        if (exploreMode && distToBunny < 3.2) {
          const faceYaw = Math.atan2(
            bunnyPos.x - npc.rig.root.position.x,
            bunnyPos.z - npc.rig.root.position.z
          );
          npc.rig.root.rotation.y = faceYaw;
        } else {
          npc.rig.root.rotation.y = npc.homeYaw;
        }
      }
    });

    // Contact shadow tracks water / island elevation under bunny
    bunny.shadowBlob.position.y = Math.max(-0.04, groundY - bunnyPos.y) + 0.03;

    // Waypoint marker pulse
    if (waypointRing.visible) {
      const pulse = 0.9 + Math.sin(elapsed * 6) * 0.15;
      waypointRing.scale.setScalar(pulse);
    }

    // Action Burst Ring & Pre-Allocated 3D Sparkle Pool Animation
    if (actionBurstTimer > 0) {
      actionBurstTimer = Math.max(0, actionBurstTimer - dt);
      const prog = 1 - actionBurstTimer / 0.75;
      actionBurstRing.scale.setScalar(0.6 + prog * 1.9);
      (actionBurstRing.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * 0.85;
    } else {
      (actionBurstRing.material as THREE.MeshBasicMaterial).opacity = 0;
    }

    for (let i = 0; i < sparklePool.length; i++) {
      const sp = sparklePool[i];
      if (sp.life <= 0) continue;
      sp.life = Math.max(0, sp.life - dt);
      sp.vy -= 5.8 * dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      sp.mesh.rotation.y += dt * 7;
      const ratio = sp.life / sp.maxLife;
      sp.mesh.scale.setScalar(Math.max(0.05, ratio));
      (sp.mesh.material as THREE.MeshBasicMaterial).opacity = ratio;
      if (sp.life === 0) sp.mesh.visible = false;
    }

    // Live 3D Ghost Blueprint Preview & Pack-Up Selection Ring
    if (exploreMode && activeBuildTool) {
      if (buildRemoveMode) {
        ghostRoot.visible = false;
        const targetIdx =
          highlightedRemoveIdx >= 0 && highlightedRemoveIdx < renderedCreations.length
            ? highlightedRemoveIdx
            : findCreationAtPoint(bunnyPos.x, bunnyPos.z, 2.6);
        if (targetIdx >= 0) {
          const rc = renderedCreations[targetIdx];
          removeHighlightRing.visible = true;
          removeHighlightRing.position.set(rc.data.x, rc.data.y + 0.06, rc.data.z);
          removeHighlightRing.scale.setScalar(1.0 + Math.sin(elapsed * 6) * 0.08);
          const statusKey = `rem_1_${buildSnapEnabled}_${Math.round((buildYawOffset * 180) / Math.PI)}`;
          if (statusKey !== lastBuildStatusKey) {
            lastBuildStatusKey = statusKey;
            onBuildStatusChange?.({
              valid: true,
              reason: 'Tap red-ringed item to pack up',
              snapEnabled: buildSnapEnabled,
              removeMode: true,
              angleDeg: Math.round(((buildYawOffset * 180) / Math.PI) % 360),
            });
          }
        } else {
          removeHighlightRing.visible = false;
          const statusKey = `rem_0_${buildSnapEnabled}`;
          if (statusKey !== lastBuildStatusKey) {
            lastBuildStatusKey = statusKey;
            onBuildStatusChange?.({
              valid: false,
              reason: 'Move near or click a build to pack up',
              snapEnabled: buildSnapEnabled,
              removeMode: true,
              angleDeg: Math.round(((buildYawOffset * 180) / Math.PI) % 360),
            });
          }
        }
      } else {
        removeHighlightRing.visible = false;
        loadGhostBlueprint(activeBuildTool);
        const aimX = pointerBuildAimPos
          ? pointerBuildAimPos.x
          : bunnyPos.x + Math.sin(bunnyYaw) * 1.65;
        const aimZ = pointerBuildAimPos
          ? pointerBuildAimPos.z
          : bunnyPos.z + Math.cos(bunnyYaw) * 1.65;
        const check = evaluateBuildPlacement(aimX, aimZ);
        const desiredRot =
          (pointerBuildAimPos
            ? Math.atan2(bunnyPos.x - check.x, bunnyPos.z - check.z)
            : bunnyYaw + Math.PI) + buildYawOffset;

        if (!ghostRoot.visible) {
          ghostRoot.position.set(check.x, check.y + 0.03, check.z);
          ghostRoot.rotation.y = desiredRot;
          ghostRoot.visible = true;
        } else {
          ghostRoot.position.x = THREE.MathUtils.damp(ghostRoot.position.x, check.x, 16, dt);
          ghostRoot.position.y = THREE.MathUtils.damp(ghostRoot.position.y, check.y + 0.03, 16, dt);
          ghostRoot.position.z = THREE.MathUtils.damp(ghostRoot.position.z, check.z, 16, dt);
          let diff = desiredRot - ghostRoot.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          ghostRoot.rotation.y += diff * Math.min(1, dt * 14);
        }
        ghostModelHolder.position.y = Math.sin(elapsed * 4.2) * 0.04;
        ghostRingMat.color.setHex(check.valid ? 0x10b981 : 0xef4444);
        for (let m = 0; m < ghostTintMats.length; m++) {
          ghostTintMats[m].color.setHex(check.valid ? 0x34d399 : 0xf87171);
          ghostTintMats[m].emissive.setHex(check.valid ? 0x10b981 : 0xef4444);
        }

        const deg = ((Math.round((buildYawOffset * 180) / Math.PI) % 360) + 360) % 360;
        const statusKey = `${check.valid}_${check.reason}_${buildSnapEnabled}_0_${deg}`;
        if (statusKey !== lastBuildStatusKey) {
          lastBuildStatusKey = statusKey;
          onBuildStatusChange?.({
            valid: check.valid,
            reason: check.reason,
            snapEnabled: buildSnapEnabled,
            removeMode: false,
            angleDeg: deg,
          });
        }
      }
    } else {
      ghostRoot.visible = false;
      removeHighlightRing.visible = false;
    }

    // Animate Placed Creations (Elastic pop-in, warm lantern glow, spinning monument stars, cottage chimney smoke)
    const warmBoost = activeTimeOfDay === 'night' ? 2.2 : activeTimeOfDay === 'sunset' ? 1.35 : 0.45;
    for (const rc of renderedCreations) {
      if (rc.spawnProgress < 1) {
        rc.spawnProgress = Math.min(1, rc.spawnProgress + dt * 3.8);
        const s = 1 - Math.pow(1 - rc.spawnProgress, 3);
        rc.instance.group.scale.setScalar(Math.max(0.08, s));
      }
      if (rc.instance.spinTarget) {
        rc.instance.spinTarget.rotation.y = elapsed * 1.4;
      }
      if (rc.instance.smokePuffs) {
        for (let p = 0; p < rc.instance.smokePuffs.length; p++) {
          const puff = rc.instance.smokePuffs[p];
          const phase = ((elapsed * 0.42 + (puff.userData.phaseOffset || 0)) % 1);
          puff.position.y = 1.46 + phase * 0.72;
          puff.position.x = 0.32 + Math.sin(elapsed * 1.8 + p) * 0.045;
          puff.scale.setScalar(0.75 + phase * 0.75);
          (puff.material as THREE.MeshStandardMaterial).opacity = (1 - phase) * 0.58;
        }
      }
      for (const wm of rc.instance.warmMats) {
        wm.emissiveIntensity = THREE.MathUtils.damp(wm.emissiveIntensity, warmBoost, 4, dt);
      }
    }

    // Collectible Stars Pickup Check (generous kid-friendly magnet aura)
    for (const st of collectibles) {
      if (st.collected) continue;
      st.mesh.rotation.y = elapsed * 2.1 + st.basePos.x;
      st.mesh.position.y = st.basePos.y + Math.sin(elapsed * 3.0 + st.basePos.z) * 0.12;
      if (exploreMode) {
        const dx = bunnyPos.x - st.mesh.position.x;
        const dz = bunnyPos.z - st.mesh.position.z;
        if (Math.hypot(dx, dz) < 1.55 && Math.abs(bunnyPos.y + 0.5 - st.mesh.position.y) < 1.75) {
          st.collected = true;
          st.mesh.visible = false;
          collectedCount++;
          triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
          onStarCollected?.(collectedCount, collectibles.length, st.worldId);
        }
      }
    }

    // Proximity Island / Portal / NPC / Village Shop / Cozy Cottage Detection
    if (exploreMode) {
      let activeSpec: IslandSpec | null = null;
      let nearPortal = false;
      for (const spec of ISLAND_SPECS) {
        const distCenter = Math.hypot(bunnyPos.x - spec.center[0], bunnyPos.z - spec.center[1]);
        if (distCenter <= spec.radius + 0.9) {
          activeSpec = spec;
          const pWorldX = spec.center[0] + spec.portalLocal[0];
          const pWorldZ = spec.center[1] + spec.portalLocal[1];
          if (Math.hypot(bunnyPos.x - pWorldX, bunnyPos.z - pWorldZ) <= 1.85) {
            nearPortal = true;
          }
          break;
        }
      }

      let nearCreation: BunnyCreationType | null = null;
      let bestCreationDist = 2.05;
      for (const rc of renderedCreations) {
        const d = Math.hypot(bunnyPos.x - rc.data.x, bunnyPos.z - rc.data.z);
        if (d <= bestCreationDist) {
          bestCreationDist = d;
          nearCreation = rc.data.type;
        }
      }
      currentNearCreation = nearCreation;

      let nearestNpcId: BunnyNpcId | null = null;
      let bestNpcDist = 2.45;
      for (const npc of npcEntries) {
        if (npc.meta.id === 'npc_bella' && companionFollow) continue;
        const d = Math.hypot(bunnyPos.x - npc.rig.root.position.x, bunnyPos.z - npc.rig.root.position.z);
        if (d <= bestNpcDist) {
          bestNpcDist = d;
          nearestNpcId = npc.meta.id;
        }
      }

      const nearShop = Math.hypot(bunnyPos.x - shopCoords[0], bunnyPos.z - shopCoords[1]) <= 2.45;

      const key = `${activeSpec ? activeSpec.id : 'hub'}_${nearPortal ? 'p' : 'i'}_${nearCreation || 'none'}_${nearestNpcId || 'nonpc'}_${nearShop ? 'shop' : 'noshop'}`;
      if (key !== lastProximityKey) {
        lastProximityKey = key;
        if (activeSpec) {
          if (activeSpec.id !== currentFocus) {
            currentFocus = activeSpec.id;
            onSelectWorld?.(activeSpec.id);
          }
          onProximityChange?.({
            worldId: activeSpec.id,
            gameId: activeSpec.featuredGameId,
            gameTitle: activeSpec.featuredGameTitle,
            landmarkLabel: activeSpec.landmarkLabel,
            nearCreationType: nearCreation,
            nearPortal,
            nearNpcId: nearestNpcId,
            nearShop,
          });
        } else if (nearCreation || nearestNpcId || nearShop) {
          onProximityChange?.({
            worldId: 'overview',
            nearCreationType: nearCreation,
            nearPortal: false,
            nearNpcId: nearestNpcId,
            nearShop,
          });
        } else {
          onProximityChange?.(null);
        }
      }
    }

    // Smooth 3rd-Person Chase Camera Follow in Explore Mode
    // Zero sideways camera drift when steering laterally; gently aligns behind Bunny when driving straight ahead or auto-cruising!
    if (exploreMode) {
      _desiredChaseLook.set(bunnyPos.x, bunnyPos.y + 0.85, bunnyPos.z);
      _desiredChasePos.copy(camera.position).sub(controls.target);
      const flatLen = Math.hypot(_desiredChasePos.x, _desiredChasePos.z);
      const vehicleDistBoost = activeVehicle === 'car' ? 0.9 : 0;
      const targetFlatDist = ((camera.aspect || 1) < 0.85 ? 6.2 : 5.1) + vehicleDistBoost;
      if (flatLen > 0.01) {
        const scale = THREE.MathUtils.damp(flatLen, targetFlatDist, 4.5, dt) / flatLen;
        _desiredChasePos.x *= scale;
        _desiredChasePos.z *= scale;
      } else {
        _desiredChasePos.set(0, 2.8, targetFlatDist);
      }

      const cruisingStraightOrAuto =
        Boolean(walkTargetPos) || (inZ > 0.65 && Math.abs(inX) < 0.28);
      if (!isUserDraggingOrbit && speed > 1.3 && cruisingStraightOrAuto) {
        const curCamAngle = Math.atan2(_desiredChasePos.x, _desiredChasePos.z);
        const targetBehindAngle = bunnyYaw + Math.PI;
        let diff = targetBehindAngle - curCamAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const blendedAngle = curCamAngle + diff * Math.min(1, dt * 1.15);
        const r = Math.hypot(_desiredChasePos.x, _desiredChasePos.z);
        _desiredChasePos.x = Math.sin(blendedAngle) * r;
        _desiredChasePos.z = Math.cos(blendedAngle) * r;
      }

      _desiredChasePos.y = THREE.MathUtils.clamp(_desiredChasePos.y, 1.8, 6.2);
      _desiredChasePos.add(_desiredChaseLook);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredChaseLook.x, 9, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredChaseLook.y, 9, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredChaseLook.z, 9, dt);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredChasePos.x, 7.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredChasePos.y, 7.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredChasePos.z, 7.2, dt);

      // Subtle dynamic FOV widening during Turbo Dash for tactile open-world speed feel
      const baseFov = getResponsiveFov(camera.aspect || 1);
      const targetFov = boostTimer > 0 ? baseFov + 5 : baseFov;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, dt);
        camera.updateProjectionMatrix();
      }
    }
  };

  const tick = () => {
    if (isDisposed) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Smooth Room Colour + Time-of-Day Atmosphere Transitions
    if (activeTimeOfDay === 'sunset') {
      _skyTarget.set('#FDBA74');
      _hemiTarget.set('#FED7AA');
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 1.55, 4, dt);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.7, 4, dt);
    } else if (activeTimeOfDay === 'night') {
      _skyTarget.set('#1E293B');
      _hemiTarget.set('#60A5FA');
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 0.72, 4, dt);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.48, 4, dt);
    } else {
      _skyTarget.set(activeRoomSkyHex);
      _hemiTarget.set(activeRoomHemiHex);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 2.25, 4, dt);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.85, 4, dt);
    }

    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(_skyTarget, Math.min(1, dt * 6));
    }
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(_skyTarget, Math.min(1, dt * 6));
    }
    hemiLight.color.lerp(_hemiTarget, Math.min(1, dt * 6));
    lagoonFloorMat.color.lerp(_groundTarget, Math.min(1, dt * 6));
    roomAccentRingMat.color.lerp(_ringTarget, Math.min(1, dt * 6));
    roomAccentRingMat.emissive.lerp(_ringTarget, Math.min(1, dt * 6));

    // Gentle Lagoon Water Shimmer
    waterMesh.position.y = Math.sin(elapsed * 1.1) * 0.02;

    if (!exploreMode && flyActive) {
      const k = 4.6;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, k, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, k, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, k, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x, k, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y, k, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z, k, dt);

      if (
        camera.position.distanceTo(_camTargetPos) < 0.05 &&
        controls.target.distanceTo(_camTargetLook) < 0.05
      ) {
        flyActive = false;
      }
    }

    updateExplorerPhysics(dt, elapsed);
    controls.update();

    // Animate Hub + Shop Sign + Drifting Sky Clouds
    hubStar.rotation.y = elapsed * 0.9;
    hubStar.position.y = HUB_HEIGHT + 1.05 + Math.sin(elapsed * 1.8) * 0.08;
    shopBooth.coinSign.rotation.z = elapsed * 1.8;
    cloudGroups.forEach((cg, idx) => {
      cg.position.y += Math.sin(elapsed * 0.8 + idx * 1.7) * 0.0014;
      cg.position.x += Math.cos(elapsed * 0.2 + idx) * 0.0012;
    });

    // Age Band Star Count (1 = Ages 3-4, 2 = Ages 5-6, 3 = Ages 7-8)
    const activeStarLimit = currentAgeBand === '3-4' ? 1 : currentAgeBand === '5-6' ? 2 : 3;

    // Animate 5 World Islands
    for (const island of worldIslands) {
      island.res.animate(elapsed);
      const isSelected = currentFocus === island.id;
      const isHovered = hoveredWorld === island.id;

      const ringMat = island.res.ringMesh.material as THREE.MeshStandardMaterial;
      const targetEmissive = isSelected ? 0.72 : isHovered ? 0.48 : 0.16;
      ringMat.emissiveIntensity = THREE.MathUtils.damp(ringMat.emissiveIntensity, targetEmissive, 6, dt);

      island.res.stars.forEach((star, sIdx) => {
        const unlocked = sIdx < activeStarLimit;
        const targetScale = unlocked ? (isSelected ? 1.12 : 0.92) : 0.36;
        const nextScale = THREE.MathUtils.damp(star.scale.x, targetScale, 6, dt);
        star.scale.setScalar(nextScale);
        star.rotation.y = elapsed * (unlocked ? 1.2 : 0.25) + sIdx;
        const baseY = unlocked ? 3.15 + (sIdx === 1 ? 0.28 : 0) : 2.75;
        star.position.y = baseY + Math.sin(elapsed * 2.1 + sIdx) * (unlocked ? 0.1 : 0.02);
        const sMat = star.material as THREE.MeshStandardMaterial;
        sMat.emissiveIntensity = unlocked ? (isSelected ? 0.42 : 0.18) : 0.0;
        sMat.opacity = unlocked ? 1.0 : 0.4;
        sMat.transparent = !unlocked;
      });
    }

    renderer.render(scene, camera);

    // Project nearby interactive NPC / Shop / Portal 3D anchors to DOM overlay (zero allocations)
    if (onSyncFloatingAnchors) {
      const cw = container.clientWidth || 800;
      const ch = container.clientHeight || 420;
      let ptr = 0;

      for (let i = 0; i < npcEntries.length; i++) {
        const npc = npcEntries[i];
        const anchor = floatingAnchorPool[ptr++];
        if (!exploreMode || (npc.meta.id === 'npc_bella' && companionFollow)) {
          anchor.visible = false;
          continue;
        }
        const dist = Math.hypot(
          bunnyPos.x - npc.rig.root.position.x,
          bunnyPos.z - npc.rig.root.position.z
        );
        if (dist > 8.5) {
          anchor.visible = false;
          continue;
        }
        _projVec.set(npc.rig.root.position.x, npc.rig.root.position.y + 1.85, npc.rig.root.position.z);
        _projVec.project(camera);
        if (_projVec.z < -1 || _projVec.z > 1) {
          anchor.visible = false;
        } else {
          anchor.x = ((_projVec.x + 1) * 0.5) * cw;
          anchor.y = ((-_projVec.y + 1) * 0.5) * ch;
          anchor.visible = anchor.x > 40 && anchor.x < cw - 40 && anchor.y > 48 && anchor.y < ch - 70;
          anchor.isNear = dist <= 2.55;
        }
      }

      // Hub Shop Anchor
      const shopAnchor = floatingAnchorPool[ptr++];
      const shopDist = Math.hypot(bunnyPos.x - shopCoords[0], bunnyPos.z - shopCoords[1]);
      if (!exploreMode || shopDist > 7.5) {
        shopAnchor.visible = false;
      } else {
        _projVec.set(shopCoords[0], shopY + 2.35, shopCoords[1]);
        _projVec.project(camera);
        if (_projVec.z < -1 || _projVec.z > 1) {
          shopAnchor.visible = false;
        } else {
          shopAnchor.x = ((_projVec.x + 1) * 0.5) * cw;
          shopAnchor.y = ((-_projVec.y + 1) * 0.5) * ch;
          shopAnchor.visible =
            shopAnchor.x > 40 && shopAnchor.x < cw - 40 && shopAnchor.y > 48 && shopAnchor.y < ch - 70;
          shopAnchor.isNear = shopDist <= 2.55;
        }
      }

      // Island Game Portal Anchors
      for (let i = 0; i < ISLAND_SPECS.length; i++) {
        const spec = ISLAND_SPECS[i];
        const pAnchor = floatingAnchorPool[ptr++];
        if (!exploreMode) {
          pAnchor.visible = false;
          continue;
        }
        const px = spec.center[0] + spec.portalLocal[0];
        const pz = spec.center[1] + spec.portalLocal[1];
        const pDist = Math.hypot(bunnyPos.x - px, bunnyPos.z - pz);
        if (pDist > 5.8) {
          pAnchor.visible = false;
          continue;
        }
        _projVec.set(px, spec.plateauH + 1.9, pz);
        _projVec.project(camera);
        if (_projVec.z < -1 || _projVec.z > 1) {
          pAnchor.visible = false;
        } else {
          pAnchor.x = ((_projVec.x + 1) * 0.5) * cw;
          pAnchor.y = ((-_projVec.y + 1) * 0.5) * ch;
          pAnchor.visible =
            pAnchor.x > 40 && pAnchor.x < cw - 40 && pAnchor.y > 48 && pAnchor.y < ch - 70;
          pAnchor.isNear = pDist <= 2.1;
        }
      }

      onSyncFloatingAnchors(floatingAnchorPool);
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  if (isSoftwareGl) {
    renderer.render(scene, camera);
    afterDraw(tick);
  } else {
    frameId = requestAnimationFrame(tick);
  }

  return {
    setFocusWorld(focus) {
      if (exploreMode) {
        spawnAtWorld(focus);
      } else {
        flyTo(focus);
      }
    },
    setAgeBand(ageBand) {
      currentAgeBand = ageBand;
    },
    setRoomTheme(theme) {
      activeRoomSkyHex = theme.threeSkyHex;
      activeRoomHemiHex = theme.threeHemiSkyHex;
      _groundTarget.set(theme.threeGroundHex);
      _ringTarget.set(theme.threeRingHex);
    },
    setAutoRotate(enabled) {
      if (!exploreMode) {
        controls.autoRotate = !isSoftwareGl && enabled;
      }
    },
    setExploreMode(enabled) {
      setExplore(enabled);
      if (enabled) {
        spawnAtWorld(currentFocus);
      }
    },
    diveIntoWorld(worldId) {
      setExplore(true);
      spawnAtWorld(worldId);
    },
    navigateToWorld(worldId) {
      if (!exploreMode) setExplore(true);
      const tx =
        worldId === 'overview'
          ? 0
          : (ISLAND_SPECS.find((s) => s.id === worldId)?.center[0] || 0) +
            (ISLAND_SPECS.find((s) => s.id === worldId)?.spawnOffset[0] || 0);
      const tz =
        worldId === 'overview'
          ? 1.7
          : (ISLAND_SPECS.find((s) => s.id === worldId)?.center[1] || 0) +
            (ISLAND_SPECS.find((s) => s.id === worldId)?.spawnOffset[1] || 0);

      waypointQueue.length = 0;
      const startOutsideHub = Math.hypot(bunnyPos.x, bunnyPos.z) > 4.2;
      const destOutsideHub = worldId !== 'overview';
      if (startOutsideHub && destOutsideHub && currentFocus !== worldId) {
        waypointQueue.push(new THREE.Vector3(tx, getTerrainHeightAt(tx, tz), tz));
        const hubWp = new THREE.Vector3(0, getTerrainHeightAt(0, 0), 0);
        walkTargetPos = hubWp;
        waypointRing.position.set(hubWp.x, hubWp.y + 0.08, hubWp.z);
      } else {
        const destWp = new THREE.Vector3(tx, getTerrainHeightAt(tx, tz), tz);
        walkTargetPos = destWp;
        waypointRing.position.set(destWp.x, destWp.y + 0.08, destWp.z);
      }
      onRouteArrive = () => {
        currentFocus = worldId;
        onSelectWorld?.(worldId);
      };
      waypointRing.visible = true;
    },
    navigateToNpc(npcId) {
      const target = npcEntries.find((n) => n.meta.id === npcId);
      if (!target) return;
      if (!exploreMode) setExplore(true);
      const destX = target.homePos.x + (target.homePos.x > 0 ? -0.9 : 0.9);
      const destZ = target.homePos.z + (target.homePos.z > 0 ? -0.9 : 0.9);
      waypointQueue.length = 0;
      const startOutsideHub = Math.hypot(bunnyPos.x, bunnyPos.z) > 4.2;
      const destWorld = target.meta.worldId;
      if (startOutsideHub && destWorld !== 'overview' && currentFocus !== destWorld) {
        waypointQueue.push(new THREE.Vector3(destX, getTerrainHeightAt(destX, destZ), destZ));
        const hubWp = new THREE.Vector3(0, getTerrainHeightAt(0, 0), 0);
        walkTargetPos = hubWp;
      } else {
        walkTargetPos = new THREE.Vector3(destX, getTerrainHeightAt(destX, destZ), destZ);
      }
      waypointRing.position.set(walkTargetPos.x, walkTargetPos.y + 0.08, walkTargetPos.z);
      waypointRing.visible = true;
      onRouteArrive = () => {
        onNpcTalkRequest?.(npcId);
      };
    },
    navigateToShop() {
      if (!exploreMode) setExplore(true);
      const destX = shopCoords[0] + 1.05;
      const destZ = shopCoords[1] + 1.05;
      waypointQueue.length = 0;
      walkTargetPos = new THREE.Vector3(destX, getTerrainHeightAt(destX, destZ), destZ);
      waypointRing.position.set(destX, walkTargetPos.y + 0.08, destZ);
      waypointRing.visible = true;
      onRouteArrive = () => {
        onShopOpenRequest?.();
      };
    },
    setMoveInput(x, z) {
      joyInputX = x;
      joyInputZ = z;
      if (Math.abs(x) > 0.05 || Math.abs(z) > 0.05) {
        walkTargetPos = null;
        waypointQueue.length = 0;
        onRouteArrive = null;
        pointerBuildAimPos = null;
        waypointRing.visible = false;
      }
    },
    triggerJump() {
      if (exploreMode && isGrounded) {
        bunnyAnimState = 'none';
        bunnyVertVel = 5.6;
        isGrounded = false;
      }
    },
    triggerBoost() {
      if (!exploreMode) return;
      boostTimer = 1.6;
      triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z, 0x38bdf8);
      onWorldInteract?.(currentFocus, 'Turbo Rainbow Dash!', { coins: 0 });
    },
    nudgeCameraYaw(deltaRad) {
      _desiredChasePos.copy(camera.position).sub(controls.target);
      const cos = Math.cos(deltaRad);
      const sin = Math.sin(deltaRad);
      const nx = _desiredChasePos.x * cos - _desiredChasePos.z * sin;
      const nz = _desiredChasePos.x * sin + _desiredChasePos.z * cos;
      _desiredChasePos.x = nx;
      _desiredChasePos.z = nz;
      camera.position.copy(controls.target).add(_desiredChasePos);
      controls.update();
    },
    resetCollectibles() {
      collectedCount = 0;
      for (const st of collectibles) {
        st.collected = false;
        st.mesh.visible = true;
      }
      onStarCollected?.(0, collectibles.length, 'overview');
    },
    setBuildTool(type) {
      activeBuildTool = type;
      pointerBuildAimPos = null;
      lastBuildStatusKey = '';
      if (!type) {
        buildRemoveMode = false;
        ghostRoot.visible = false;
        removeHighlightRing.visible = false;
        renderer.domElement.style.cursor = 'grab';
      } else {
        renderer.domElement.style.cursor = 'crosshair';
      }
    },
    rotateBuildPreview(deltaRad) {
      buildYawOffset += deltaRad;
      lastBuildStatusKey = '';
    },
    setBuildSnap(enabled) {
      buildSnapEnabled = enabled;
      lastBuildStatusKey = '';
    },
    setRemoveMode(enabled) {
      buildRemoveMode = enabled;
      highlightedRemoveIdx = -1;
      lastBuildStatusKey = '';
    },
    placeCreationAtBunny(type) {
      const px = bunnyPos.x + Math.sin(bunnyYaw) * 1.65;
      const pz = bunnyPos.z + Math.cos(bunnyYaw) * 1.65;
      return spawnCreationAt(type, px, pz, bunnyYaw + Math.PI + buildYawOffset);
    },
    removeNearestCreation() {
      const idx = findCreationAtPoint(bunnyPos.x, bunnyPos.z, 2.75);
      if (idx < 0) return null;
      return removeCreationByIndex(idx);
    },
    undoLastCreation() {
      if (renderedCreations.length === 0) return;
      removeCreationByIndex(renderedCreations.length - 1);
    },
    syncCreations(creations) {
      syncRenderedCreations(creations);
    },
    setTimeOfDay(tod) {
      activeTimeOfDay = tod;
    },
    triggerBunnyAction(action) {
      if (action === 'dance') {
        bunnyAnimState = 'dance';
        bunnyAnimTimer = 2.2;
        triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
        onWorldInteract?.(currentFocus, 'Bunny Victory Dance!', { coins: 5 });
      } else if (action === 'rest' || currentNearCreation === 'cottage') {
        bunnyAnimState = 'rest';
        bunnyAnimTimer = 3.5;
        triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
        if (currentNearCreation === 'flowerbed') {
          onWorldInteract?.(currentFocus, 'Picked a Rainbow Blossom Gift! (+1 Gift)', { gifts: 1, hearts: 1 });
        } else if (currentNearCreation === 'tree') {
          onWorldInteract?.(currentFocus, 'Picked Sweet Wonder Apples! (+10 Coins)', { coins: 10 });
        } else if (currentNearCreation === 'picnic') {
          onWorldInteract?.(currentFocus, 'Berry Picnic Break! (+10 Coins, +1 Heart)', { coins: 10, hearts: 1 });
        } else if (currentNearCreation === 'fountain') {
          onWorldInteract?.(currentFocus, 'Wished Upon Golden Star! (+15 Coins)', { coins: 15 });
        } else if (currentNearCreation === 'lantern') {
          onWorldInteract?.(currentFocus, 'Lit Starlight Glow! (+5 Coins)', { coins: 5 });
        } else {
          onWorldInteract?.(currentFocus, 'Cozy Bunny Rest · +1 Heart', { hearts: 1, coins: 5 });
        }
      } else {
        if (currentNearCreation === 'flowerbed') {
          triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
          onWorldInteract?.(currentFocus, 'Picked a Rainbow Blossom Gift! (+1 Gift)', { gifts: 1, hearts: 1 });
          return;
        }
        if (currentNearCreation === 'tree') {
          triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
          onWorldInteract?.(currentFocus, 'Picked Sweet Wonder Apples! (+10 Coins)', { coins: 10 });
          return;
        }
        if (currentNearCreation === 'picnic') {
          triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
          onWorldInteract?.(currentFocus, 'Berry Picnic Break! (+10 Coins, +1 Heart)', { coins: 10, hearts: 1 });
          return;
        }
        if (currentNearCreation === 'fountain') {
          triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
          onWorldInteract?.(currentFocus, 'Wished Upon Golden Star! (+15 Coins)', { coins: 15 });
          return;
        }
        // Interact with nearby world landmark or bunny dance hop
        bunnyAnimState = 'dance';
        bunnyAnimTimer = 1.6;
        if (isGrounded) {
          bunnyVertVel = 4.2;
          isGrounded = false;
        }
        triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
        const nearbyWorld = ISLAND_SPECS.find((s) => s.id === currentFocus);
        const label = nearbyWorld
          ? `Explored ${nearbyWorld.landmarkLabel}! (+5 Coins)`
          : 'Rang the Rainbow Wonder Star! (+5 Coins)';
        onWorldInteract?.(currentFocus, label, { coins: 5, hearts: 1 });
      }
    },
    setVehicle(vehicle) {
      activeVehicle = vehicle;
      carRig.group.visible = vehicle === 'car';
      scooterRig.group.visible = vehicle === 'scooter';
      hoverRig.group.visible = vehicle === 'hover';
      triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
    },
    setCompanionFollow(enabled) {
      companionFollow = enabled;
      triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
    },
    talkToNpc(npcId) {
      const target = npcEntries.find((n) => n.meta.id === npcId);
      if (target) {
        triggerBurstAt(target.rig.root.position.x, target.rig.root.position.y, target.rig.root.position.z);
      }
    },
    honkHorn() {
      triggerBurstAt(bunnyPos.x, bunnyPos.y, bunnyPos.z);
      onWorldInteract?.(currentFocus, 'Beep-Beep! Wonder Bunny Cruiser!', { coins: 0 });
    },
    dispose() {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.removeEventListener('start', stopFlyOnUserGrab);
      controls.removeEventListener('end', endUserGrab);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            m?.dispose();
          }
        }
      });
      textures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
