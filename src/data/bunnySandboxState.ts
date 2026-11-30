/**
 * Wonder Bunny Living Archipelago - Sandbox Persistence, NPC Friends, Vehicles & Shop Catalog
 * Clean reusable game-state layer supporting Wonder Bunny's home building, village shop,
 * friendships & sweetheart companion (Bella Bunny), and drivable vehicles across all 5 worlds.
 */

export type BunnyCreationType =
  | 'cottage'
  | 'picnic'
  | 'tree'
  | 'lantern'
  | 'flowerbed'
  | 'fountain';

export type WorldTimeOfDay = 'day' | 'sunset' | 'night';

export type BunnyVehicleType = 'walk' | 'car' | 'scooter' | 'hover';

export type BunnyNpcId =
  | 'npc_bella'
  | 'npc_dino'
  | 'npc_barnaby'
  | 'npc_pip'
  | 'npc_luna'
  | 'npc_leo';

export interface BunnyNpcMeta {
  id: BunnyNpcId;
  name: string;
  role: string;
  worldId: 'overview' | 'world_math' | 'world_phonics' | 'world_geography' | 'world_science' | 'world_logic';
  colorHex: string;
  pos: [number, number];
  isSweetheart?: boolean;
  gameId: string;
  gameTitle: string;
  greetings: string[];
  storyReplies: string[];
  giftThanks: string;
}

export interface BunnyShopItem {
  id: string;
  name: string;
  category: 'Ride' | 'Gift' | 'Home';
  priceCoins: number;
  vehicleType?: BunnyVehicleType;
  creationType?: BunnyCreationType;
  description: string;
}

export interface PlacedBunnyCreation {
  id: string;
  type: BunnyCreationType;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  worldId: string;
  createdAt: number;
}

export interface BunnySandboxSaveState {
  version: 1;
  timeOfDay: WorldTimeOfDay;
  cozyHearts: number;
  wonderCoins: number;
  interactionsCount: number;
  activeVehicle: BunnyVehicleType;
  unlockedItemIds: string[];
  friendHearts: Record<string, number>;
  companionActive: boolean;
  flowerGifts: number;
  creations: PlacedBunnyCreation[];
}

export interface CreationCatalogItem {
  type: BunnyCreationType;
  label: string;
  shortName: string;
  category: 'Home' | 'Nature' | 'Play' | 'Light';
  description: string;
}

export const BUNNY_SANDBOX_STORAGE_KEY = 'wwk_bunny_world_sandbox_v1';

// Kept at 6 core structure types for backward compatibility & clean build toolbar
export const BUNNY_CREATION_CATALOG: CreationCatalogItem[] = [
  {
    type: 'cottage',
    label: 'Cozy Bunny Cottage',
    shortName: 'Cottage',
    category: 'Home',
    description: 'Warm storybook cottage where Wonder Bunny rests & lives.',
  },
  {
    type: 'picnic',
    label: 'Meadow Picnic Table',
    shortName: 'Picnic',
    category: 'Play',
    description: 'Sunny picnic blanket & wooden table with berry treats.',
  },
  {
    type: 'tree',
    label: 'Wonder Apple Tree',
    shortName: 'Tree',
    category: 'Nature',
    description: 'Lush canopy shade tree to decorate any learning island.',
  },
  {
    type: 'lantern',
    label: 'Starlight Lamp Post',
    shortName: 'Lantern',
    category: 'Light',
    description: 'Glows warmly at golden sunset and starry night.',
  },
  {
    type: 'flowerbed',
    label: 'Rainbow Flower Garden',
    shortName: 'Flowers',
    category: 'Nature',
    description: 'Colorful planter bed that brings islands to life.',
  },
  {
    type: 'fountain',
    label: 'Golden Star Monument',
    shortName: 'Monument',
    category: 'Home',
    description: 'Spinning golden star landmark built by Wonder Bunny.',
  },
];

export const BUNNY_NPCS: BunnyNpcMeta[] = [
  {
    id: 'npc_bella',
    name: 'Bella Bunny',
    role: 'Village Sweetheart & Builder Bestie',
    worldId: 'overview',
    colorHex: '#F472B6',
    pos: [1.55, 1.95],
    isSweetheart: true,
    gameId: 'game_dino_addition',
    gameTitle: 'Dino Addition',
    greetings: [
      'Hi Wonder Bunny! Ready to decorate our cottage or take a road trip across the rainbow bridges?',
      'Seeing you hop around Wonder World always brightens my whole island day!',
    ],
    storyReplies: [
      'Hop in your Roadster Car and tap Hang Out—I love riding along beside you through every world!',
      'Try switching the sky to Sunset or Starry Night so our cottage windows and lanterns glow.',
    ],
    giftThanks: 'Aww, a Rainbow Blossom! You are my favorite explorer in the whole archipelago!',
  },
  {
    id: 'npc_dino',
    name: 'Rexy Dino',
    role: 'Math Magic Keeper',
    worldId: 'world_math',
    colorHex: '#3B82F6',
    pos: [-9.2, 6.2],
    gameId: 'game_dino_addition',
    gameTitle: 'Dino Addition',
    greetings: [
      'Roar-some day, Explorer! Want to count colorful blocks or share a slice from Fraction Pizza Plaza?',
      'I built this giant wooden abacus to help preschool explorers master numbers 1 to 20!',
    ],
    storyReplies: [
      'Every time we count together, Dino Valley shines brighter. Try building a flower garden right here!',
      'Even T-Rexes love smooth bridge drives—drive your Bunny Car across to Phonics Jungle anytime!',
    ],
    giftThanks: 'Stomp-stomp hooray! Thank you for the blossom, my math buddy!',
  },
  {
    id: 'npc_barnaby',
    name: 'Barnaby Bear',
    role: 'Phonics Canopy Guide',
    worldId: 'world_phonics',
    colorHex: '#10B981',
    pos: [-5.6, -6.5],
    gameId: 'game_word_builder_bee',
    gameTitle: 'Word Builder Bee',
    greetings: [
      'Buzz-buzz and hello, friend! Hear the friendly bees spelling new phonics words in the treetops?',
      'Welcome to English & Phonics Jungle! Trace ABC blocks with me or play Word Builder Bee.',
    ],
    storyReplies: [
      'C-A-T spells cat, and F-U-N spells exploring all 5 islands with good friends!',
      'Visit my honey hive whenever you need cheerful words or a cozy place to build a tree.',
    ],
    giftThanks: 'Sweet as clover honey! What a thoughtful friend you are!',
  },
  {
    id: 'npc_pip',
    name: 'Captain Pip',
    role: 'World Geography Navigator',
    worldId: 'world_geography',
    colorHex: '#F59E0B',
    pos: [1.35, -10.5],
    gameId: 'game_continent_jigsaw',
    gameTitle: 'Continent Jigsaw',
    greetings: [
      'Ahoy, Wonder Bunny! Just finished spinning the giant Earth Globe—where shall we voyage today?',
      'Look at the Pyramid and Spire behind me! Kids love piecing together continents here.',
    ],
    storyReplies: [
      'From sunny savannas to ocean coves, every island connects right back to your Hub Cottage!',
      'Try driving the Blossom Scooter over the northern boardwalk—the lagoon breeze is wonderful.',
    ],
    giftThanks: 'Ahoy, heartfelt thanks! Pip salutes your kindness, Captain Bunny!',
  },
  {
    id: 'npc_luna',
    name: 'Professor Luna',
    role: 'Animal & Space Scientist',
    worldId: 'world_science',
    colorHex: '#EC4899',
    pos: [5.6, -6.5],
    gameId: 'game_animal_sound_memory',
    gameTitle: 'Animal Sound Memory',
    greetings: [
      'Hoo-hoo, welcome to Animal Kingdom & Science! My pink rocket is fueled with pure curiosity.',
      'Listen closely—can you match animal calls or watch the ringed pastel planet orbit?',
    ],
    storyReplies: [
      'Try hovering above the meadow or planting glowing lanterns near the toadstools!',
      'Science is all about asking why and exploring boldly with friends.',
    ],
    giftThanks: 'Starlight spectacles! This blossom makes my research lab shine!',
  },
  {
    id: 'npc_leo',
    name: 'Maestro Leo',
    role: 'Logic & Art Inventor',
    worldId: 'world_logic',
    colorHex: '#8B5CF6',
    pos: [9.1, 6.2],
    gameId: 'game_color_shadow_match',
    gameTitle: 'Color & Shadow Match',
    greetings: [
      'Bonjour, Wonder Bunny! Step inside my topiary hedge maze or paint a masterpiece on the easel!',
      'Look how the golden clockwork gears turn in harmony—every puzzle fits together cleanly.',
    ],
    storyReplies: [
      'True creativity is building cottages, gardens, and bridges between worlds you love!',
      'You earned extra inspiration coins just for chatting in Logic Citadel.',
    ],
    giftThanks: 'Magnifique! You are a true artist and cherished friend!',
  },
];

export const BUNNY_SHOP_CATALOG: BunnyShopItem[] = [
  {
    id: 'ride_car',
    name: 'Bunny Roadster Car',
    category: 'Ride',
    priceCoins: 0,
    vehicleType: 'car',
    description: 'Drive fast across bridges with Bella Bunny in the passenger seat!',
  },
  {
    id: 'ride_scooter',
    name: 'Blossom Scooter',
    category: 'Ride',
    priceCoins: 40,
    vehicleType: 'scooter',
    description: 'Breezy teal scooter with glowing headlamp for coastal cruises.',
  },
  {
    id: 'ride_hover',
    name: 'Starlight Hoverboard',
    category: 'Ride',
    priceCoins: 75,
    vehicleType: 'hover',
    description: 'Glides above the meadow with golden star trails.',
  },
  {
    id: 'gift_blossom',
    name: 'Rainbow Blossom Gift (+2)',
    category: 'Gift',
    priceCoins: 20,
    description: 'Give to Bella Bunny or any island friend to grow friendship hearts!',
  },
  {
    id: 'kit_cottage',
    name: 'Extra Cottage Blueprint',
    category: 'Home',
    priceCoins: 30,
    creationType: 'cottage',
    description: 'Place a new storybook Bunny Cottage right where you stand.',
  },
  {
    id: 'kit_fountain',
    name: 'Star Monument Blueprint',
    category: 'Home',
    priceCoins: 45,
    creationType: 'fountain',
    description: 'Build a spinning golden star plaza monument anywhere.',
  },
];

export function getFriendshipTierLabel(hearts: number, isSweetheart?: boolean): string {
  if (isSweetheart) {
    if (hearts >= 6) return 'True Sweethearts';
    if (hearts >= 3) return 'Besties Forever';
    return 'Close Friend';
  }
  if (hearts >= 6) return 'Lifelong Buddy';
  if (hearts >= 3) return 'Best Friend';
  return 'New Friend';
}

// Starter cozy home corner beside the Central Wonder Hub so the world immediately feels alive
const STARTER_CREATIONS: PlacedBunnyCreation[] = [
  {
    id: 'starter_cottage_hub',
    type: 'cottage',
    x: 2.25,
    y: 0.77,
    z: 1.45,
    rotationY: -0.75,
    worldId: 'overview',
    createdAt: 1700000000001,
  },
  {
    id: 'starter_lantern_hub',
    type: 'lantern',
    x: 1.45,
    y: 0.77,
    z: 2.35,
    rotationY: 0,
    worldId: 'overview',
    createdAt: 1700000000002,
  },
  {
    id: 'starter_flowers_hub',
    type: 'flowerbed',
    x: -2.05,
    y: 0.77,
    z: 1.75,
    rotationY: 0.4,
    worldId: 'overview',
    createdAt: 1700000000003,
  },
];

export function getDefaultBunnySandboxState(): BunnySandboxSaveState {
  return {
    version: 1,
    timeOfDay: 'day',
    cozyHearts: 3,
    wonderCoins: 120,
    interactionsCount: 0,
    activeVehicle: 'walk',
    unlockedItemIds: ['ride_car'],
    friendHearts: {
      npc_bella: 3,
      npc_dino: 1,
      npc_barnaby: 1,
      npc_pip: 1,
      npc_luna: 1,
      npc_leo: 1,
    },
    companionActive: false,
    flowerGifts: 2,
    creations: STARTER_CREATIONS.map((c) => ({ ...c })),
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // Ignore storage restriction errors
  }
  return null;
}

export function loadBunnySandboxState(): BunnySandboxSaveState {
  const storage = getStorage();
  const defaults = getDefaultBunnySandboxState();
  if (!storage) return defaults;
  try {
    const raw = storage.getItem(BUNNY_SANDBOX_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<BunnySandboxSaveState>;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.creations)) {
      return defaults;
    }
    const validTypes = new Set<string>(BUNNY_CREATION_CATALOG.map((i) => i.type));
    const safeCreations = parsed.creations
      .filter(
        (c): c is PlacedBunnyCreation =>
          Boolean(c) &&
          typeof c.id === 'string' &&
          validTypes.has(c.type) &&
          Number.isFinite(c.x) &&
          Number.isFinite(c.y) &&
          Number.isFinite(c.z)
      )
      .slice(0, 60);

    const unlocked = Array.isArray(parsed.unlockedItemIds)
      ? Array.from(new Set(['ride_car', ...parsed.unlockedItemIds.filter((x) => typeof x === 'string')]))
      : defaults.unlockedItemIds;

    const validVehicle =
      parsed.activeVehicle === 'car' ||
      parsed.activeVehicle === 'scooter' ||
      parsed.activeVehicle === 'hover'
        ? parsed.activeVehicle
        : 'walk';

    return {
      version: 1,
      timeOfDay:
        parsed.timeOfDay === 'sunset' || parsed.timeOfDay === 'night'
          ? parsed.timeOfDay
          : 'day',
      cozyHearts:
        typeof parsed.cozyHearts === 'number'
          ? Math.max(1, Math.min(999, Math.round(parsed.cozyHearts)))
          : defaults.cozyHearts,
      wonderCoins:
        typeof parsed.wonderCoins === 'number'
          ? Math.max(0, Math.min(99999, Math.round(parsed.wonderCoins)))
          : defaults.wonderCoins,
      interactionsCount:
        typeof parsed.interactionsCount === 'number'
          ? Math.max(0, Math.round(parsed.interactionsCount))
          : 0,
      activeVehicle: validVehicle,
      unlockedItemIds: unlocked,
      friendHearts:
        parsed.friendHearts && typeof parsed.friendHearts === 'object'
          ? { ...defaults.friendHearts, ...parsed.friendHearts }
          : defaults.friendHearts,
      companionActive: Boolean(parsed.companionActive),
      flowerGifts:
        typeof parsed.flowerGifts === 'number'
          ? Math.max(0, Math.min(99, Math.round(parsed.flowerGifts)))
          : defaults.flowerGifts,
      creations: safeCreations.length > 0 ? safeCreations : STARTER_CREATIONS.map((c) => ({ ...c })),
    };
  } catch {
    return defaults;
  }
}

export function saveBunnySandboxState(state: BunnySandboxSaveState): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(BUNNY_SANDBOX_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore private-browsing / quota errors safely
  }
}
