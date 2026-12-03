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
  | 'fountain'
  | 'my_shop'
  | 'custom_island';

export type WorldTimeOfDay = 'day' | 'sunset' | 'night';

export type BunnyVehicleType = 'walk' | 'car' | 'scooter' | 'hover';

export type IslandWorldId =
  | 'overview'
  | 'world_math'
  | 'world_phonics'
  | 'world_geography'
  | 'world_science'
  | 'world_logic';

export type BunnyNpcId =
  | 'npc_bella'
  | 'npc_dino'
  | 'npc_barnaby'
  | 'npc_pip'
  | 'npc_luna'
  | 'npc_leo';

export type ShopkeeperId =
  | 'keeper_hub'
  | 'keeper_math'
  | 'keeper_phonics'
  | 'keeper_geo'
  | 'keeper_science'
  | 'keeper_logic';

export type DateSpotId =
  | 'date_hub_garden'
  | 'date_geo_pier'
  | 'date_science_lookout'
  | 'date_phonics_cafe'
  | 'date_logic_courtyard';

export interface BunnyNpcMeta {
  id: BunnyNpcId;
  name: string;
  role: string;
  worldId: IslandWorldId;
  colorHex: string;
  pos: [number, number];
  isSweetheart?: boolean;
  gameId: string;
  gameTitle: string;
  greetings: string[];
  storyReplies: string[];
  giftThanks: string;
}

export interface ShopkeeperMeta {
  id: ShopkeeperId;
  worldId: IslandWorldId;
  name: string;
  species: 'squirrel' | 'beaver' | 'koala' | 'otter' | 'kitty' | 'duckling';
  shopName: string;
  shopTagline: string;
  accentHex: string;
  stripeHex: string;
  boothPos: [number, number];
  boothRotY: number;
  keeperOffset: [number, number];
  greetings: string[];
  tips: string[];
  giftThanks: string;
}

export interface BunnyShopItem {
  id: string;
  name: string;
  category: 'Ride' | 'Gift' | 'Home';
  priceCoins: number;
  vehicleType?: BunnyVehicleType;
  creationType?: BunnyCreationType;
  worldId?: IslandWorldId;
  description: string;
}

export interface DateSpotMeta {
  id: DateSpotId;
  title: string;
  worldId: IslandWorldId;
  worldLabel: string;
  pos: [number, number];
  mood: string;
  activityLabel: string;
  bellaQuote: string;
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
  playerShopName?: string;
  shopIncomeEarned?: number;
  dateCount?: number;
  activeDateSpotId?: DateSpotId | null;
}

export interface CreationCatalogItem {
  type: BunnyCreationType;
  label: string;
  shortName: string;
  category: 'Home' | 'Nature' | 'Play' | 'Light' | 'Shop' | 'Island';
  description: string;
}

export const BUNNY_SANDBOX_STORAGE_KEY = 'wwk_bunny_world_sandbox_v1';

// Kept at 6 core structure types for backward compatibility & clean build toolbar
export const BUNNY_CREATION_CATALOG: CreationCatalogItem[] = [
  {
    type: 'cottage',
    label: 'Cozy Bunny House',
    shortName: 'House',
    category: 'Home',
    description: 'Warm storybook Bunny House where Wonder Bunny & Bella relax.',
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

// Player-buildable own shop & custom walkable lagoon island
export const PLAYER_PROPERTY_CATALOG: CreationCatalogItem[] = [
  {
    type: 'my_shop',
    label: 'My Own Bunny Shop',
    shortName: 'My Shop',
    category: 'Shop',
    description: 'Open your very own Wonder Shop stall anywhere on land & collect daily coins!',
  },
  {
    type: 'custom_island',
    label: 'My Custom Island',
    shortName: 'My Island',
    category: 'Island',
    description: 'Create a private floating lagoon island in open water, then build Houses & Shops on it!',
  },
];

export const ALL_CREATION_CATALOG: CreationCatalogItem[] = [
  ...BUNNY_CREATION_CATALOG,
  ...PLAYER_PROPERTY_CATALOG,
];

export const ISLAND_SHOPKEEPERS: ShopkeeperMeta[] = [
  {
    id: 'keeper_hub',
    worldId: 'overview',
    name: 'Sunny Squirrel',
    species: 'squirrel',
    shopName: 'Wonder Hub Boutique',
    shopTagline: 'Village rides, Houses, Own Shops & Island Kits!',
    accentHex: '#EC4899',
    stripeHex: '#FFFBEB',
    boothPos: [-2.25, -1.65],
    boothRotY: 0.65,
    keeperOffset: [0.05, -0.58],
    greetings: [
      'Welcome to Wonder Hub Boutique! Looking for a fast ride, a cozy House, or your own Island?',
      'Sunny greetings! Every coin you find on stars or chatting works at any island shop!',
    ],
    tips: [
      'Tip: Build My Custom Island in the blue lagoon, then build a House and My Shop right on top of it!',
      'Tip: Bella loves taking the Roadster Car out to Geography Sunset Pier on dates!',
    ],
    giftThanks: 'Acorn cheers! Thank you so much for the lovely Rainbow Blossom!',
  },
  {
    id: 'keeper_math',
    worldId: 'world_math',
    name: 'Barnie Beaver',
    species: 'beaver',
    shopName: 'Fraction Slice Market',
    shopTagline: 'Crafty timber Houses, picnics & number charms.',
    accentHex: '#3B82F6',
    stripeHex: '#EFF6FF',
    boothPos: [-12.0, 3.65],
    boothRotY: 0.9,
    keeperOffset: [-0.45, -0.35],
    greetings: [
      'Howdy builder! Ready to count coins and craft a brand-new Bunny House or Shop in Math Valley?',
      'Two plus two equals a wonderful shopping day in Dino Valley!',
    ],
    tips: [
      'Tip: Rexy Dino loves sharing Pizza Plaza treats after solving Dino Addition!',
      'Tip: Rotate any blueprint 45 degrees with the Rotate button before placing!',
    ],
    giftThanks: 'Timber-tastic! A rainbow blossom makes my market smell like springtime!',
  },
  {
    id: 'keeper_phonics',
    worldId: 'world_phonics',
    name: 'Clover Koala',
    species: 'koala',
    shopName: 'Honeycomb Letter Stall',
    shopTagline: 'Sweet story gifts, picnic baskets & jungle trees.',
    accentHex: '#10B981',
    stripeHex: '#ECFDF5',
    boothPos: [-8.55, -6.5],
    boothRotY: 1.15,
    keeperOffset: [-0.45, 0.2],
    greetings: [
      'G’day explorer! S-H-O-P spells fun here in English & Phonics Jungle!',
      'Fresh clover honey treats and Blossom Scooter tunes right here!',
    ],
    tips: [
      'Tip: Phonics Honey Cafe right beside us is a favorite Date Spot for Bella Bunny!',
      'Tip: Pick apples from trees you build for quick bonus Wonder Coins!',
    ],
    giftThanks: 'Eucalyptus hugs! That blossom is A-W-E-S-O-M-E!',
  },
  {
    id: 'keeper_geo',
    worldId: 'world_geography',
    name: 'Pebble Otter',
    species: 'otter',
    shopName: 'Harbor Voyage Outfitter',
    shopTagline: 'Custom Lagoon Islands, boardwalk lanterns & sea souvenirs.',
    accentHex: '#F59E0B',
    stripeHex: '#FFFBEB',
    boothPos: [-1.85, -13.2],
    boothRotY: 0.45,
    keeperOffset: [-0.4, -0.35],
    greetings: [
      'Splashy hello, navigator! Harbor Voyage Outfitter has everything for island hopping!',
      'Want to drop your own Custom Island in the lagoon cove? Craft one here!',
    ],
    tips: [
      'Tip: Walk or drive over the wooden harbor boardwalk for amazing sunset lake views with Bella!',
      'Tip: Starlight Hoverboards glide right smoothly over beaches and bridges!',
    ],
    giftThanks: 'Otterly adorable! Thank you for gifting me this bright blossom!',
  },
  {
    id: 'keeper_science',
    worldId: 'world_science',
    name: 'Comet Kitty',
    species: 'kitty',
    shopName: 'Starlight Science Emporium',
    shopTagline: 'Hoverboards, solar lanterns & space picnic kits.',
    accentHex: '#EC4899',
    stripeHex: '#FDF2F8',
    boothPos: [8.55, -6.5],
    boothRotY: -1.15,
    keeperOffset: [0.45, 0.2],
    greetings: [
      'Purr-fect curiosity, explorer! Browse Starlight Science Emporium for cosmic gear!',
      'Curious minds earn stars fast—have you tried the Starlight Hoverboard yet?',
    ],
    tips: [
      'Tip: Switch Sky to Starry Night to see all lanterns and Space Rocket lights glow!',
      'Tip: Rocket Lookout makes a magical stargazing Date Spot with Bella!',
    ],
    giftThanks: 'Meow-velous! Putting this flower right by my telescope!',
  },
  {
    id: 'keeper_logic',
    worldId: 'world_logic',
    name: 'Palette Duckling',
    species: 'duckling',
    shopName: 'Clockwork Art Gallery',
    shopTagline: 'Golden Monuments, rainbow flower beds & own shops.',
    accentHex: '#8B5CF6',
    stripeHex: '#F5F3FF',
    boothPos: [12.0, 3.65],
    boothRotY: -0.9,
    keeperOffset: [0.45, -0.35],
    greetings: [
      'Quack-quack! Welcome to Clockwork Art Gallery where every creation shines!',
      'Mix bright colors, place Golden Star Monuments, or start your own Bunny Shop!',
    ],
    tips: [
      'Tip: Own Shops earn passive Wonder Coins whenever you tap Collect Coins!',
      'Tip: Art Courtyard beside Maestro Leo is serene for a sunset stroll with Bella!',
    ],
    giftThanks: 'Quack-happy! Those petals match my favorite paint palette!',
  },
];

export const DATE_SPOTS: DateSpotMeta[] = [
  {
    id: 'date_hub_garden',
    title: 'Hub Rose Meadow',
    worldId: 'overview',
    worldLabel: 'Central Wonder Hub',
    pos: [-1.4, 2.2],
    mood: 'Cozy Sunlight & Rainbow Arch',
    activityLabel: 'Share Berry Picnic & Blossom Wish',
    bellaQuote: 'Look at the rainbow arch glowing behind our cottage—best date ever!',
  },
  {
    id: 'date_geo_pier',
    title: 'Harbor Sunset Pier',
    worldId: 'world_geography',
    worldLabel: 'World Geography Coast',
    pos: [1.65, -13.1],
    mood: 'Ocean Breeze & Cruising Sailboat',
    activityLabel: 'Watch Sailboat & Hold Paws',
    bellaQuote: 'Listening to the turquoise lagoon waves together makes me so happy!',
  },
  {
    id: 'date_science_lookout',
    title: 'Starlight Rocket Lookout',
    worldId: 'world_science',
    worldLabel: 'Animal & Space Summit',
    pos: [5.4, -9.2],
    mood: 'Floating Planets & Glowing Blooms',
    activityLabel: 'Make a Wishing-Star Selfie',
    bellaQuote: 'Every glowing planet up there sparkles almost as bright as your bow tie!',
  },
  {
    id: 'date_phonics_cafe',
    title: 'Honeycomb Orchard Picnic',
    worldId: 'world_phonics',
    worldLabel: 'Phonics Canopy Garden',
    pos: [-7.8, -9.2],
    mood: 'Sweet Clover Bees & Apple Shade',
    activityLabel: 'Share Honey Tea & Apples',
    bellaQuote: 'L-O-V-E spells our sweet picnic adventure in the treetops!',
  },
  {
    id: 'date_logic_courtyard',
    title: 'Clockwork Art Courtyard',
    worldId: 'world_logic',
    worldLabel: 'Logic Citadel Terrace',
    pos: [11.6, 6.4],
    mood: 'Golden Gears & Mosaic Courtyard',
    activityLabel: 'Paint Hearts & Spin Star Wish',
    bellaQuote: 'Thank you for bringing me out here—let’s build a cozy island home next!',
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

export const ISLAND_SHOP_SPECIALS: BunnyShopItem[] = [
  {
    id: 'kit_my_shop',
    name: 'My Own Bunny Shop Kit',
    category: 'Home',
    priceCoins: 35,
    creationType: 'my_shop',
    description: 'Open your very own Bunny Boutique Shop anywhere on land & collect daily coins!',
  },
  {
    id: 'kit_custom_island',
    name: 'Private Lagoon Island Kit',
    category: 'Home',
    priceCoins: 50,
    creationType: 'custom_island',
    description: 'Create a custom floating lagoon island in blue water & build homes on it!',
  },
  {
    id: 'kit_picnic_math',
    name: 'Fraction Pizza Picnic Set',
    category: 'Home',
    priceCoins: 20,
    creationType: 'picnic',
    worldId: 'world_math',
    description: 'Sunny berry & slice picnic blanket perfect for friends or dates.',
  },
  {
    id: 'kit_tree_phonics',
    name: 'Clover Apple Shade Tree',
    category: 'Home',
    priceCoins: 15,
    creationType: 'tree',
    worldId: 'world_phonics',
    description: 'Shade canopy tree with crunchy apples (+10 Coins when picked).',
  },
  {
    id: 'kit_lantern_geo',
    name: 'Harbor Sunset Lantern',
    category: 'Home',
    priceCoins: 15,
    creationType: 'lantern',
    worldId: 'world_geography',
    description: 'Warm coastal lamp post that glows softly over lagoon piers.',
  },
  {
    id: 'kit_flower_science',
    name: 'Starlight Blossom Bed',
    category: 'Home',
    priceCoins: 15,
    creationType: 'flowerbed',
    worldId: 'world_science',
    description: 'Colorful woodland blooms where Wonder Bunny picks Blossom Gifts.',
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
    wonderCoins: 150,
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
      keeper_hub: 1,
      keeper_math: 1,
      keeper_phonics: 1,
      keeper_geo: 1,
      keeper_science: 1,
      keeper_logic: 1,
    },
    companionActive: false,
    flowerGifts: 2,
    creations: STARTER_CREATIONS.map((c) => ({ ...c })),
    playerShopName: "Wonder Bunny's Boutique",
    shopIncomeEarned: 0,
    dateCount: 0,
    activeDateSpotId: null,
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
    const validTypes = new Set<string>(ALL_CREATION_CATALOG.map((i) => i.type));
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
      playerShopName:
        typeof parsed.playerShopName === 'string' && parsed.playerShopName.trim()
          ? parsed.playerShopName.trim().slice(0, 40)
          : defaults.playerShopName,
      shopIncomeEarned:
        typeof parsed.shopIncomeEarned === 'number' ? Math.max(0, Math.round(parsed.shopIncomeEarned)) : 0,
      dateCount:
        typeof parsed.dateCount === 'number' ? Math.max(0, Math.round(parsed.dateCount)) : 0,
      activeDateSpotId: null,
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
