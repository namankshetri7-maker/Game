/**
 * Kids Education Store - Pick Room Colour Palettes
 * Persisted in localStorage so parents and children can preview printable books,
 * calendars, and learning packs against their favourite playroom or nursery wall colour.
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
  stageBgClass: string;
  stageBorderClass: string;
}

export const ROOM_COLOUR_STORAGE_KEY = 'wwk_store_room_colour_v1';
export const ROOM_COLOUR_CHANGE_EVENT = 'wwk-room-colour-change';

export const ROOM_COLOUR_THEMES: RoomColourTheme[] = [
  {
    id: 'cream',
    name: 'Warm Cream',
    swatchHex: '#FFF6E0',
    ringClass: 'ring-amber-400',
    sectionBgClass: 'bg-gradient-to-b from-[#F2FAFF] via-[#FFFBF3] to-[#FFFDF9]',
    pageBgClass: 'bg-[#FFFBF3]',
    stageBgClass: 'bg-gradient-to-br from-[#FFF8E8] via-white to-[#EAF5FF]',
    stageBorderClass: 'border-amber-200',
  },
  {
    id: 'sky',
    name: 'Sky Nursery',
    swatchHex: '#BAE6FD',
    ringClass: 'ring-sky-500',
    sectionBgClass: 'bg-gradient-to-b from-[#DDF1FF] via-[#EAF6FF] to-[#F5FAFF]',
    pageBgClass: 'bg-[#EAF6FF]',
    stageBgClass: 'bg-gradient-to-br from-[#D7EEFF] via-[#EAF6FF] to-[#F6FBFF]',
    stageBorderClass: 'border-sky-300',
  },
  {
    id: 'mint',
    name: 'Mint Playroom',
    swatchHex: '#A7F3D0',
    ringClass: 'ring-emerald-500',
    sectionBgClass: 'bg-gradient-to-b from-[#DCFCE7] via-[#ECFDF5] to-[#F6FEF9]',
    pageBgClass: 'bg-[#ECFDF5]',
    stageBgClass: 'bg-gradient-to-br from-[#D1FAE5] via-[#ECFDF5] to-[#F7FEFA]',
    stageBorderClass: 'border-emerald-300',
  },
  {
    id: 'peach',
    name: 'Peach Corner',
    swatchHex: '#FED7AA',
    ringClass: 'ring-orange-400',
    sectionBgClass: 'bg-gradient-to-b from-[#FFEAD5] via-[#FFF4EB] to-[#FFF9F5]',
    pageBgClass: 'bg-[#FFF4EB]',
    stageBgClass: 'bg-gradient-to-br from-[#FFDFC4] via-[#FFF2E6] to-[#FFF9F4]',
    stageBorderClass: 'border-orange-300',
  },
  {
    id: 'buttercup',
    name: 'Sunny Yellow',
    swatchHex: '#FDE68A',
    ringClass: 'ring-amber-500',
    sectionBgClass: 'bg-gradient-to-b from-[#FEF3C7] via-[#FFFBEB] to-[#FFFDF5]',
    pageBgClass: 'bg-[#FFFBEB]',
    stageBgClass: 'bg-gradient-to-br from-[#FDE68A]/70 via-[#FEF9C3]/60 to-[#FFFDF0]',
    stageBorderClass: 'border-amber-300',
  },
  {
    id: 'lavender',
    name: 'Lavender Cloud',
    swatchHex: '#DDD6FE',
    ringClass: 'ring-violet-400',
    sectionBgClass: 'bg-gradient-to-b from-[#EDE9FE] via-[#F5F3FF] to-[#FAF9FF]',
    pageBgClass: 'bg-[#F5F3FF]',
    stageBgClass: 'bg-gradient-to-br from-[#E4DCFF] via-[#F3EFFF] to-[#FAF8FF]',
    stageBorderClass: 'border-violet-300',
  },
];

export function getRoomColourTheme(id?: string | null): RoomColourTheme {
  return (
    ROOM_COLOUR_THEMES.find((t) => t.id === id) || ROOM_COLOUR_THEMES[0]
  );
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
