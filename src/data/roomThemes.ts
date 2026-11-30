/**
 * Kids Education Store & Website - Pick Room Colour Palettes
 * Persisted in localStorage so parents and children can customize the entire website,
 * the storefront wall preview mats, and the 3D Wonder World Simulator backdrop.
 */

export type RoomColourId =
  | 'cream'
  | 'sky'
  | 'mint'
  | 'peach'
  | 'buttercup'
  | 'lavender';

export interface RoomColourTheme {
  id: RoomColourId;
  name: string;
  swatchHex: string;
  ringClass: string;
  sectionBgClass: string;
  pageBgClass: string;
  heroBgClass: string;
  stageBgClass: string;
  stageBorderClass: string;
  threeSkyHex: string;
  threeHemiSkyHex: string;
  threeGroundHex: string;
  threeRingHex: string;
}

export const ROOM_COLOUR_STORAGE_KEY = 'wwk_store_room_colour_v1';
export const ROOM_COLOUR_CHANGE_EVENT = 'wwk-room-colour-change';

export const ROOM_COLOUR_THEMES: RoomColourTheme[] = [
  {
    id: 'cream',
    name: 'Warm Cream',
    swatchHex: '#FFF3D6',
    ringClass: 'ring-amber-400',
    sectionBgClass: 'bg-gradient-to-b from-[#F2FAFF] via-[#FFFBF3] to-[#FFFDF9]',
    pageBgClass: 'bg-[#FFFBF3]',
    heroBgClass: 'bg-gradient-to-b from-sky-100/90 via-[#FFFBF3] to-[#FFFDF9]',
    stageBgClass: 'bg-gradient-to-br from-[#FFF8E8] via-white to-[#EAF5FF]',
    stageBorderClass: 'border-amber-200',
    threeSkyHex: '#EBF6FF',
    threeHemiSkyHex: '#FFF7E8',
    threeGroundHex: '#F2E5CF',
    threeRingHex: '#FBBF24',
  },
  {
    id: 'sky',
    name: 'Sky Nursery',
    swatchHex: '#BAE6FD',
    ringClass: 'ring-sky-500',
    sectionBgClass: 'bg-gradient-to-b from-[#DDF1FF] via-[#EAF6FF] to-[#F5FAFF]',
    pageBgClass: 'bg-[#EAF6FF]',
    heroBgClass: 'bg-gradient-to-b from-[#D5EDFF] via-[#EAF6FF] to-[#F5FAFF]',
    stageBgClass: 'bg-gradient-to-br from-[#D7EEFF] via-[#EAF6FF] to-[#F6FBFF]',
    stageBorderClass: 'border-sky-300',
    threeSkyHex: '#D8EEFF',
    threeHemiSkyHex: '#BAE6FD',
    threeGroundHex: '#DCECFB',
    threeRingHex: '#38BDF8',
  },
  {
    id: 'mint',
    name: 'Mint Playroom',
    swatchHex: '#A7F3D0',
    ringClass: 'ring-emerald-500',
    sectionBgClass: 'bg-gradient-to-b from-[#DCFCE7] via-[#ECFDF5] to-[#F6FEF9]',
    pageBgClass: 'bg-[#ECFDF5]',
    heroBgClass: 'bg-gradient-to-b from-[#D1FAE5] via-[#ECFDF5] to-[#F6FEF9]',
    stageBgClass: 'bg-gradient-to-br from-[#D1FAE5] via-[#ECFDF5] to-[#F7FEFA]',
    stageBorderClass: 'border-emerald-300',
    threeSkyHex: '#DEFCEB',
    threeHemiSkyHex: '#A7F3D0',
    threeGroundHex: '#D3F4E2',
    threeRingHex: '#10B981',
  },
  {
    id: 'peach',
    name: 'Peach Corner',
    swatchHex: '#FED7AA',
    ringClass: 'ring-orange-400',
    sectionBgClass: 'bg-gradient-to-b from-[#FFEAD5] via-[#FFF4EB] to-[#FFF9F5]',
    pageBgClass: 'bg-[#FFF4EB]',
    heroBgClass: 'bg-gradient-to-b from-[#FFE3C8] via-[#FFF4EB] to-[#FFF9F5]',
    stageBgClass: 'bg-gradient-to-br from-[#FFDFC4] via-[#FFF2E6] to-[#FFF9F4]',
    stageBorderClass: 'border-orange-300',
    threeSkyHex: '#FFEBDC',
    threeHemiSkyHex: '#FED7AA',
    threeGroundHex: '#FCE3CE',
    threeRingHex: '#FB923C',
  },
  {
    id: 'buttercup',
    name: 'Sunny Yellow',
    swatchHex: '#FDE68A',
    ringClass: 'ring-amber-500',
    sectionBgClass: 'bg-gradient-to-b from-[#FEF3C7] via-[#FFFBEB] to-[#FFFDF5]',
    pageBgClass: 'bg-[#FFFBEB]',
    heroBgClass: 'bg-gradient-to-b from-[#FDECB8] via-[#FFFBEB] to-[#FFFDF5]',
    stageBgClass: 'bg-gradient-to-br from-[#FDE68A]/70 via-[#FEF9C3]/60 to-[#FFFDF0]',
    stageBorderClass: 'border-amber-300',
    threeSkyHex: '#FEF5CC',
    threeHemiSkyHex: '#FDE68A',
    threeGroundHex: '#F9EBC1',
    threeRingHex: '#F59E0B',
  },
  {
    id: 'lavender',
    name: 'Lavender Cloud',
    swatchHex: '#DDD6FE',
    ringClass: 'ring-violet-400',
    sectionBgClass: 'bg-gradient-to-b from-[#EDE9FE] via-[#F5F3FF] to-[#FAF9FF]',
    pageBgClass: 'bg-[#F5F3FF]',
    heroBgClass: 'bg-gradient-to-b from-[#E5DEFF] via-[#F5F3FF] to-[#FAF9FF]',
    stageBgClass: 'bg-gradient-to-br from-[#E4DCFF] via-[#F3EFFF] to-[#FAF8FF]',
    stageBorderClass: 'border-violet-300',
    threeSkyHex: '#EFEAFF',
    threeHemiSkyHex: '#DDD6FE',
    threeGroundHex: '#E5DDFD',
    threeRingHex: '#8B5CF6',
  },
];

export function getRoomColourTheme(id?: string | null): RoomColourTheme {
  return ROOM_COLOUR_THEMES.find((t) => t.id === id) || ROOM_COLOUR_THEMES[0];
}

export function getSavedRoomColourId(): RoomColourId {
  if (typeof window === 'undefined') return 'cream';
  try {
    const saved = window.localStorage.getItem(ROOM_COLOUR_STORAGE_KEY);
    if (saved && ROOM_COLOUR_THEMES.some((t) => t.id === saved)) {
      return saved as RoomColourId;
    }
  } catch {
    // Ignore storage restriction errors
  }
  return 'cream';
}

export function saveRoomColourId(id: RoomColourId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ROOM_COLOUR_STORAGE_KEY, id);
    window.dispatchEvent(new CustomEvent(ROOM_COLOUR_CHANGE_EVENT, { detail: id }));
  } catch {
    // Ignore storage restriction errors
  }
}
